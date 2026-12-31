# Korean web novel dialogue: how it works, and a prompt

Part 1 explains the technique. Part 2 is a prompt you can paste into any AI chat.
The rules used inside this repo are in [`DIALOGUE.md`](DIALOGUE.md). These
techniques are for big moments. Everyday scenes should stay plain.

---

## Part 1: How it works

| # | Technique | What it does |
|---|---|---|
| 1 | **The sandwich** | Spoken line, private thought, spoken line. The thought tells the truth and the next line hides it. |
| 2 | **The echo** | A shocked person repeats a word: "Sell it?" "All of it." It shows surprise without a gasp. |
| 3 | **The beat** | A very short paragraph or a silence between lines. The reader feels the pause. |
| 4 | **Speech levels** | Korean has polite speech (*jondaemal*) and casual speech (*banmal*). Switching between them changes the relationship. In English, use titles, full or clipped sentences, and who gets interrupted. |
| 5 | **Few tags** | Two people can trade several lines with no "he said". A small action shows who is speaking. |
| 6 | **The gap** | The hero knows something the others don't. Every normal question becomes a risk. |
| 7 | **The misunderstanding** (*chakgak*) | Others explain the hero's behaviour wrongly but logically. He doesn't correct them. |
| 8 | **Pressure and release** (*goguma* and *cider*) | *Goguma*, sweet potato, is the stuffy, frustrating part. *Cider*, a fizzy soda, is the relief. The release should be short and come from something set up earlier. |
| 9 | **The outside view** | A bystander sees only the result. Their confusion does the praising. |
| 10 | **The cut** (*jeoldan*) | The chapter ends just before the answer. |

### One scene, taken apart

January 2008. The stock is falling. This is a sample, not part of the story.

> "It dropped again," Jaka said.
>
> "How much?"
>
> "You're not even going to look?"
>
> Tommy was doing his math homework. "How much, Bang?"
>
> "Eleven percent. Since Monday."
>
> It would come back. Five more months, and then it would never see that price again.
>
> "Okay."
>
> "Okay?"
>
> "Don't sell."
>
> "I didn't say I was selling."
>
> *He's wearing his jacket. The broker closes at four.*
>
> "Then why are you wearing your jacket?"
>
> Jaka looked down at it.
>
> He sat. He didn't take it off.

- **"You're not even going to look?"** He asks for a number and gets a complaint. The answer misses (people talk past each other).
- **"How much, Bang?"** The title keeps Tommy polite, even though he's in charge (4).
- **"It would come back."** The truth stays in the narration, and he only says "Okay" (1, 6).
- **"Okay?"** One repeated word carries all of Jaka's panic (2).
- **The jacket.** Nobody says "you're scared". An object says it.
- **"He sat."** A two-word beat. Tommy has won, for now (3).
- **"He didn't take it off."** The worry is still there, so the scene can stop (10).

---

## Part 2: The prompt

```text
Write this scene like a well-translated Korean web novel: plain, warm and
understated. If the mood is everyday, let it be ordinary: small talk, no drama
and no hook. Third person, past tense, close to the main character.

BEFORE WRITING, decide silently:
- What does each person want in this scene?
- What does the main character know that he can't say?
- Who has the higher rank here, by age, job or money?
- What has changed by the end?

DIALOGUE
- Keep most lines under 12 words. Mix in a few longer ones.
- The main character's real opinion goes in the narration. What he says out
  loud is shorter, safer or more boring.
- Show surprise by repeating a word, a pause or a practical question. No gasps.
- Let people dodge, interrupt, change the subject or answer late.
- Use few speech tags. Show who is speaking with a small action, and only when
  it isn't already clear.
- Show rank through titles, politeness and who gets to interrupt.
- Each person must sound different even with the names removed.
- Show care or fear through an object or a practical act. Don't name it.

SCENE
- Start when the conversation is already moving. No greetings.
- Build pressure, then release it quickly. No page of celebration.
- If someone is impressed, show it from outside: they go quiet, check the
  number again or guess the wrong reason.
- Stop when the moment is over. Save a cut-off ending for a big scene.

DON'T
- Praise the main character out loud.
- Write speeches, life lessons or lines that sound like a slogan.
- Explain things both speakers already know.
- Give everyone a clever reply. One good line per scene is enough.
- Use emojis, "smirked", "chuckled", "not X, but Y", or lists of three.
- Use more than one or two techniques in a scene.

AFTER WRITING, fix these silently, then show only the final scene:
- Any line a tired person wouldn't say.
- Any line that says what the scene already shows.
- Two clever replies in a row. Make one plain.

SCENE TO WRITE
Who:
Where and when:
What happens:
What the main character is hiding:
Mood:
```
