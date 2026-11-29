# Design system

Architecture status: the [three-tab shell](learning-architecture.md) is implemented
under [ADR 001](adr/001-three-tab-learning-architecture.md). Discover refers to the
retained guided investigations, not a separate current tab. Further content development
remains pending.

## Flat design philosophy

Transformer Math Lab uses modern, geometric, flat design. Preserve rectangular tiles, navigation elements and buttons. Establish hierarchy through the approved background colors, typography and spacing rather than decorative outlines, elevation or ornament.

- All buttons, lesson tabs, header/navigation links presented as controls, clickable subject/topic/lesson tiles, multiple-choice tiles and lesson return tiles must be flat, square-cornered and borderless throughout the project: `border: none`, `border-radius: 0`, `box-shadow: none`, and no gradients or decorative outlines/underlines. Component-specific styles must not reintroduce these decorations.
- Establish hierarchy using flat background colors, typography and spacing. Do not use pill shapes or elevation. The existing radius tokens do not authorize rounding buttons, tabs or clickable tiles.
- Preserve functional input boundaries and accessible focus/selection indicators. Borderless decoration does not mean removing boundaries needed to identify a control, native affordances, or visible keyboard focus.
- Keep mathematical colors consistent with the semantics below, with text, labels, line styles or geometry providing alternatives to color-only meaning.
- The brand wordmark remains a dark homepage link on hover without a background or underline. Its keyboard focus indicator remains visible.
- Navigation follows Homepage → Subject → Topic → Lesson. The obsolete `/learn/` overview redirects to the homepage; nested routes remain in use.
- Lesson return navigation remains a rectangular, background-filled tile: a small “← Back to” line above the bold parent-topic name. Its name and destination come from shared curriculum metadata.

This is a mandatory project-wide button, tab and tile standard. Essential input boundaries, native input indicators, mathematical geometry and visible keyboard focus are functional exceptions, not decoration. Noninteractive mathematical containers and page layouts are not redesigned by this standard.

## Color system

Colors are owned by `src/styles/global.css`. Components should reference these tokens rather than introduce local palette literals. Preserve Geist, KaTeX, mathematical serif and monospace typography and the approved palette. Control geometry follows the mandatory flat standard below.

## Interface palette

| Token | Value | Role |
| --- | --- | --- |
| `--color-background` | `#F8F9FB` | Page background |
| `--color-surface` | `#FFFFFF` | Primary surface |
| `--color-control` | `#EEF1F5` | Secondary surface and secondary controls |
| `--color-text` | `#171A21` | Primary text |
| `--color-heading` | Alias of text | Headings |
| `--color-muted` | `#626B78` | Secondary text |
| `--color-border` | `#DFE3E8` | Neutral hover background; not an essential boundary |
| `--color-primary` | `#2563EB` | Links and accent |
| `--color-primary-hover` | `#1D4ED8` | Accent hover |
| `--color-button` | Alias of text | Primary action background |
| `--color-on-primary` | `#FFFFFF` | Text on primary actions and accent hover |
| `--color-primary-soft` | Alias of control | Text selection background |
| `--color-focus` | `#2563EB` | Focus outlines |

## Mathematical semantics

| Token | Value | Role |
| --- | --- | --- |
| `--math-vector` | Alias of primary | Primary mathematical object |
| `--math-horizontal` | `#EA580C` | Secondary object or component |
| `--math-vertical` | Alias of horizontal | Another component, distinguished by position and dashed strokes |
| `--math-result` | `#0D9488` | Result or output graphics |
| `--math-transform` | `#7C3AED` | Transformation or mapping |
| `--math-grid` | `#94A3B8` | Nonessential auxiliary geometry |
| `--math-axis` | Alias of muted | Essential axes and small axis labels |
| `--math-handle-outline` | Alias of surface | Handle separation |
| `--math-component-text` | `#C2410C` | Accessible small component labels |
| `--math-result-text` | `#0F766E` | Accessible result text |

The result and transformation graphic tokens define semantics for future uses; they do not imply a simulation is implemented. Existing success, error and warning palettes remain unchanged. Mathematical output teal is distinct from correctness feedback green.

## Contrast and accessibility decisions

Contrast was calculated using WCAG relative luminance, testing unrounded values against 4.5:1 for normal text and 3:1 for essential graphics and state indicators. Displayed ratios below are rounded only for reporting.

