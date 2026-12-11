# Two-minute demo video — script for 준희 님

Rules from the challenge: under two minutes, shows the project running **in a browser**, the
entrant explains it **in their own voice** (AI-generated narration is not allowed), uploaded
publicly to YouTube, link on the submission form. English subtitles are strongly recommended;
speaking English is not required, but the judges read English, so English subtitles plus a calm
Korean voice is a good combination. Record the screen at 1080p, no music, no trademark.

Prepare before recording: the key is added in ⚙ AI model settings (so the chat answers at once),
the page is scrolled to the top, and one chat message is already typed but not sent.

| Time | On screen | What to say (English subtitle) |
| --- | --- | --- |
| 0:00–0:15 | The page, the festival table | "A short film's festival season is paperwork. Every festival writes its own rules, and an AI assistant can only read them and guess. A guessed deadline is worse than none." |
| 0:15–0:35 | Point at the film profile, change the running time from 24 to 40 | "So I built Shortlist. It publishes the same calendar twice: as a page for me, and as a declared agent network for my agent." |
| 0:35–0:55 | Open `agent-manifest.json` in a new tab, show `shortlist`, `festival_planner`, `shortlist.network.json`, then back to the page | "This JSON is the contract. It names my network, my front agent and my tools, so any agent can find it and run it in my browser, on my own key." |
| 0:55–1:20 | Chat: "Which festivals are still open for a 24-minute drama, and does it qualify for Busan?" — the answer appears with the rule-by-rule verdict | "I ask in plain language. The agent calls the page's own functions — not a scraper — and gets the verdict rule by rule: running time, completion date, genre, premiere." |
| 1:20–1:35 | Ask: "Put Busan and Jeonju on my shortlist and build Busan's checklist." Show the shortlist and the checklist filling in | "It can also act: both festivals go on my shortlist, and the checklist comes from the festival's own published materials, fee and dates." |
| 1:35–1:50 | Ask: "Can you submit it for me?" — the honest refusal; point at the DMZ Docs row marked *Not eligible (genre)* | "It tells me what it cannot do: it cannot submit or pay. So the site is useful, not magic." |
| 1:50–2:00 | Back to the table, then the repo URL | "Five festivals, every row sourced and dated. Festivals are only the first calendar: grants, residencies, open calls all work the same way. Shortlist, open source, on GitHub." |

Recording notes:
- Speak slowly; the 0:55 and 1:20 chat answers take a few seconds to stream. Edit out the waiting.
- Add English subtitles as burned-in text or YouTube captions. Do not use an AI voice.
- Keep it 1:55 or shorter: the judges are not required to watch past two minutes.
- The first question should be exactly the sample query in the network, so the answer is reliable.
