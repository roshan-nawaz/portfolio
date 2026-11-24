# Low-level design

Status: backend components remain proposed. The frontend Atomic Design foundation is implemented in Sprint 1; backend, chat, approved owner content, and cloud infrastructure are not implemented.

## Proposed layout

```text
backend/
  portfolio_api/
    entrypoints/       # Lambda event adapter and local HTTP adapter
    chat/              # ChatHandler, DTOs and error mapping
    agent/             # AgentService, bounded graph and ToolRegistry
    knowledge/         # KnowledgeRepository port and approved content models
    quotas/            # RateLimiter and QuotaRepository port
    adapters/          # Boto3 Bedrock, S3 and DynamoDB implementations
    settings.py        # Validated environment configuration
    bootstrap.py       # Dependency construction
  tests/               # Unit, contract, integration and concurrency tests
content/               # Future owner-approved source and revision manifest
infrastructure/        # Future CDK definitions, using root Python environment
```

The existing root `main.py` stays intact until its role is explicitly changed. Package/import and Lambda packaging configuration will be implemented with the backend phase. No nested Python project or environment is proposed.

## Components and dependency boundaries

| Component | Responsibility | Depends on |
| --- | --- | --- |
| ChatHandler | Validate DTO, request context, quota admission, response/error mapping | RateLimiter, AgentService, clock and identity interfaces |
| RateLimiter | Derive window keys and request atomic reservation | QuotaRepository, trusted clock, configured limits |
| QuotaRepository | All-or-nothing counter updates; classify quota denial versus dependency failure | DynamoDB adapter at composition boundary |
| AgentService | Grounded answer, bounded graph, output validation | BedrockClient, ToolRegistry, KnowledgeRepository |
| BedrockClient | Translate inference request/result, deadlines and bounded retry policy | Boto3 runtime client |
| ToolRegistry | Fixed allowlist, input schemas, invocation budget | KnowledgeRepository |
| KnowledgeRepository | Read an immutable approved revision and resolve references | S3 adapter; local content adapter for development/tests |

Entrypoints convert AWS or local HTTP requests to plain request/context models. Core services never read Lambda events or environment variables directly. Bootstrap validates settings and creates reusable clients; per-request mutable graph state is never reused across invocations.

## Read-only tools

| Tool | Validated input | Result |
| --- | --- | --- |
| search_projects | Bounded query and result limit | Approved summaries and stable project IDs |
| get_project | Known project ID | Case study with source IDs |
| get_architecture | Known project ID | Approved architecture description and diagram reference |
| get_experience | Optional approved experience ID | Public experience entries |
| get_skills | Optional bounded category | Approved skills and references |
| get_resume | No model-selected path | Approved public resume URL and metadata |

Tools return typed records carrying content revision and provenance. Reject unknown tool names, IDs, extra fields, arbitrary paths and URLs. Bound query results and total returned context. A fixed server prompt defines scope; content and user history cannot change tool permissions. Unsupported questions receive a scoped limitation.

Model output must match a response schema. Source and project IDs must exist in the retrieved approved revision. The server constructs public links from the manifest rather than trusting model-generated URLs. These checks verify provenance and shape; semantic grounding still requires adversarial tests and human review.

## Atomic fixed-window admission

Proposed counter items have `pk`, `count`, and `expiresAt` (epoch seconds). For UTC time `t`, minute index is `floor(t / 60)` and day index is `floor(t / 86400)`.

Keys are `visitor#{hmac}#minute#{minuteIndex}`, `visitor#{hmac}#day#{dayIndex}`, and `global#day#{dayIndex}`. Limits default to 5, 20, and 200. TTL is set beyond the end of each window for cleanup; expiration never determines whether a counter belongs to the active window.

Use one DynamoDB `TransactWriteItems` request with three distinct Update operations. Each adds one to the counter and sets its expiry, with condition `attribute_not_exists(#count) OR #count < :limit`. All checks and increments commit together; never use a read-then-write check or three independent updates.

Use a server-generated transaction token for bounded retry of the same reservation. Freeze window keys, expiry values, and transaction parameters across those retries. Keep retries within DynamoDB's 10-minute token validity window; the proposed application deadline is much shorter. A separate browser request is a separate admission; `sessionId` is not an idempotency key. If transaction outcome remains unknown, return a dependency error and do not invoke the model. Never blindly rerun with a new token after a timeout. See the official [TransactWriteItems reference](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_TransactWriteItems.html) for transaction and token semantics.

