# Sprint 1: React foundation with Atomic Design

Scope: implement the roadmap's initial React increment using the user's requested architecture. The application has a home route, shared layout, responsive navigation, semantic design tokens, and an unknown-route page. Backend and AWS work remain deferred. Existing dependency declarations and lockfiles are preserved.

## How the page is composed

`main.tsx` mounts App inside React StrictMode. App owns BrowserRouter and route definitions. A parent route renders RootLayout around Outlet; Outlet is replaced with HomePage or NotFoundPage based on the address. RootLayout stays independent of React Router by accepting `children` rather than importing Outlet itself.

| Component | Why it exists | Concepts to learn |
| --- | --- | --- |
| Button (atom) | Consistent native button styling, variants, and behavior | `ButtonProps` extends native TypeScript attributes; destructuring supplies defaults; remaining props forward event and ARIA attributes. Default `type="button"` avoids accidental form submission |
| Badge (atom) | Reusable status or section eyebrow | A `ReactNode` child is rendered inside the component; a union constrains variant names |
| SectionHeading (molecule) | Repeated section label, heading, and description | Composition combines an atom and native HTML; props keep content separate from presentation |
| Navbar (organism) | Header navigation and mobile disclosure | `useState(false)` stores local visibility; functional updates toggle from previous state. `useId` connects the disclosure to the menu. Conditional rendering changes the icon; `.map` creates links with stable keys; callbacks close the menu |
| HeroSection (organism) | Page introduction with a clear next anchor | A typed prop interface supplies text; semantic HTML and `aria-labelledby` name the section |
| RootLayout (template) | Consistent header, main landmark, footer, and skip link | `children` is a composition slot. Navigation data passes downward through props; the layout has no API dependency |
| HomePage (page) | Supplies project-scope copy and empty states | A fragment groups sections without a wrapper. One-off content stays inline rather than becoming needless components |
| NotFoundPage (page) | Useful fallback for unknown routes | React Router chooses the wildcard route. Link returns home without a document reload |

Components without inputs do not need empty prop interfaces. Shared NavigationItem is in `types/navigation.ts`; each reusable component keeps its own prop interface beside its implementation.

## State, data, and effects

Only Navbar needs state in this increment. Its state is UI behavior, not application business logic. Do not lift it to context or add a global store. React rerenders the relevant subtree when state changes; props flow downward and event callbacks request updates.

There is no external synchronization, timer, or network request, so `useEffect` is unnecessary. There is no expensive calculation, so useMemo/useCallback/React.memo are unnecessary. The empty hooks/services/context/utils directories reserve clear ownership without adding implementations. Future data fetching belongs in services, orchestrated by application hooks, then passed by pages to presentation components.

No approved personal profile or projects have been supplied. Sprint 1 shows project-scope explanatory copy and explicit empty states; `content/` remains the planned source for approved owner information in the portfolio-content phase. No fake resume, social links, or chat button are included.

## Styling

The existing Tailwind Vite package is now registered alongside the existing React plugin. `index.css` imports Tailwind, tokens, and base/component styles. Semantic `@theme` variables generate utilities such as `text-accent` and `px-gutter`; token-backed variant classes style Button and Badge. Variant names are constrained by TypeScript, while the CSS controls their appearance.

The layout includes mobile navigation, responsive typography and gutters, visible focus styles, named landmarks, decorative icons hidden from assistive technology, a skip link, and reduced-motion rules. Original starter assets and the unused App.css are retained but no longer imported.

## Dependency enforcement

The ESLint configuration retains the starter checks and adds a local architecture rule. Lower component levels cannot import higher or same component levels. Presentation cannot import services, application hooks, or context; network globals are restricted too. Relative imports, re-exports, and dynamic imports are checked. Support layers cannot import UI. See the [LLD](low-level-design.md) for the allowed graph and limits of static enforcement.

The small rule test suite checks permitted downward imports and rejects upward imports, service leakage, re-export bypasses, computed dynamic imports, and UI imports in support layers. It uses ESLint's existing RuleTester and Node's test runner; no test dependency was added.

## Run and verify

From the repository root:

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
Push-Location frontend
node --test eslint-rules/architecture.test.js
Pop-Location
npm --prefix frontend run dev
```

Vite is configured for `http://localhost:5173` with strict port selection. Check `/`, `/#work`, `/#approach`, and an unknown path. At mobile width, open/close navigation and follow a link. Use keyboard navigation and the skip link; confirm focus visibility, readable wrapping, and no horizontal overflow. The backend is not needed.

Installation note: the existing npm lockfile is incomplete for the current resolver: `npm ci` reports missing transitive `@emnapi` entries. This sprint does not regenerate it. If approved network access is available, `npm --prefix frontend install --no-save --package-lock=false` can restore local packages while preserving both dependency files, but it does not prove reproducibility from the current lockfile. Repairing the lockfile is a separate dependency maintenance task.

## Verification results

Follow-up learning increment: added `pages/ProjectsPage.tsx`, registered `path="projects"` in App under the shared layout, and added navigation from the Navbar and homepage. ProjectsPage reuses Badge and SectionHeading and returns home using Link. It shows an empty state until approved project data is available; no extra component layer, state, or API service is needed.

Follow-up verification: ESLint and the TypeScript/Vite production build passed after restoring the missing local Rolldown Windows binary. No dependency manifest or lockfile edits were made for this increment; existing user lockfile changes were preserved. Browser interaction checks remain manual.

- Local packages restored with `--no-save --package-lock=false`; no manifest or lockfile edits. npm reported 11 high-severity audit findings; dependency remediation is deferred rather than applying automatic fixes.
- ESLint passed, including architecture restrictions.
- TypeScript and Vite production build passed. The local installation resolved Vite 8.3.8 within the declared range; this is not an exact-lockfile verification.
- Architecture-rule regression suite passed all 13 RuleTester cases (five valid, eight invalid). Node's test subprocess required permission outside the sandbox.
- Development server started at localhost:5173. Home, unknown-path SPA fallback, App module, and CSS requests returned HTTP 200.
- Server-rendered smoke checks passed for HomePage and NotFoundPage inside RootLayout, including one h1, main landmark, initial closed mobile disclosure, and absence of starter copy. These checks do not exercise browser interactions.
- Documentation links and code-fence balance passed checks. Browser-level visual, keyboard, responsive, and menu interaction checks remain manual; no browser automation was available in this session.
