> Thanks for contributing!

This repository is **Buefy 0.9.x for Vue 2**, a maintenance line. Buefy for Vue 3 (v1 and later) lives in [buefy/buefy](https://github.com/buefy/buefy). Bug fixes are welcome here. New features should normally target buefy/buefy.

# Use of AI

We're fine with contributors using AI tools (Copilot, ChatGPT, Claude, etc.) to help write code, draft issues, or debug problems. Used well, they lower the barrier to contributing. In return, we ask for honesty and accountability, in line with what most other open source projects now expect:

- **Disclose it.** If AI materially helped produce a PR's code or an issue's content, say so by checking the corresponding box in the issue/PR template. This isn't about shaming AI use; it helps maintainers calibrate how closely to review.
- **You are responsible for it.** Submitting a contribution means you've read, understood, and verified it yourself. "The AI wrote it" is not an excuse for bugs, style violations, made-up APIs, or failing tests. Review AI output as critically as you would a stranger's patch.
- **No fabricated or unverified bug reports.** Don't file issues describing behavior you haven't actually reproduced. Hallucinated stack traces, invented reproduction steps, or "plausible sounding" bugs waste maintainer time and will be closed.
- **No unreviewed bulk/"slop" PRs.** Large AI-generated changes that weren't meaningfully reviewed by a human, or that exist mainly to pad a contribution history, will be closed without much discussion.
- **Respect licensing.** Only submit AI-generated code you have the right to contribute under Buefy's license. Don't paste in output you know reproduces copyrighted/licensed source without permission.
- **Everything else still applies.** AI-assisted contributions go through the same bar as any other: tests must pass, lint must be clean, and the guidelines below still hold.

# Raising an Issue

- Make sure the issue hasn't been raised yet
- Include **screenshots** or animated GIFs in your issue whenever needed (if visual issue)

# Submitting a Pull Request

- **Submit your PR against the `main` branch**
- Merging a PR does **not** publish to npm. Maintainers cut releases separately (see [Releasing](#releasing-maintainers))
- **DO NOT** bump the package version or edit `CHANGELOG.md`. Maintainers handle both (see [Releasing](#releasing-maintainers))
- **DO NOT** change the `vue` (`2.6.11`) or `bulma` (`0.9.4`) versions. Library code must keep working with Vue 2.6
- Keep changes minimal and backward-compatible: this is a maintenance line
- Include **screenshots** or animated GIFs in your pull request whenever needed (if visual changes)
- It's OK to have multiple small commits as you work on the PR - we will let GitHub automatically squash it before merging
- Make sure lint and the unit tests pass by running `npm test` (lint, then unit tests)
- Snapshots are never updated automatically: a changed snapshot fails `npm run unit` (and CI). If the change is intended, run `npm run unit:update` and review the updated `__snapshots__` files before committing
- For bug fixes, add a regression test that fails without the fix and passes with it
- If your change is visible to users (props, events, slots, defaults, behavior), update the documentation in `docs/` too
- **DO NOT** commit the `lib` and `dist` folder, use it only for testing on your end
- If adding new feature:
    - Provide convincing reason to add this feature. Ideally you should open a suggestion issue first and have it greenlighted before working on it

## Principles

### 1. Desktop and Mobile support

It has to work, **and** have great UX on both platforms.

### 2. Lightweight and simple

- Keep it simple.
- Performance is UX, keep it lightweight.
- Avoid HTML-only components, if it doesn't need JavaScript, then it doesn't need Vue (with a few exceptions).

### 3. Keep Bulma design

Buefy is based on Bulma, let's keep its design.

### 4. Transitions / Animations GPU-based only

The only properties that uses hardware acceleration are:

- transform
- opacity
- filter

These are two great articles about it: https://medium.com/outsystems-experts/how-to-achieve-60-fps-animations-with-css3-db7b98610108 and https://www.sitepoint.com/introduction-to-hardware-acceleration-css-animations/.

And here is one about the FLIP technique (which `<transition-group>` uses internally): https://aerotwist.com/blog/flip-your-animations/.

## Buefy Javascript styleguide

- Code quality is checked by [ESLint](https://eslint.org). Run `npm run lint:fix` to apply automatic fixes.
- The docs pages (`docs/pages`) are excluded from the style rules, but `npm run lint` still checks them for syntax and template errors (`npm run lint:docs`).
- Components use the Options API and share behavior through the mixins in `src/utils/`.
- Add comments if method is too complex and/or whenever you judge necessary.

## Buefy Sass styleguide

- **Always on a separated file** in `/src/scss/components`
- **Use .scss extension**
- **Use kebab-case**
- Use only **classes**
- Use only **double quotes** `"`
- Use only **rem** or **em** for `padding`, `margin` and `font-size`
- **No trailing space**
- End files with a **new line**
- Order the CSS rule by:
    - direct styles
    - nested tags
    - pseudo-classes
    - modifiers
    - responsive styles

Sass example:

```scss
.element {
    // Direct styles
    @extend .something;
    @include mixin;
    property: value;
    // Nested tags
    span {
        // ...
    }
    .child {
        // ...
    }
    // Pseudo-classes
    &:before {
        // ...
    }
    // Modifiers
    &.is-active {
        // ...
    }
    &.has-icon {
        // ...
    }
    // Responsive styles
    @include mobile {
        // ...
    }
    @include tablet {
        // ...
    }
}
```

# Development Setup

You need [Node.js](https://nodejs.org/) **version 20 or later** (see `engines` in `package.json`). CI runs on Node 20.

After cloning the repo, run:

```bash
npm install
```

Common NPM scripts:

```bash
# serve docs with hot reload at localhost:8080
npm run dev

# check the code style, and the docs pages for syntax errors
npm run lint

# apply automatic ESLint fixes
npm run lint:fix

# run the unit tests
npm run unit

# run the unit tests and update snapshots (review the changes!)
npm run unit:update

# run a single spec
npx jest src/components/table/Table.spec.js

# lint, then unit tests (what CI runs)
npm test

# build lib in /dist folder
npm run build:lib

# build docs in /dist-docs folder
npm run build:docs

# build docs and lib
npm run build
```

# Releasing (maintainers)

Contributors don't need to do anything here. The overall flow is:

1. A PR is merged into `main`.
2. Every push to `main` automatically publishes a development build to GitHub Packages as `@buefy/buefy-vue2` (version `<version>-<commit sha>`) for evaluation ([`publish_dev_to_gpr.yml`](workflows/publish_dev_to_gpr.yml)). This is not a release.
3. When ready, a maintainer cuts a release (steps below), which publishes the package to npm.

**Releases from this repository must stay on the `0.x.x` line (below v1).** Versions 1.0.0 and later belong to Buefy for Vue 3 in [buefy/buefy](https://github.com/buefy/buefy). The publish workflow refuses to publish any version whose major number is not `0`.

Publishing to npm happens automatically via the `Publish buefy to NPM` GitHub Actions workflow ([`.github/workflows/npm_deploy.yml`](workflows/npm_deploy.yml)), which runs when a **GitHub Release is published from the `main` branch**. Pushing commits or tags on their own does not trigger a publish. Maintainers can also run the workflow manually via `workflow_dispatch`.

The workflow runs in the `npm-publish` environment: a required reviewer must approve each run in the Actions tab before it publishes, and the environment only accepts runs from `main` or `v*` tags.

Releases are published under the `vue2` npm dist-tag, not `latest`, so a 0.x release never replaces `buefy@latest` (the Vue 3 line). Vue 2 users install by version: `npm install buefy@^0.9`.

To cut a release:

1. Bump the `version` field in `package.json` (and `package-lock.json`) to the next `0.9.x` version.
2. Finalize the entry for this version in [`CHANGELOG.md`](../CHANGELOG.md), covering everything merged since the last release.
3. Merge these changes into `main`.
4. On GitHub, [draft a new Release](https://github.com/buefy/buefy-vue2/releases/new) targeting `main`, tagged `vX.Y.Z` to match the bumped version, and publish it.
5. Approve the pending `npm-publish` deployment in the Actions tab.

Publishing to npm uses [Trusted Publishing](https://docs.npmjs.com/trusted-publishers) (OIDC), so there is no long-lived `NPM_TOKEN` secret to manage. The `buefy` package's Trusted Publisher configuration on npmjs.com must reference this repository and the `npm_deploy.yml` workflow for publishes to succeed.