| Foreground | White | Page | Secondary surface |
| --- | ---: | ---: | ---: |
| Primary text / primary button | 17.41 | 16.53 | 15.37 |
| Secondary text | 5.39 | 5.12 | 4.76 |
| Accent / focus blue | 5.17 | 4.91 | 4.56 |
| Accent hover | 6.70 | 6.36 | 5.92 |
| Component orange | 3.56 | 3.38 | 3.14 |
| Result teal | 3.74 | 3.55 | 3.30 |
| Transformation purple | 5.70 | 5.41 | 5.03 |
| Auxiliary gray | 2.56 | 2.43 | 2.26 |
| Subtle border | 1.29 | 1.22 | 1.14 |
| Component text variant | 5.18 | 4.92 | 4.57 |
| Result text variant | 5.47 | 5.20 | 4.83 |

Accessibility-driven deviations and restrictions:

- Use darker orange and teal variants for small text; the proposed graphic colors fail 4.5:1. Keep primary text for challenge coordinate labels, including solved states.
- Reserve auxiliary gray and subtle borders for nonessential decoration. Essential axes and labels use secondary text color.
- Text and number fields use a 1px boundary in secondary text color, rather than relying on low-contrast surface fills. The control standardization below replaces the earlier inset boundary shadow with a real border.
- Keyboard focus keeps its existing outline widths and offsets using `:focus-visible`. Primary actions use white text on dark ink; hovered actions use white on accent hover. Selection uses contrasting backgrounds, typography and native ARIA/checked states, without decorative underlines. Mathematical meaning retains labels, position and dashed geometry alongside color.
- Do not infer correctness from the new mathematical palette. Existing status messages, success/error/warning text and their background colors are retained.

This is source-level contrast verification, not a WCAG compliance claim. Browser access was unavailable during the refinement, so computed-style, cross-device and visual checks remain outstanding. Existing lesson prose referring to component hues was not edited; horizontal and vertical component geometry now shares the secondary-object color and retains solid/dashed differentiation.