Conditional failures mean 429; transaction conflicts receive bounded retries with jitter and a request deadline; unrelated DynamoDB failures mean 503. Determine denied windows from supported cancellation details or strongly consistent reads after rejection. If the denied window cannot be determined, use a conservative delay to the latest applicable reset. Partial increments are impossible on an aborted transaction. Do not refund downstream failures, which would complicate concurrency and permit repeated unpaid work.

TTL deletion is asynchronous and can lag expiration by days, so window keys enforce resets independently of deletion. See the official [DynamoDB TTL documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html).

Visitor identity uses a server-held HMAC secret and the API Gateway trusted source address. Normalize IPv4/IPv6 representation consistently. The local adapter uses the socket peer address. Secret rotation changes visitor identities and needs a planned rollover; the global quota remains in force. Shared NATs share quota; changing networks can evade per-visitor controls.

## Proposed budgets and failure behavior

- Request body: 32 KiB; message: 2,000 characters; history: at most 10 entries and 8,000 total characters. Bound serialized context and tokens separately.
- Agent: at most 3 inference calls and 6 tool invocations; no unbounded graph edges. End with a safe limitation if the budget is exhausted.
- Proposed model budgets: 6,000 input tokens and 800 output tokens per call, subject to the selected model's tokenizer and context limits. Count full serialized prompts including tools and approved content.
- Proposed deadline ladder: Bedrock attempt at most 6 seconds; application 20 seconds; Lambda 25 seconds; API integration target 29 seconds; browser 32 seconds. Validate model latency and actual integration support before deployment.
- Bedrock: at most 2 attempts per logical call, within both request deadline and an overall maximum of 3 inference attempts per request. Account for SDK retries; do not layer unchecked SDK and application retries. Avoid retrying ambiguous inference timeouts that may already have incurred cost.
- Quota and content adapters use bounded attempts and fail closed for chat. Chat health does not trigger inference. Static pages remain usable.

All numbers above are proposed configuration defaults. No production settings exist yet.

## Frontend Atomic Design

Atomic Design organizes presentation by composition, not by file size. Use native HTML inside components and extract a new component only for reuse or a distinct behavior. A page can contain one-off markup. No generic component factories, mandatory wrappers at every level, or speculative optimizations are needed.

```text
frontend/src/
  App.tsx                  # Router and composition root
  main.tsx                 # React root and StrictMode
  components/
    atoms/                 # Button, Badge
    molecules/             # SectionHeading
    organisms/             # Navbar, HeroSection
    templates/             # RootLayout
  pages/                   # HomePage, ProjectsPage, NotFoundPage
  hooks/                   # Future stateful application orchestration
  services/                # Future HTTP transport and API mapping
  context/                 # Future shared state, only when needed
  types/                   # Shared TypeScript interfaces
  utils/                   # Pure helpers, only when needed
  styles/                  # Semantic tokens and global/variant styling
```

The empty support directories use `.gitkeep`; Sprint 1 needs no API service, application hook, context provider, or utility. Do not create unused implementations just to fill the architecture.

### Dependency direction

```mermaid
flowchart TD
    App[App: routing and composition] --> Pages[Pages: route data and orchestration]
    App --> Templates[Templates: reusable layouts]
    Pages --> Templates
    Pages --> Organisms[Organisms: functional sections]
    Templates --> Organisms
    Organisms --> Molecules[Molecules: small compositions]
    Molecules --> Atoms[Atoms: UI primitives]
    Pages --> Hooks[Hooks: application state and orchestration]
    Hooks --> Services[Services: API transport]
    Hooks --> Context[Context: optional shared state]
    Context --> Services
    Services --> API[Backend API]
```

Higher levels may skip levels: an organism can import an atom directly. Lower levels never import higher levels. Same-level component imports are disallowed to keep composition acyclic and explicit; extract a shared lower-level component when justified. All layers may use shared types, pure utilities, styles, and assets. Hooks, services, context, utilities, and types must not import presentation or pages. Context does not import application hooks, which prevents the reverse edge shown above.

ESLint's local `architecture/boundaries` rule resolves relative paths and rejects forbidden imports, re-exports, and dynamic imports. Presentation has an external-module allowlist (React and Lucide); changes to that list require an explicit architecture decision. Direct browser network globals are also restricted in presentation, pages, and utilities. Use relative imports; no aliases, barrel files, or alternative module loaders that bypass the policy. These checks support code review; business logic disguised as a pure utility still requires human review.

### Presentation and application boundary

Atoms, molecules, organisms, and templates receive data and callbacks as props. They never call the backend, import services/application hooks, consume application context, or implement business rules. Local interaction state is allowed: Navbar uses React's `useState` for a mobile menu and `useId` for its accessibility relationship.

