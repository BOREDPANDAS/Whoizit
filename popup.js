(function () {
  const STOPLIST = new Set([
    'i','the','a','an','he','she','they','it','we','you','his','her','their','this','that',
    'these','those','then','there','but','and','so','if','when','while','after','before','as',
    'mr','mrs','ms','dr','chapter','volume','part','book','prologue','epilogue','today','tomorrow',
    'yesterday','suddenly','meanwhile','however','still','yet','now','here','what','who','why',
    'how','when','where','which','will','would','could','should','must','may','might','can',
    'oh','ah','well','no','yes','okay','alright','everyone','someone','anyone','nobody'
  ]);

  let db = { novels: [], characters: [], activeNovel: '', novelMeta: {} };
  let expandedIds = new Set();

  function uid() { return 'c_' + Math.random().toString(36).slice(2, 10); }
  function escapeHtml(s) {
    return (s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function load(cb) {
    chrome.storage.local.get(['novels', 'characters', 'activeNovel', 'novelMeta'], data => {
      db.novels = data.novels || [];
      db.characters = data.characters || [];
      db.activeNovel = data.activeNovel || '';
      db.novelMeta = data.novelMeta || {};
      cb && cb();
    });
  }
  function save(cb) {
    chrome.storage.local.set({ novels: db.novels, characters: db.characters, activeNovel: db.activeNovel, novelMeta: db.novelMeta }, cb);
  }

  function getMeta(name) {
    return db.novelMeta[name] || { url: '', chapter: '', note: '' };
  }

  function charCountFor(novel) { return db.characters.filter(c => c.novel === novel).length; }

  function showView(name) {
    document.getElementById('cl-view-list').hidden = name !== 'list';
    document.getElementById('cl-view-novel').hidden = name !== 'novel';
  }

  function renderListView() {
    const listEl = document.getElementById('novel-list');
    if (!db.novels.length) {
      listEl.innerHTML = '<div class="cl-empty-msg">No novels yet. Create one above to start logging characters.</div>';
    } else {
      listEl.innerHTML = db.novels.map(n => {
        const meta = getMeta(n);
        return `
        <div class="cl-novel-row" data-novel="${escapeHtml(n)}">
          <div class="cl-novel-top">
            ${db.activeNovel === n ? '<span class="cl-active-dot"></span>' : ''}
            <span class="cl-novel-name" title="${escapeHtml(n)}">${escapeHtml(n)}</span>
          </div>
          <div class="cl-novel-bottom">
            ${meta.chapter ? `<span class="cl-novel-chapter">Ch. ${escapeHtml(meta.chapter)}</span>` : ''}
            <span class="cl-novel-count">${charCountFor(n)} character${charCountFor(n) === 1 ? '' : 's'}</span>
            ${meta.url ? `<button class="cl-row-link-btn" data-action="quick-open" data-url="${escapeHtml(meta.url)}" title="Open saved link">🔗</button>` : ''}
          </div>
          ${meta.note ? `<div class="cl-novel-note">${escapeHtml(meta.note)}</div>` : ''}
        </div>`;
      }).join('');
      listEl.querySelectorAll('.cl-novel-row').forEach(row => {
        row.addEventListener('click', () => openNovel(row.dataset.novel));
      });
      listEl.querySelectorAll('[data-action="quick-open"]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          chrome.tabs.create({ url: btn.dataset.url });
        });
      });
    }
    const indicator = document.getElementById('active-indicator');
    if (db.activeNovel) {
      indicator.innerHTML = `Highlighting "<strong>${escapeHtml(db.activeNovel)}</strong>" on pages. <a id="stop-highlight">Turn off</a>`;
      document.getElementById('stop-highlight').addEventListener('click', () => {
        db.activeNovel = '';
        save(renderListView);
      });
    } else {
      indicator.textContent = 'Not highlighting any novel right now.';
    }
  }

  function openNovel(name) {
    db.activeNovel = name;
    expandedIds = new Set();
    save(() => {
      document.getElementById('novel-title').textContent = name;
      document.getElementById('cl-search').value = '';
      document.getElementById('add-form').hidden = true;
      document.getElementById('scan-panel').hidden = true;
      document.getElementById('menu-dropdown').hidden = true;
      document.getElementById('bm-chapter').value = getMeta(name).chapter || '';
      document.getElementById('bm-status').textContent = '';
      showView('novel');
      renderCharacterList('');
    });
  }

  function renderCharacterList(filterText) {
    const listEl = document.getElementById('cl-list');
    const q = (filterText || '').toLowerCase();
    let items = db.characters.filter(c => c.novel === db.activeNovel);
    if (q) {
      items = items.filter(c =>
        c.name.toLowerCase().includes(q) || (c.aliases || []).some(a => a.toLowerCase().includes(q))
      );
    }
    items.sort((a, b) => a.name.localeCompare(b.name));
    if (!items.length) {
      listEl.innerHTML = '<div class="cl-empty-msg">No characters yet. Tap + to add one, or use the menu to scan pasted text.</div>';
      return;
    }
    listEl.innerHTML = items.map(c => {
      const expanded = expandedIds.has(c.id);
      return `
      <div class="cl-card ${expanded ? 'cl-expanded' : ''}" data-id="${c.id}">
        <div class="cl-card-row" data-action="toggle">
          <span class="cl-card-name">${escapeHtml(c.name)}</span>
          ${(c.aliases || []).length ? `<span class="cl-alias-count">${c.aliases.length} alias${c.aliases.length === 1 ? '' : 'es'}</span>` : ''}
          <span class="cl-chevron">›</span>
        </div>
        <div class="cl-card-body">
          <div class="cl-chip-row">${(c.aliases || []).map(a => `<span class="cl-chip">${escapeHtml(a)}</span>`).join('')}</div>
          <div class="cl-card-desc ${c.description ? '' : 'empty'}">${c.description ? escapeHtml(c.description) : 'No description yet.'}</div>
          <div class="cl-card-actions">
            <button class="cl-link-btn" data-action="edit">Edit</button>
            <button class="cl-link-btn danger" data-action="delete">Remove</button>
          </div>
        </div>
      </div>`;
    }).join('');

    listEl.querySelectorAll('[data-action="toggle"]').forEach(row => {
      row.addEventListener('click', () => {
        const id = row.closest('.cl-card').dataset.id;
        if (expandedIds.has(id)) expandedIds.delete(id); else expandedIds.add(id);
        renderCharacterList(document.getElementById('cl-search').value);
      });
    });
    listEl.querySelectorAll('[data-action="delete"]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id = btn.closest('.cl-card').dataset.id;
        db.characters = db.characters.filter(c => c.id !== id);
        expandedIds.delete(id);
        save(() => renderCharacterList(document.getElementById('cl-search').value));
      });
    });
    listEl.querySelectorAll('[data-action="edit"]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openEdit(btn.closest('.cl-card').dataset.id);
      });
    });
  }

  function openEdit(id) {
    const c = db.characters.find(x => x.id === id);
    if (!c) return;
    const body = document.querySelector(`.cl-card[data-id="${id}"] .cl-card-body`);
    body.innerHTML = `
      <input class="cl-input" id="e-name" value="${escapeHtml(c.name)}" />
      <input class="cl-input" id="e-alias" value="${escapeHtml((c.aliases || []).join(', '))}" placeholder="aliases, comma separated" />
      <textarea class="cl-textarea" id="e-desc">${escapeHtml(c.description)}</textarea>
      <div class="cl-row-gap">
        <button class="cl-btn" data-action="save-edit">Save</button>
        <button class="cl-link-btn" data-action="cancel-edit">Cancel</button>
      </div>
    `;
    body.querySelector('[data-action="save-edit"]').addEventListener('click', e => {
      e.stopPropagation();
      c.name = document.getElementById('e-name').value.trim() || c.name;
      c.aliases = document.getElementById('e-alias').value.split(',').map(s => s.trim()).filter(Boolean);
      c.description = document.getElementById('e-desc').value.trim();
      save(() => renderCharacterList(document.getElementById('cl-search').value));
    });
    body.querySelector('[data-action="cancel-edit"]').addEventListener('click', e => {
      e.stopPropagation();
      renderCharacterList(document.getElementById('cl-search').value);
    });
  }

  function findExisting(name) {
    const ln = name.toLowerCase();
    return db.characters.find(c =>
      c.novel === db.activeNovel &&
      (c.name.toLowerCase() === ln || (c.aliases || []).some(a => a.toLowerCase() === ln))
    );
  }

  function addCharacter(name, aliases, description) {
    const existing = findExisting(name);
    if (existing) {
      const aliasSet = new Set([...(existing.aliases || []), ...aliases]);
      aliasSet.delete(existing.name);
      existing.aliases = Array.from(aliasSet);
      if (description && !existing.description.includes(description)) {
        existing.description = existing.description ? existing.description + ' ' + description : description;
      }
      return existing;
    }
    const c = { id: uid(), name, aliases: aliases.filter(Boolean), description: description || '', novel: db.activeNovel };
    db.characters.push(c);
    return c;
  }

  // --- Heuristic name suggestion (no AI, just repeated capitalized patterns) ---
  function suggestNames(text) {
    const sentences = text.split(/(?<=[.!?])\s+/);
    const counts = new Map();
    sentences.forEach(sentence => {
      const words = sentence.split(/\s+/);
      let i = 0;
      while (i < words.length) {
        const clean = words[i].replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
        const isCap = clean.length > 1 && clean[0] === clean[0].toUpperCase() && clean.toLowerCase() !== clean;
        const isFirstWord = i === 0;
        if (isCap && !STOPLIST.has(clean.toLowerCase()) && !isFirstWord) {
          let phrase = [clean];
          let j = i + 1;
          while (j < words.length) {
            const nextClean = words[j].replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
            const nextIsCap = nextClean.length > 1 && nextClean[0] === nextClean[0].toUpperCase() && nextClean.toLowerCase() !== nextClean;
            if (nextIsCap && !STOPLIST.has(nextClean.toLowerCase())) { phrase.push(nextClean); j++; }
            else break;
          }
          const key = phrase.join(' ');
          counts.set(key, (counts.get(key) || 0) + 1);
          i = j;
        } else {
          i++;
        }
      }
    });
    return Array.from(counts.entries())
      .filter(([name, count]) => count >= 2 && name.length > 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 25);
  }

  function renderScanResults(results) {
    const el = document.getElementById('scan-results');
    if (!results.length) {
      el.innerHTML = '<div class="cl-empty-msg">No repeated name-like patterns found. Try a longer excerpt.</div>';
      return;
    }
    el.innerHTML = results.map(([name, count]) => `
      <div class="cl-suggest-row" data-name="${escapeHtml(name)}">
        <span>${escapeHtml(name)} <span style="color:#8C92A0;">×${count}</span></span>
        <button data-action="add-suggestion">Add</button>
      </div>
    `).join('');
    el.querySelectorAll('[data-action="add-suggestion"]').forEach(btn => {
      btn.addEventListener('click', () => {
        addCharacter(btn.closest('.cl-suggest-row').dataset.name, [], '');
        save(() => renderCharacterList(document.getElementById('cl-search').value));
        btn.textContent = 'Added';
        btn.disabled = true;
      });
    });
  }

  function closeMenu() { document.getElementById('menu-dropdown').hidden = true; }

  function init() {
    load(() => {
      if (db.activeNovel && db.novels.includes(db.activeNovel)) {
        openNovel(db.activeNovel);
      } else {
        showView('list');
        renderListView();
      }
    });

    document.getElementById('new-novel-toggle').addEventListener('click', () => {
      const form = document.getElementById('new-novel-form');
      form.hidden = !form.hidden;
      if (!form.hidden) document.getElementById('new-novel-input').focus();
    });
    document.getElementById('new-novel-cancel').addEventListener('click', () => {
      document.getElementById('new-novel-input').value = '';
      document.getElementById('new-novel-form').hidden = true;
    });
    document.getElementById('new-novel-btn').addEventListener('click', () => {
      const input = document.getElementById('new-novel-input');
      const name = input.value.trim();
      if (!name) return;
      if (!db.novels.includes(name)) db.novels.push(name);
      input.value = '';
      document.getElementById('new-novel-form').hidden = true;
      save(renderListView);
    });
    document.getElementById('new-novel-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('new-novel-btn').click();
    });

    document.getElementById('back-btn').addEventListener('click', () => {
      showView('list');
      renderListView();
    });

    function flashStatus(msg) {
      const el = document.getElementById('bm-status');
      el.textContent = msg;
      setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 2000);
    }

    document.getElementById('bm-chapter').addEventListener('change', e => {
      const meta = getMeta(db.activeNovel);
      meta.chapter = e.target.value.trim();
      db.novelMeta[db.activeNovel] = meta;
      save(() => flashStatus('Bookmark saved.'));
    });

    document.getElementById('bm-open').addEventListener('click', () => {
      const meta = getMeta(db.activeNovel);
      if (!meta.url) {
        flashStatus('No link saved yet — tap 📌 while on the page you read this novel on.');
        return;
      }
      chrome.tabs.create({ url: meta.url });
    });

    document.getElementById('bm-save-tab').addEventListener('click', () => {
      chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        const tab = tabs && tabs[0];
        if (!tab || !tab.url) {
          flashStatus('Could not read the current tab.');
          return;
        }
        const meta = getMeta(db.activeNovel);
        meta.url = tab.url;
        db.novelMeta[db.activeNovel] = meta;
        save(() => flashStatus('Saved this page as your bookmark.'));
      });
    });

    document.getElementById('menu-btn').addEventListener('click', e => {
      e.stopPropagation();
      const menu = document.getElementById('menu-dropdown');
      menu.hidden = !menu.hidden;
    });
    document.addEventListener('click', e => {
      const menu = document.getElementById('menu-dropdown');
      if (!menu.hidden && !e.target.closest('.cl-novel-header')) closeMenu();
    });

    document.getElementById('cl-search').addEventListener('input', e => renderCharacterList(e.target.value));

    document.getElementById('show-add-btn').addEventListener('click', () => {
      const form = document.getElementById('add-form');
      form.hidden = !form.hidden;
      if (!form.hidden) document.getElementById('add-name').focus();
    });
    document.getElementById('add-cancel').addEventListener('click', () => {
      document.getElementById('add-form').hidden = true;
    });
    document.getElementById('add-submit').addEventListener('click', () => {
      const name = document.getElementById('add-name').value.trim();
      if (!name) return;
      const aliases = document.getElementById('add-aliases').value.split(',').map(s => s.trim()).filter(Boolean);
      const desc = document.getElementById('add-desc').value.trim();
      addCharacter(name, aliases, desc);
      document.getElementById('add-name').value = '';
      document.getElementById('add-aliases').value = '';
      document.getElementById('add-desc').value = '';
      document.getElementById('add-form').hidden = true;
      save(() => renderCharacterList(document.getElementById('cl-search').value));
    });

    document.getElementById('rename-novel-btn').addEventListener('click', () => {
      closeMenu();
      const newName = prompt('Rename novel:', db.activeNovel);
      if (!newName || newName.trim() === db.activeNovel) return;
      const trimmed = newName.trim();
      if (db.novels.includes(trimmed)) {
        alert('A novel with that name already exists.');
        return;
      }
      const old = db.activeNovel;
      db.novels = db.novels.map(n => n === old ? trimmed : n);
      db.characters.forEach(c => { if (c.novel === old) c.novel = trimmed; });
      if (db.novelMeta[old]) {
        db.novelMeta[trimmed] = db.novelMeta[old];
        delete db.novelMeta[old];
      }
      db.activeNovel = trimmed;
      save(() => {
        document.getElementById('novel-title').textContent = trimmed;
      });
    });


    document.getElementById('scan-toggle-btn').addEventListener('click', () => {
      closeMenu();
      const panel = document.getElementById('scan-panel');
      panel.hidden = !panel.hidden;
    });
    document.getElementById('scan-btn').addEventListener('click', () => {
      const text = document.getElementById('scan-text').value;
      if (!text.trim()) return;
      renderScanResults(suggestNames(text));
    });

    document.getElementById('remove-novel-btn').addEventListener('click', () => {
      closeMenu();
      if (!confirm(`Delete "${db.activeNovel}" and all its characters? This cannot be undone.`)) return;
      db.characters = db.characters.filter(c => c.novel !== db.activeNovel);
      db.novels = db.novels.filter(n => n !== db.activeNovel);
      delete db.novelMeta[db.activeNovel];
      db.activeNovel = '';
      save(() => { showView('list'); renderListView(); });
    });

    document.getElementById('export-btn').addEventListener('click', () => {
      const json = JSON.stringify({ novels: db.novels, characters: db.characters, novelMeta: db.novelMeta }, null, 2);
      navigator.clipboard.writeText(json).then(() => alert('Ledger copied to clipboard as JSON.'))
        .catch(() => prompt('Copy this JSON:', json));
    });
    document.getElementById('import-btn').addEventListener('click', () => {
      const raw = prompt('Paste exported JSON to import (merges with what you have):');
      if (!raw) return;
      try {
        const incoming = JSON.parse(raw);
        (incoming.novels || []).forEach(n => { if (!db.novels.includes(n)) db.novels.push(n); });
        (incoming.characters || []).forEach(c => {
          if (!db.novels.includes(c.novel)) db.novels.push(c.novel);
          db.characters.push({ ...c, id: uid() });
        });
        Object.assign(db.novelMeta, incoming.novelMeta || {});
        save(renderListView);
      } catch (e) {
        alert('Could not read that JSON.');
      }
    });
  }

  init();
})();
