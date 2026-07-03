(function () {
  if (window.__castLedgerInjected) return;
  // Don't run on extension pages or Anthropic/Claude pages
  const host = location.hostname;
  if (
    location.protocol === 'chrome-extension:' ||
    location.protocol === 'moz-extension:' ||
    host === 'claude.ai' ||
    host === 'anthropic.com' ||
    host.endsWith('.anthropic.com')
  ) return;
  window.__castLedgerInjected = true;

  let charactersById = {};
  let matcherRegex = null;
  let tooltipEl = null;
  let pinned = false;
  let hideTimer = null;
  let rescanTimer = null;
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION']);

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildMatcher(characters) {
    charactersById = {};
    const terms = [];
    characters.forEach(c => {
      if (!c.name) return;
      charactersById[c.id] = c;
      const names = [c.name, ...(c.aliases || [])].filter(Boolean);
      names.forEach(n => terms.push({ term: n, id: c.id }));
    });
    if (!terms.length) { matcherRegex = null; return; }
    terms.sort((a, b) => b.term.length - a.term.length);
    const seen = new Set();
    const parts = [];
    terms.forEach(t => {
      const key = t.term.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      parts.push(escapeRegex(t.term));
    });
    matcherRegex = new RegExp('\\b(' + parts.join('|') + ')\\b', 'g');
    window.__clTermToId = {};
    terms.forEach(t => { window.__clTermToId[t.term.toLowerCase()] = t.id; });
  }

  function findIdForMatch(text) {
    return window.__clTermToId ? window.__clTermToId[text.toLowerCase()] : null;
  }

  function highlightTextNode(node) {
    const text = node.nodeValue;
    if (!matcherRegex || !text || !text.trim()) return;
    matcherRegex.lastIndex = 0;
    if (!matcherRegex.test(text)) return;
    matcherRegex.lastIndex = 0;

    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let m;
    let any = false;
    while ((m = matcherRegex.exec(text)) !== null) {
      const id = findIdForMatch(m[1]);
      if (!id) continue;
      any = true;
      if (m.index > lastIndex) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex, m.index)));
      }
      const span = document.createElement('span');
      span.className = 'cl-hl';
      span.dataset.cid = id;
      span.textContent = m[1];
      frag.appendChild(span);
      lastIndex = m.index + m[1].length;
    }
    if (!any) return;
    if (lastIndex < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
    node.parentNode.replaceChild(frag, node);
  }

  function walkAndHighlight(root) {
    if (!matcherRegex) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (SKIP_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (p.closest('.cl-hl, #cl-tooltip')) return NodeFilter.FILTER_REJECT;
        if (p.isContentEditable) return NodeFilter.FILTER_REJECT;
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(highlightTextNode);
  }

  function ensureTooltip() {
    if (tooltipEl) return tooltipEl;
    tooltipEl = document.createElement('div');
    tooltipEl.id = 'cl-tooltip';
    tooltipEl.innerHTML = '<button class="cl-tt-close">\u00d7</button><div class="cl-tt-name"></div><div class="cl-tt-aliases"></div><div class="cl-tt-desc"></div>';
    document.body.appendChild(tooltipEl);
    tooltipEl.querySelector('.cl-tt-close').addEventListener('click', () => {
      pinned = false;
      hideTooltip();
    });
    tooltipEl.addEventListener('mouseenter', () => { if (hideTimer) clearTimeout(hideTimer); });
    tooltipEl.addEventListener('mouseleave', () => { if (!pinned) scheduleHide(); });
    return tooltipEl;
  }

  function showTooltip(targetEl, character) {
    const tt = ensureTooltip();
    tt.querySelector('.cl-tt-name').textContent = character.name;
    const aliasesEl = tt.querySelector('.cl-tt-aliases');
    aliasesEl.innerHTML = (character.aliases || []).map(a => `<span class="cl-tt-chip">${a.replace(/</g,'&lt;')}</span>`).join('');
    const descEl = tt.querySelector('.cl-tt-desc');
    if (character.description) {
      descEl.textContent = character.description;
      descEl.classList.remove('cl-tt-empty');
    } else {
      descEl.textContent = 'No description logged yet.';
      descEl.classList.add('cl-tt-empty');
    }
    tt.classList.add('cl-visible');
    positionTooltip(targetEl);
  }

  function positionTooltip(targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const tt = ensureTooltip();
    const ttRect = tt.getBoundingClientRect();
    let top = rect.bottom + 8;
    let left = rect.left;
    if (left + ttRect.width > window.innerWidth - 12) {
      left = window.innerWidth - ttRect.width - 12;
    }
    if (top + ttRect.height > window.innerHeight - 12) {
      top = rect.top - ttRect.height - 8;
    }
    tt.style.top = Math.max(8, top) + 'px';
    tt.style.left = Math.max(8, left) + 'px';
  }

  function hideTooltip() {
    if (!tooltipEl) return;
    tooltipEl.classList.remove('cl-visible', 'cl-pinned');
    document.querySelectorAll('.cl-hl-active').forEach(el => el.classList.remove('cl-hl-active'));
  }

  function scheduleHide() {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!pinned) hideTooltip(); }, 250);
  }

  document.addEventListener('mouseover', e => {
    const el = e.target.closest && e.target.closest('.cl-hl');
    if (!el) return;
    if (hideTimer) clearTimeout(hideTimer);
    const c = charactersById[el.dataset.cid];
    if (!c) return;
    document.querySelectorAll('.cl-hl-active').forEach(x => x.classList.remove('cl-hl-active'));
    el.classList.add('cl-hl-active');
    showTooltip(el, c);
  });

  document.addEventListener('mouseout', e => {
    const el = e.target.closest && e.target.closest('.cl-hl');
    if (!el || pinned) return;
    scheduleHide();
  });

  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('.cl-hl');
    if (el) {
      const c = charactersById[el.dataset.cid];
      if (!c) return;
      pinned = true;
      document.querySelectorAll('.cl-hl-active').forEach(x => x.classList.remove('cl-hl-active'));
      el.classList.add('cl-hl-active');
      showTooltip(el, c);
      ensureTooltip().classList.add('cl-pinned');
      e.stopPropagation();
      return;
    }
    if (tooltipEl && !e.target.closest('#cl-tooltip')) {
      pinned = false;
      hideTooltip();
    }
  });

  function loadAndScan() {
    chrome.storage.local.get(['characters', 'activeNovel'], data => {
      const all = data.characters || [];
      const activeNovel = data.activeNovel || '';
      const filtered = activeNovel
        ? all.filter(c => (c.novel || '') === activeNovel)
        : all;
      buildMatcher(filtered);
      if (matcherRegex) walkAndHighlight(document.body);
    });
  }

  chrome.storage.onChanged.addListener(changes => {
    if (changes.characters || changes.activeNovel) {
      // Reset by reloading the page's worth of highlighting is heavy-handed;
      // instead just rebuild the matcher and scan any unhighlighted text again.
      loadAndScan();
    }
  });

  const observer = new MutationObserver(mutations => {
    let relevant = false;
    for (const m of mutations) {
      if (m.target && m.target.closest && m.target.closest('#cl-tooltip')) continue;
      if (m.addedNodes && m.addedNodes.length) { relevant = true; break; }
    }
    if (!relevant) return;
    if (rescanTimer) clearTimeout(rescanTimer);
    rescanTimer = setTimeout(() => {
      if (matcherRegex) walkAndHighlight(document.body);
    }, 700);
  });

  function start() {
    loadAndScan();
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