Pages obtain application data from hooks or approved build data and pass it downward. Services own HTTP details, DTO mapping, timeouts, and transport errors. Hooks own loading/error state and application workflows. Context is reserved for state that actually needs multiple distant consumers. Shared TypeScript interfaces represent application records; each reusable component declares an exported prop interface, using `import type` for type-only imports. Components without props need no empty interface.

`App` mounts BrowserRouter and routes `/` to HomePage, `/projects` to ProjectsPage, and `*` to NotFoundPage. It injects Outlet into RootLayout's `children`, keeping the template independent of routing and data loading. Navigation is passed as typed data. Navbar retains native anchors; page-level Link components provide client-side transitions between HomePage and ProjectsPage. Native anchor navigation also supports homepage sections from other routes.

### Components implemented in Sprint 1

| Level | Component | Purpose and React concepts |
| --- | --- | --- |
| Atom | Button | Native button with typed attributes, semantic variant, safe default type; interface extension, prop destructuring and forwarding |
| Atom | Badge | Reusable status/eyebrow with accent and neutral variants; `children`, default props, union types |
| Molecule | SectionHeading | Composes Badge, heading and description; prop-driven reuse and accessible heading IDs |
| Organism | Navbar | Responsive navigation; local `useState`, functional updates, `useId`, conditional rendering, keyed list rendering and event callbacks |
| Organism | HeroSection | Introduction and section link; typed props, composition, semantic landmarks |
| Template | RootLayout | Shared header/main/footer and skip link; `ReactNode` children as a layout slot, navigation data passed down |
| Page | HomePage | Populates the page with project-scope copy and honest empty states; fragments and composition, no invented owner data |
| Page | ProjectsPage | Follow-up routing example: projects introduction and empty state, reusing Badge/SectionHeading, with a client-side Link home; no backend calls or invented project data |
| Page | NotFoundPage | Unknown-route fallback and home link; declarative routing and client navigation |

Projects, experience, resume, and social links await approved owner content; no fake project cards or download buttons are shown. ErrorBoundary, portfolio-detail components, and chat components are deferred to the increments that need them.

### Design tokens and variants

`styles/tokens.css` defines semantic Tailwind `@theme` tokens for off-white canvas, white surfaces, near-black text, indigo accents, muted text, borders, font families, type sizes, spacing, radii, and content width. Responsive display type and section/gutter spacing use `clamp`. Shared spacing is based on 0.25rem. `styles/global.css` owns base accessibility rules and token-backed Button/Badge variants.

Button variants are `primary | quiet`; Badge variants are `accent | neutral`. TypeScript constrains variant selection, and static CSS classes resolve variants to tokens. Tailwind utilities reference semantic tokens (`bg-canvas`, `text-accent`, `px-gutter`), avoiding repeated literal colors. Keep complete utility names in source so Tailwind can discover them. The installed Tailwind Vite plugin processes these styles; no dependency changes are needed.

### Future chat composition

In the chat increment, start with MessageBubble as a text-presentation atom, SourceCard, MessageList, and ChatInput as molecules, and ChatWidget as an organism. MessageList composes MessageBubble; ChatWidget composes the list, sources, and input. Revisit classification only when actual composition requires it, preserving the dependency direction. A page-level chat controller calls `useChat` and passes state/callbacks to ChatWidget; the organism never imports the API service or application hook. Do not introduce a controller/provider in Sprint 1.

The future hook uses a reducer for `idle`, `sending`, `success`, `rateLimited`, and `error`. Keep transcript in memory and only a session UUID in sessionStorage. Abort fetch appropriately, ignore stale responses, preserve failed input for explicit retry, respect Retry-After, and never automatically retry POST. Render plain text or sanitized Markdown, announce status, manage focus, and isolate async failures from the portfolio. API behavior remains as specified in the contract.

See [Sprint 1 notes](sprint-1.md) for implementation walkthrough and local verification.

## Test strategy

Unit tests use fake clocks, repository ports, and model clients. Contract tests verify API schemas and event mapping. Concurrency integration tests against an isolated DynamoDB-compatible environment and later an approved AWS test table verify exactly 5 admissions for a visitor/minute, 20 per day across minutes, and 200 globally across visitors, with no partial increments, boundary rollover, and retry behavior. AWS transaction behavior needs cloud verification before production.

Grounding tests include unknown IDs, malformed model output, prompt injection, tool-budget exhaustion, and content revision mismatch. End-to-end tests cover normal chat, mobile keyboard navigation, API outage, 429, and frontend independence. Cloud tests and test infrastructure require explicit resource approval.