References: [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

## Interactive control standards

Shared control appearance is owned by `src/styles/global.css`. Existing component styles retain functional widths, responsive behavior and larger control targets; they do not define a competing button palette or decorative boundary style. No new `!important` rules are used to enforce this standard.

- **Geometry:** buttons, tabs, navigation/return tiles, multiple-choice rows and letter indicators have zero border radius and no decorative borders, shadows, gradients or outlines. Text/number fields are also square while retaining their functional 1px boundary. Mathematical brackets, axes and SVG handle strokes are retained. Header/footer separator lines are removed.
- **Typography:** buttons and editable fields use `--font-body` (Geist with the approved fallbacks). Existing local font sizes and weights are retained, including bold selected tabs. KaTeX, mathematical serif and monospace typography are unchanged.
- **Size:** standard buttons, editable fields and ranges have a `--touch-target` minimum height of 44px. Existing 48px exercise controls and 56px multiple-choice rows remain larger. A 1px padding compensation replaces each removed 1px button/choice border, retaining the previous outer footprint, including tab dimensions. Numeric fields, inline blanks and full-width submission/reset buttons keep their different widths. Text can wrap within buttons rather than overflowing narrow layouts.
- **Primary actions:** exercise submission, Continue, animation playback and the animation's forward action use `--color-button` with `--color-on-primary` text. These role rules apply only to enabled controls.
- **Secondary actions:** Previous and Reset use `--color-control` and primary text, with no border. Text contrast identifies these controls; native labels and semantics are retained.
- **Hover and press:** enabled non-tab buttons use accent-hover blue with white text on hover and dark ink with white text when pressed, without underlining. Fields keep a functional blue hover boundary. Multiple-choice rows use neutral hover/pressed backgrounds; selected rows retain dark backgrounds with white text and a bold, blue-backed square letter indicator.
- **Lesson tabs:** inactive background `#EEF1F5`, inactive text `#171A21`, hover background `#DFE3E8`, selected background `#171A21`, selected text `#FFFFFF`. Selected styling takes priority during hover/press. All three tabs have no border, rounding, shadow, gradient or underline. Selection remains indicated by background contrast, existing bold type and `aria-selected`; keyboard focus is a separate outline. Tab layout, responsive flex rules, ARIA relationships, keyboard handlers and retained panel state are unchanged.
- **Focus:** keyboard focus uses the shared 3px blue outline and 3px offset through `:focus-visible`. Multiple-choice labels draw this functional outline only when their native radio is keyboard-focused. Do not remove focus outlines to achieve the borderless appearance.
- **Disabled:** native `disabled` remains the source of behavior. Disabled buttons use neutral colors, 0.55 opacity and a not-allowed cursor. They receive no enabled hover/press treatments. Disabled fields/ranges use the same opacity and cursor. Disabled controls are exempt from WCAG minimum contrast requirements; this is not a claim that they meet active-control ratios.
- **Fields:** native text and number inputs retain their input types, labels, Enter handling, decimal settings and validation. They use real 1px boundaries with no inset shadow. Correct/incorrect fill-in backgrounds and text remain intact. Placeholder text uses secondary text color at full opacity.
- **Sliders:** keep native range semantics, bounds, stepping, labels and keyboard behavior. Shared CSS supplies rectangular tracks/thumbs in Safari, Chromium and Firefox; see the range standard below. No JavaScript slider widget or duplicate mathematical state is introduced.

Source-level contrast checks use the existing palette: white on primary ink is 17.41:1; white on accent hover is 6.70:1. Secondary text and essential input boundaries provide at least 4.76:1 against the three standard surfaces; blue focus provides at least 4.56:1. White on the blue multiple-choice indicator is 5.17:1. Selection retains weight cues and native checked/ARIA state without decorative underlines. Button/tile boundary contrast is not required where sufficiently contrasting text identifies the control; low-contrast neutral fills must not replace essential input boundaries.

Developer-reported pre-checkpoint verification: Safari desktop and responsive browser checks are complete. This records the developer's checks of the existing experience, not independent verification of subsequent corrections or a claim of coverage in every browser. Physical touchscreen interaction, assistive-technology behavior and full accessibility compliance have not been established. Discover mounts the current laboratories; Independent activities and existing mathematical/Transformer reference fragments are now mounted in the three-tab shell. The published lesson does not expose every legacy exercise or explorer, so it cannot verify every component.


## Breadcrumbs and guided phase navigation

- Every `nav[aria-label="Breadcrumb"]` uses shared global styling, whether its children are an ordered list or an MDX paragraph. Clickable ancestors are neutral rectangular tiles with primary dark text, no underline, border, rounding, shadow or gradient. Hover uses the existing neutral border-color token as a background. Keyboard focus retains the shared blue outline. The current page stays a noninteractive `aria-current="page"` element. Links and separators wrap; destinations do not change.
- `LessonNavigation` generates a numbered Discover tracker from its existing phase configuration. Controls have names containing the phase number, total and title, and reference their phase section. Exactly one control has `aria-current="step"`; it uses white text on dark ink. Other controls use dark text on the neutral secondary surface. Controls wrap with at least 44px targets.
- Tab/Enter/Space use native buttons. Left/Right and Home/End select and focus tracker controls. Pointer activation, Previous and Continue focus the selected phase heading. The current phase count is announced politely. Section tabs retain their separate keyboard navigation and all remain freely accessible.
- A single `activePhase` drives the tracker, count, visibility and Previous/Continue. Final Continue opens Visual Mathematical Reference. Phases and islands are hidden, never recreated, preserving mounted experiment state. Existing experiment hidden-ancestor observers still cancel active dragging when a phase or tab is hidden. No progress score, completion gate or mastery claim is added.

## Native range-input presentation

- `src/styles/global.css` owns visible range geometry: a straight 8px neutral track, a square-cornered 20 × 28px blue thumb, and a 44px input hit area. Track boundaries use the existing secondary-text token so the input extent remains identifiable. No gradients, decorative shadows or rounded ends are used. Visualization dimensions are unchanged.
- WebKit pseudo-elements cover Safari/Chromium; Mozilla pseudo-elements cover Firefox. All three engines use a neutral track and blue thumb; Firefox's native progress segment is transparent so it does not add a filled-track difference. No gradient/shadow fill workaround or JavaScript value copy is used. `--range-color` can carry an existing mathematical semantic token.
- Hover darkens the thumb, active dragging uses dark ink, disabled controls use the muted token and shared reduced opacity, and keyboard focus uses the global outline. Native values, min/max, step, event handlers and keyboard stepping are unchanged.
- Checkboxes retain native checked semantics and platform glyphs, with blue accent, a 20px visible box and a square-corner preference. Platform checkbox rendering can vary. Selects and number inputs retain square corners, essential 1px boundaries, native arrows/spinners and the shared focus treatment; they were already consistent and need no replacement controls.
- These are source-level standards. Safari/Chromium/Firefox rendering, actual focus/touch behavior and responsive wrapping require browser review; unit tests and builds do not establish cross-browser visual verification.
