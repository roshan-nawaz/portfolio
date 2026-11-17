# Repository working agreement

## Scope and authorization

This is a learning project. Explain the problem, architecture, trade-offs, and implementation plan before each phase; obtain user approval before implementing that phase. Implement incrementally, explain important code and configuration, provide local test commands, verify the result, and document decisions.

The initial documentation task is complete. The user has authorized updating the frontend design to Atomic Design and implementing Sprint 1 (the React foundation described in the roadmap). Proceed within that scope without requesting approval again. Later phases still require their own plan and approval. Never create billable AWS resources without explicit approval. Do not invent personal details, achievements, project outcomes, or metrics.

## Preserve the repository

- Inspect existing files before editing. Preserve existing scaffolding, dependencies, lockfiles, and configuration unless a specific change is authorized.
- Use one root Python 3.11 environment managed by `uv`; use npm for frontend dependencies.
- Keep React development on `localhost:5173` and the future backend on `localhost:8000`.
- Use a modular monolith with native Python Lambda handlers. Keep business logic independent of AWS event shapes.
- No microservices, Kubernetes, load balancer, or continuously running production containers for V1.
- Do not replace the root placeholder or Vite starter until the relevant implementation phase is approved.

## Design boundaries

### Frontend Atomic Design

- Use `frontend/src/components/atoms`, `molecules`, `organisms`, and `templates`; route-level components belong in `frontend/src/pages`.
- Atoms are primitives; molecules compose atoms; organisms form functional sections; templates arrange reusable page structure; pages supply application data and compose the view.
- Component imports flow strictly downward: pages -> templates -> organisms -> molecules -> atoms. A level may skip intermediate levels but must never import its own or a higher component level. Shared `types`, pure `utils`, `styles`, and `assets` are permitted dependencies. `App.tsx` composes routing and templates.
- Keep separate `hooks/`, `services/`, `context/`, `types/`, `utils/`, and `styles/` directories. Leave unused directories empty with `.gitkeep` until needed; do not invent hooks, contexts, or services to populate them.
- Presentation components receive data and callbacks through TypeScript prop interfaces. No backend calls, service imports, application hooks, context consumption, or business rules in atoms, molecules, organisms, or templates. React hooks for local UI state and accessibility IDs are allowed.
- Put transport calls in services, stateful application orchestration in hooks, and shared state in context only when necessary. Pages connect those hooks/state to presentation props. Keep utilities pure and types independent of UI.
- Use `styles/tokens.css` for reusable semantic colors, typography, spacing, radii, and component variants. Keep Tailwind classes statically discoverable; CSS variant classes use token values.
- Run ESLint to enforce import direction and presentation network restrictions. The local rule resolves relative paths, checks imports/re-exports/dynamic imports, and uses a presentation external-library allowlist. Do not introduce barrel files, aliases, or alternative module loaders that bypass these boundaries. Extend the policy deliberately if dependencies change.
- Keep native HTML within components. Extract a component for a reusable contract or distinct UI behavior, not for every element. Do not add speculative providers, generic render systems, memoization, or state libraries.

`content/` is the planned single source of truth for approved public information. Frontend build data and S3 knowledge are generated publications of that content, not separately maintained copies.

Use React state, reducers, context, and hooks before introducing another state library. Keep the portfolio functional without the AI backend. All agent tools are read-only and allowlisted. Validate inputs and model outputs, bound inference and tool execution, and resolve citations against approved content.

Never place AWS credentials or private content in frontend assets. Use least-privilege IAM. Do not trust client session IDs or forwarded headers as visitor identity. Avoid logging chat text, secrets, raw visitor addresses, or full request events.

## Verification and records

Run checks appropriate to each change and report what actually ran, including failures and unverified assumptions. Preserve user changes. Record architecture decisions in `docs/high-level-design.md` initially; add separate ADR files when decisions warrant them. Keep requirements, API contract, and implementation status consistent.

Frontend checks: `npm --prefix frontend run lint` and `npm --prefix frontend run build`. Future Python checks use `uv run pytest` and `uv run ruff check backend`; no backend tests or implementation exist at this stage.
