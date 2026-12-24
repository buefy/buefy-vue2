# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Buefy 0.9.x: Vue 2 UI components on top of Bulma. This is a **maintenance line**. Buefy for Vue 3 (v1+) lives in [buefy/buefy](https://github.com/buefy/buefy), and new features normally go there. Keep changes minimal and backward-compatible.

## Commands

Requires Node >= 20 (CI tests Node 22, 24 and 26).

```bash
npm run dev            # docs site with hot reload at localhost:8080 (also the demo/playground for components)
npm test               # lint, then unit tests
npm run lint           # style rules on src and docs, plus correctness-only rules on docs/pages (lint:docs)
npm run lint:fix
npm run unit           # all Jest specs
npm run unit:update    # update snapshots; review the diff
npm run build:lib      # Rollup JS + Sass + Vetur metadata into dist/
npm run build:docs     # docs site into dist-docs/

npx jest src/components/table/Table.spec.js                                        # one spec
npx jest src/components/tooltip/Tooltip.spec.js -t "onHover" --coverage=false      # one test, no coverage table
```

A changed snapshot fails `npm run unit`; snapshots are never updated automatically. A pre-commit hook runs `eslint --fix` on staged files.

## Contribution rules (from .github/CONTRIBUTING.md)

- PRs target `main` and are squash-merged.
- Do not bump the version or edit `CHANGELOG.md` in a normal PR; only release PRs do. The version must stay `0.x` (CI enforces it).
- Do not change the `vue` (2.6.11) or `bulma` (0.9.4) versions. Library code must work on Vue 2.6, so no 2.7-only APIs.
- Bug fixes need a regression test that fails without the fix. User-visible changes need a `docs/` update.
- Disclose AI use through the checkbox in the PR/issue template, and never report a bug that has not been reproduced.
- Do not commit `dist` or `lib`.
- Publishing a GitHub Release targeting `main` triggers the npm publish (dist-tag `vue2`, never `latest`). Every push to `main` also publishes a dev build to GitHub Packages.

## Architecture

**Component packaging.** Each `src/components/<name>/` folder has an `index.js` that exports a Vue plugin as default, plus the components as `B<Name>`. `src/components/index.js` lists all plugins and `src/index.js` installs them. Rollup discovers the component folders by itself and builds full bundles, `esm`/`cjs` entries per component, and a standalone UMD bundle per component. Consequences:

- Library source must use **relative imports**. The `@components` and `@utils` aliases exist only in Jest and the docs webpack config, not in Rollup, so use them only in specs and docs.
- Each UMD component bundle contains its own copy of `src/utils`. State that must be shared between components cannot live in a module variable; `src/utils/scrollLock.js` keeps its state on `document` for this reason.

**Global config.** `src/utils/config.js` holds the `default*` options. `Vue.use(Buefy, options)` *replaces* the exported `config` binding through `setOptions`, so read options lazily, e.g. `default: () => config.defaultTooltipType` in props. A new option also needs entries in `types/components.d.ts` and `docs/pages/installation/api/constructor-options.js`.

**Programmatic components.** Dialog, Loading, Modal, Notification, Snackbar and Toast also export a `<Name>Programmatic` object, registered as `this.$buefy.<name>`. It instantiates the component with `vm.extend(...)` outside the app's tree, so these components must mount, close and destroy themselves.

**Shared behaviour is in mixins** (`src/utils/`, Options API throughout):

- `FormElementMixin`: all inputs. Handles focus and HTML5 validation, and passes status type and message to the parent `Field`, which it finds by walking up to three `$parent`s for `_isField`. `getElement()` follows each component's `_elementRef` data field down to the native element.
- `ProviderParentMixin` / `InjectedChildMixin`: parent/child registration through provide/inject (Carousel, Dropdown, Progress). With the `Sorted` flag, children are ordered by their position in the slot. `TabbedMixin` / `TabbedChildMixin` provide the shared base of Tabs and Steps.
- `NoticeMixin`: Toast, Snackbar and programmatic notifications (containers, positions, queueing). `MessageMixin`: Message and Notification.
- `TimepickerMixin`: Timepicker and Clockpicker. `CheckRadioMixin`: Checkbox, Radio and their button variants.

**Overlays and cleanup.** Modal, Sidebar and Dropdown lock page scrolling only through `lockScroll`/`unlockScroll` (reference-counted: release exactly once per acquire). Components with `append-to-body` move elements to `<body>`. Teardown of those elements, listeners and timers must not depend on the current prop values, because props can change while the component is open.

**SSR.** The library is used with Nuxt: guard `window`/`document` access outside client-only hooks, and take `HTMLElement` and `File` from `src/utils/ssr.js` in prop types.

**Styles.** Component Sass is in `src/scss/components/_<name>.scss`, never in the `.vue` files, and is imported by `src/scss/buefy.scss`. Use kebab-case classes only, double quotes, and `rem`/`em` for padding, margin and font-size. Animate only `transform`, `opacity` and `filter`. jsdom does not compute CSS; `dropdown.scss.spec.js` shows how to test compiled selectors instead.

**Docs.** `docs/pages/components/<name>/` has the page, `examples/Ex*.vue` (rendered live and shown as source through `raw-loader`), `api/<name>.js` (props, slots, events, methods) and `variables/<name>.js`. `build/vetur.js` generates the published editor metadata from the `api` files, so `build:lib` depends on them. New pages also need entries in `docs/data/routes.json` and `docs/data/menu.json`. The theme customizer (`docs/customizer/`, `docs/components/TheCustomizer.vue`) compiles `docs/assets/scss/_site.scss`, Bulma and Buefy in the browser, in a worker emitted by `build/customizer-plugin.js`; keep fonts and other large imports in `main.scss`.

**Tests** sit next to the source as `*.spec.js` and use Jest 23 with `@vue/test-utils` 1.0.0-beta.29, which updates synchronously by default. The bundled jsdom is old and lacks some DOM APIs (e.g. `insertAdjacentElement`), so specs may need polyfills.
