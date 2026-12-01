# Learning architecture status

The lesson shell implements **Interactive Experience**, **Visual Mathematical Reference**
and **Visual Transformer Reference**. See the [architecture](src/docs/learning-architecture.md)
and [ADR 001](src/docs/adr/001-three-tab-learning-architecture.md). Further content
and activity development remain incremental.

## Local review

From `site/`, run `npm run dev -- --background` and use the port Astro reports.
Published lesson: <http://localhost:4321/learn/linear-algebra/vectors/>.
Select **Enter Interactive Experience** to open the three-activity immersive introduction.
Exit returns to the normal lesson; re-entry keeps activity state until a page reload.
Navigation preview: <http://localhost:4321/previews/lesson-navigation/>.
Stop the server with `npm run astro -- dev stop`.

## Lesson shell API and compatibility

`LessonNavigation.astro` accepts a stable page-unique `id` and optional `phases`
with unique `{ id, title, sequential? }` entries. Canonical slots:

- `interactive-${phase.id}` (or `interactive-experience` without phases).
- `interactive-activities`: independent activities after the investigations.
- `visual-mathematical-reference` and `visual-transformer-reference`.

Legacy `discover-*`, `discover`, `practice`, `math-theory` and `transformer` slots
remain fallbacks; canonical slots take priority. Legacy `discover` identifiers in
step support and `showDiscoverStep` remain internal compatibility APIs.

All tabs are freely accessible and hide rather than unmount panels. Keyboard
Left/Right and Home/End select tabs; Previous/Continue retain phase navigation.
Final Continue opens Visual Mathematical Reference. Without JavaScript, panels and
phases remain visible while navigation controls stay hidden.

Ordinary visits always start in Interactive Experience. The deprecated
`rememberIntroduction` prop is accepted but ignored; old introduction local-storage
keys are neither read, written nor deleted. Answers and active phases persist only
while mounted. Explicit URL fragments can open another tab or investigation.
Old shell-scoped tab/panel IDs for Discover and Practice map to Interactive Experience;
Math Theory and Transformer map to their corresponding references. Existing phase
and content IDs remain available in retained compositions. The published vector lesson
now mounts the introductory workspace instead of its old phases/independent exercises;
old individual phase/activity fragments no longer identify published content. Routes,
breadcrumbs, sidebar and Back to Vectors remain intact outside the immersive workspace.

# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
