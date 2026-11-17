# Requirements

Status: Phase 1 proposal, awaiting review. The root README records the inspected repository state. Requirements below describe intended behavior, not existing features.

## Purpose and scope

Build a public engineering portfolio that demonstrates software engineering skills and supports learning React, system design, AWS, deployment, and production operations. The owner already has backend and agentic AI experience. An optional assistant answers questions about approved experience, skills, projects, and architecture decisions.

## Functional requirements

| ID | Requirement | Acceptance evidence |
| --- | --- | --- |
| F1 | Professional homepage, experience timeline, projects listing, individual project case studies, and architecture diagrams | Routes render approved content, with useful empty states where content is missing |
| F2 | Resume download, GitHub and LinkedIn links | Owner-approved destinations and public resume work; absent content never produces fabricated links |
| F3 | Responsive design | Keyboard and mobile testing; off-white background, near-black type, indigo accents, readable spacing, reduced-motion support |
| F4 | Floating chat with answers, citations, and suggested projects | Successful responses conform to the API contract; citation and project IDs resolve to approved content |
| F5 | Grounded, read-only assistant | Unsupported questions receive an honest limitation; no invented accomplishments or arbitrary external retrieval |
| F6 | Portfolio independent of chat | Pages and navigation still work during API timeout, quota denial, or backend outage |
| F7 | Versioned health and chat API | Contract tests cover success, validation, errors, and CORS |

## Engineering requirements

- Modular monolithic Python backend with native Lambda entry points and separable business logic.
- One root `uv` environment; npm frontend; no scaffolding replacement.
- React, TypeScript, Vite, Tailwind, React Router; native React state initially.
- AWS target: Amplify Hosting, API Gateway, Lambda, Bedrock, DynamoDB, S3, CloudWatch, IAM, Budgets, and CDK.
- Distributed fixed-window quotas: 5 admitted chat requests per visitor per UTC minute, 20 per visitor per UTC day, and 200 globally per UTC day. Health checks do not consume quota.
- Admission must be atomic across all three counters; client session rotation must not reset visitor quotas. Denial returns HTTP 429.
- Input/output validation, structured errors, server-generated request IDs, timeouts, bounded retries, and bounded tools and token usage.
- Least-privilege infrastructure, approved public content only, privacy-aware logs, monitoring, and explicit approval before billable provisioning.
- Unit, integration, concurrency, and end-to-end verification introduced alongside the applicable components.

## Proposed defaults requiring review

| Gap or inconsistency | Proposed resolution |
| --- | --- |
| Native Lambda has no localhost HTTP server | Small standard-library HTTP adapter on port 8000 reuses transport-neutral handler logic; AWS event fixture tests separately verify the Lambda adapter |
| Visitor identity is unspecified | HMAC of API Gateway's trusted source IP with a server-held secret; shared networks share quota, rotating addresses can evade per-visitor limits |
| Fixed windows and quota charging are unspecified | UTC boundaries; charge once on admission before inference, including downstream failures; no automatic refund or browser retry |
| Request quotas are not a monetary ceiling | Bound tokens, model calls, and tools per request; require chosen model/region and a cost estimate before enabling inference. AWS Budgets alerts are advisory, not a hard stop |
| Approved content and publishing are unspecified | Versioned manifest in `content/`; validate and publish the same revision to frontend and S3; never author independent production copies |
| Bedrock model, region, and access unresolved | Select supported model and region, permissions, availability, and token pricing during the AI phase |
| Personal portfolio information is missing | Ask owner for approved biography, projects, experience, skills, links, and resume before populated UI |
| CI/CD, AWS accounts, origin, retention, and budget values unresolved | Decide before deployment; no cloud provisioning implied by documentation approval |
| Tailwind integration was pending at inspection | Resolved in Sprint 1 using the installed Vite integration, semantic design tokens, and preserved dependency declarations |

## Limits and exclusions

V1 has no authentication, durable chat history, write-enabled tools, general web search, vector database, streaming chat, or ingestion of private repositories. History supplied by the browser is untrusted context. Fixed windows permit boundary bursts; quotas and IP identity reduce abuse without guaranteeing one allowance per human. Global admission limit remains the final request-count control.

No numerical latency or availability promise is established yet. Establish measured targets after model selection and representative tests. Set deployment budget, log retention, content size limits, and alarm thresholds before launch.
