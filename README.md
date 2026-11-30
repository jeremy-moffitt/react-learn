# React Learning Path

A browser-based tutorial for learning React fundamentals and intermediate patterns. It includes eleven short lessons grouped into collapsible learning tracks, formatted code examples, course navigation, completion progress, and interactive counter and drag-and-drop demos.

## Requirements

- Node.js 20.19+ or 22.12+ (required by Vite 7)
- npm

## Install and run

From this directory, install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`) in a browser. Stop the server with `Ctrl+C`.

## Build and preview

Create and locally preview a production build:

```bash
npm run build
npm run preview
```

The generated site is written to `dist/`. Deploy the contents of that folder to a static web host.

## Tests and coverage

Run the unit tests once, or start Vitest in watch mode while developing:

```bash
npm test
npm run test:watch
```

Generate a V8 coverage summary in the terminal and an HTML report in `coverage/`:

```bash
npm run test:coverage
```

## Add a lesson

Lessons are defined as objects in `src/lessons.js`. Add another object to the `lessons` array with a unique `id`, `track` (`getting-started` or `intermediate`), title, summary, intro, takeaways, and one or more sections. Each section supplies a heading, explanation, code label, language, and code string; the lesson navigation and progress count update from the array automatically. Lessons can opt into an interactive example with `demo: "counter"` or `demo: "reorder-list"`.
