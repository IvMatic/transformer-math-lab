# Lesson navigation preview

From `site/`, run `npm run dev -- --background`, then open
<http://localhost:4321/previews/lesson-navigation/> (use the port printed by Astro
if 4321 is occupied). Stop the server with `npm run astro -- dev stop`.

The preview uses placeholder text and note inputs; the existing vectors lesson
is unchanged. Full integration requires a later migration of its content into
the section and phase slots, without copying the lesson into the preview.

`src/components/learning/LessonNavigation.astro` accepts:

- `id`: a stable, page-unique ID used for accessible relationships and saved
  introduction completion. Use a different ID for each lesson.
- `phases`: a nonempty array of `{ id, title }` objects with unique phase IDs.
- Named slots: `discover-${phase.id}` for each phase, plus `math-theory`,
  `practice`, and `transformer`. Slots accept Astro markup and existing hydrated
  interactive components.

All panels and phases remain in the DOM. Switching sections or phases preserves
mounted exercise state and the current Discover phase. Left/Right arrow keys,
Home, and End select and focus tabs; Tab enters the selected panel. Previous and
Continue move between phases; the final Continue opens Math Theory.

First visits start in Discover. Finishing the introduction saves completion in
local storage, so subsequent visits start in Math Theory. Every section remains
available at all times. If storage is unavailable, navigation still works and
new visits start in Discover. Exercise answers and active phases are retained
only while the page stays mounted, not across reloads. With JavaScript disabled,
all content is visible and the navigation controls are hidden.

To repeat the first-visit preview, remove
`transformer-math-lab:introduction:navigation-preview:v1` from this site's local
storage in browser developer tools, then reload (or use a fresh private window).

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
