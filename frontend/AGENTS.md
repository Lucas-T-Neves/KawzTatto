# Kawz Tattoo frontend

JavaScript + React + Vite + CSS Modules application.

## Development Server

Start Vite with `npm run dev` from `frontend/` and open `http://localhost:8443`. Set `PORT` to use a different port.

## Project Structure

See ARQUITETURA.md for the source map. Keep layer names and MVVM segments in English, domain file names in Portuguese. Use public index.js exports across slices.

- src/app/main.jsx initializes React and imports src/app/styles/global.css.
- src/app/App.jsx owns authentication. src/app/router/Rotas.jsx registers routes. src/app/view/AreaAutenticada.jsx composes pages and src/app/viewmodel/useAreaAutenticadaViewModel.js coordinates their state.
- src/pages, src/widgets, src/features and src/entities group screens, reusable sections, user actions and domain data respectively.
- src/shared contains common controls, styles, hooks and HTTP utilities.

## Dependencies

- Runtime: React 19 and React DOM 19
- Icons: `lucide-react`
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8 and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

Preserve the MVVM architecture, local data, login flow and accessible controls. Use native popovers for selectors and native `dialog` elements for modals with browser-managed focus. Do not introduce a third-party component kit.

This project uses **CSS Modules** for application styles. Keep page-specific CSS in the matching View.module.css and control styles alongside each component. For shared styles use `src/shared/styles/Aplicacao.module.css` and resolve its class names through `cssClass` from `src/shared/styles/classes.js`. For DOM queries, use `classSelector` to resolve module class names rather than hardcoded selectors. Global utility names are passed through unchanged. Reuse local React primitives from `src/shared/ui/controles/index.jsx`.

Tailwind CSS v4 remains installed for the existing global reset and utilities via `@tailwindcss/vite` in `vite.config.js`. `src/app/styles/global.css` owns all design-system variables, font wiring and base styles; do not hardcode visual values in JSX. Keep CSS `@import` statements first, then any `@font-face` rules and font-family defaults. No external UI component library is required.

## Verification

- Browser tests with an isolated simulated API: `npm run test:e2e` (see README for browser setup).

- Production build: `npm run build`
- Model and API tests: `npm run test:model` and `npm run test:architecture`
- Local UI rendering tests: `npm run test:ui` (HTML rendering only, not browser layout or interaction)
- The application source uses `.js` and `.jsx`, not TypeScript.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.
