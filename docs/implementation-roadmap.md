# Implementation roadmap

Status: Phase 1 documentation is prepared. The user authorized Sprint 1 using Atomic Design; its frontend foundation is implemented. Later phases and AWS provisioning still need explicit approval. See [Sprint 1 notes](sprint-1.md) for scope, concepts, and checks.

For every phase: explain the problem and trade-offs, propose a concrete plan, obtain approval, implement in small increments, explain important code/configuration, supply local commands, verify, and record decisions. Approval of a phase does not authorize billable AWS resources unless explicitly stated.

| Phase | Work | Exit evidence |
| --- | --- | --- |
| 1: Requirements and design | Inspect repository; prepare README, working agreement, requirements, HLD, LLD, API contract and roadmap | User reviews documents, proposed ADRs, defaults, and open decisions |
| 2: React fundamentals and existing scaffold | Explain components, props, JSX, state, effects, routing; integrate installed Tailwind; add layout and route structure incrementally | Existing dependency selections preserved; lint/build pass; explain component flow |
| 3: Portfolio UI | Gather approved owner content; define content schema; implement pages, case studies, diagrams, resume, social links, responsive design; start chat with fixtures | Content/link validation, keyboard/mobile review, no fabricated owner details; static pages work offline from API |
| 4: Amplify frontend deployment | Agree account, region, branch, domain, cost and build settings; configure SPA rewrites and deployment | Explicit provisioning approval; deep links and assets work; documented rollback and API-off behavior |
| 5: Lambda backend and API Gateway | Implement DTOs, handler, settings, request/error mapping, local adapter and health; chat returns explicit unavailable response until dependencies are ready | Local port 8000, API contract/event tests, approved deployment with CORS and least privilege |
| 6: Distributed quotas | Implement DynamoDB repository, fixed windows, identity and atomic reservation | Deterministic unit and concurrent integration tests; no partial charges, correct 429 and boundary behavior; production chat disabled pending AI integration |
| 7: Bedrock and agent | Choose model/region, estimate costs, bound graph and retries, implement read-only tools and S3 publications, citations, real chat UI integration | Grounding/injection/error tests; matching content revisions; explicit approval before paid inference |
| 8: Production operations and CDK automation | Codify earlier resources, monitoring, alarms, budgets, release workflow, security review, recovery and end-to-end tests | Synthesized/reviewed IaC, approved deployment, spend controls, operational runbook and recovery evidence |

## Infrastructure sequencing

Phases 4–7 need deployable configuration before the final automation phase. Proposed approach: introduce minimal version-controlled CDK definitions with each approved deployment, then complete automation and operational hardening in Phase 8. This avoids undocumented manual infrastructure. Use the root Python environment for proposed Python CDK code; adding CDK dependencies or installing the CLI is a later approved change. Cloud-only validation follows explicit resource approval.

## First implementation increment after review

Sprint 1 implements this increment with Atomic Design: RootLayout, a home route and unknown-route fallback, responsive Navbar, HeroSection, SectionHeading, Button, Badge, design tokens, Tailwind integration, and ESLint dependency enforcement. No backend or cloud work is included. The [walkthrough](sprint-1.md) explains the composition and React concepts. Phase 3 populated content still requires owner input first.

## Verification commands

Available now, from the root:

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run dev -- --host localhost --port 5173 --strictPort
```

Future backend commands, after modules and tests exist:

```powershell
uv run pytest backend/tests
uv run ruff check backend
uv run python -m backend.portfolio_api.entrypoints.local_server --host localhost --port 8000
```

The local server command is a proposed interface, not runnable today. Future smoke requests:

```powershell
Invoke-RestMethod http://localhost:8000/api/v1/health
$chatBody = @{ sessionId = [guid]::NewGuid().ToString(); message = 'What projects are documented?'; history = @() } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:8000/api/v1/chat -ContentType 'application/json' -Body $chatBody
```

Test commands for browser automation, content validation, CDK synthesis, and cloud integration will be added with their actual tooling. Do not claim those checks pass before they exist.

## Review inputs

Before Phase 2: approve documentation and proposed frontend increment. Before populated UI: provide approved profile, experience, project narratives, diagrams, resume, and links. Before backend deployment: confirm local adapter, API contract, IP/HMAC identity and privacy policy, quota charging, retention, AWS account/region, origin, secret handling, budget, and notification destination. Before AI activation: confirm model access, pricing estimate, measured deadline budgets, grounding evaluation, and application kill switch.
