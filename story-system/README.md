# Story system

How an AI game master (GM) loads, writes and saves the stories in this repo.

## Where each fact comes from

| Question | Look in |
|---|---|
| What is true right now? | `<story>/STATE.md` |
| What are the game rules, and who are the people? | `<story>/README.md` |
| How does each person talk? | `<story>/VOICES.md` |
| How should dialogue sound? | `story-system/DIALOGUE.md` |
| What happened before? | FPS: `fps-2010/chapters/`. 2005: the timeline in `what-if-2005/README.md` |
| Money history | FPS: the ledger boxes in the chapters. 2005: `what-if-2005/LEDGER.md` |

If two files disagree about the present, `STATE.md` wins. If something isn't in
any file, say so or ask. Don't invent a past event, price or number.

## Each turn

1. **Pick the story.** "FPS" is `fps-2010`. "What if" or "2005" is
   `what-if-2005`. If it's unclear, ask. Never mix the two: both heroes are
   called Tommy. Never use events from an `archive/` folder.
2. **Load**, in this order: `STATE.md`, `README.md`, `VOICES.md`,
   `story-system/DIALOGUE.md`, then the last two chapters or timeline entries.
3. **Look up** only what the scene needs. Search older chapters for a person or
   object before bringing it back. Check real prices and dates on the web, and
   say when one couldn't be confirmed.
4. **Roll** real random numbers for matches and luck. Never choose the result.
5. **Write** the chapter, then run the check in `DIALOGUE.md`.
6. **Save**: add the chapter or timeline entry, update `STATE.md` (and
   `LEDGER.md` for 2005), check that the money adds up, commit and push to the
   session's branch.

"GM" from the user means talk out of character. The repo is public, so save
only story content, never the user's personal details.

![How the story system works](system.png)

`PROMPT.md` is a standalone version for pasting into other AI chats.
