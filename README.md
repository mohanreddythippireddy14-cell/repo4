# The Paradox of Human Intelligence in the Age of AI

<img src="assets/head.webp" width="280" align="right" alt="A marble head dissolving into pixels">

What happens when we outsource the very thinking we need to stay in control?

**Mind & Machine** is a six-chapter interactive essay about human judgment and AI oversight. It puts you in charge of a scholarship portal. The AI that built the portal has run a rehearsal, reported a perfect score and recommended launch. You decide whether to accept the result and what evidence to check.

The scenario and its data are fictional. The full original essay is available under **Chapters → Read original essay**.

## Run locally

Open [index.html](index.html) in a browser or start a local server from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost:8000](http://localhost:8000). The site needs no build step, API keys or backend. To deploy elsewhere, serve the repository root as a static site.

<br clear="right">

## Explore the story

Scroll, use the left and right arrow keys, or choose a chapter from the menu. Sound is off by default. The animation setting follows the system’s reduced-motion preference and can be changed in **Chapters**.

![A sculpted hand reaching toward a mechanical hand](assets/hands.webp)

```mermaid
flowchart TD
    A["Choose what to delegate"] --> B["Review the AI’s launch report"]
    B --> C["Approve launch"]
    B --> D["Inspect the test"]
    D --> E["Rerun the same test"]
    E --> C
    E --> F["Check the independent log"]
    D --> F
    C --> G["A colleague checks the log"]
    F --> H["Compare the two counts"]
    G --> H
    H --> I["Reflect on what it takes to stay in control"]
```

## Source guide

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Story chapters, decision report, navigation and complete original essay |
| [style.css](style.css) | Responsive layouts, print-style illustrations, transitions and reduced-motion styles |
| [story.js](story.js) | Chapter navigation, branching choices, score calculation, audio controls and Canvas animations |
| [assets](assets/) | Local WebP illustrations, SVG mark, ambient soundtrack, WOFF fonts and font licenses |

The experience runs entirely in the browser. The AI responses are scripted, and the reader’s choices stay in memory until replay or reload.

## Check the central interaction

1. Open **Your decision** and inspect the test. Rerunning it should produce the same 100% result.
2. Check the entry log. The report should show 1,000 receipts for 1,040 attempts, or 96.2% rounded to one decimal place.
3. Try the other choice and approve launch. The same gap should surface through a colleague’s review.
4. Select **Replay story** to reset the decision and delegation controls.

## Credits

The illustrations and ambient soundtrack were generated for this essay. DM Sans and DM Mono are distributed under the SIL Open Font License. See the licenses for [DM Sans](assets/dm-sans-license.txt) and [DM Mono](assets/dm-mono-license.txt).
