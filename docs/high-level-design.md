# High-level design

Status: proposed Phase 1 design. No resources are provisioned.

## System boundaries

The public portfolio is a static React application. AI is an optional API capability. One deployable Python backend contains modules with explicit interfaces; Lambda and AWS SDK details stay at its edges.

```mermaid
flowchart LR
    User[Browser] --> Hosting[Amplify Hosting: React]
    Hosting --> API[API Gateway HTTP API]
    API --> Backend[Python Lambda modular monolith]
    Backend --> Quotas[DynamoDB quota counters]
    Backend --> Model[Amazon Bedrock]
    Backend --> Knowledge[S3 approved knowledge]
    Backend --> Logs[CloudWatch logs and metrics]
    Content[Repository content: approved source] --> Publish[Validate and publish revision]
    Publish --> Hosting
    Publish --> Knowledge
    CDK[CDK infrastructure definition] -. deploy after approval .-> API
    CDK -.-> Backend
    CDK -.-> Quotas
    CDK -.-> Knowledge
    Budgets[AWS Budgets] -. cost alerts .-> Owner[Owner notification destination]
```

Frontend receives only the public API URL and public content. It never receives AWS credentials. S3 knowledge access belongs to the backend role; public resume assets may be copied into the frontend publication. Amplify must rewrite client-side routes to the SPA entry point without swallowing asset failures.

## Request lifecycle

```mermaid
sequenceDiagram
    participant Browser
    participant API as API Gateway
    participant Handler as ChatHandler
    participant Quota as DynamoDB quotas
    participant Agent as AgentService
    participant Tools as Read-only tools / S3
    participant Model as Bedrock
    Browser->>API: POST /api/v1/chat
    API->>Handler: Event with trusted request context
    Handler->>Handler: Request ID, validation, visitor identity
    Handler->>Quota: Atomic transaction for three windows
    alt Any quota exhausted
        Quota-->>Handler: Conditional rejection
        Handler-->>Browser: 429 with Retry-After
    else Quota admitted
        Quota-->>Handler: Counters committed
        Handler->>Agent: Bounded request and deadline
        Agent->>Tools: Allowlisted queries
        Tools-->>Agent: Approved content and citation IDs
        Agent->>Model: Grounded prompt with bounded context
        Model-->>Agent: Candidate answer and references
        Agent->>Agent: Validate output and resolve references
        Agent-->>Handler: Validated response
        Handler-->>Browser: 200 with request ID
    end
```

Validation and dependency failures map to the errors in the API contract. Once admitted, a failed inference still consumes the reservation. Requests never fall back to an unmetered inference path when quota storage is unavailable.

## Content and frontend

`content/` will contain approved structured profile, experience, skills, project case studies, architecture descriptions, resume metadata, and a revision manifest. Schema validation and link checks precede publication. Derived assets share that revision; publish matching frontend and S3 content as a release and retain the previous revision for rollback. A deployment mismatch must not produce fabricated citations: unresolved references are rejected.

Frontend routes are proposed as `/`, `/experience`, `/projects`, and `/projects/:slug`. Reusable components include RootLayout, Navbar, HeroSection, ProjectCard, ProjectGrid, ExperienceTimeline, ArchitectureDiagram, ErrorBoundary, and the chat components described in the low-level design. Static content loads without an API call. Chat errors stay within the chat widget.

## Security, operations, and cost

- Explicit CORS origin allowlist; CORS controls browser access and is not authentication or abuse prevention.
- Trusted source IP from API Gateway request context, HMAC-derived identifiers, no reliance on client `sessionId` or arbitrary forwarded headers.
- Least-privilege runtime access: selected Bedrock inference resources, quota-table transactions, approved S3 prefix reads, and operational logs. Deployment role is separate.
- Prompt and history are untrusted. Tools accept validated identifiers and cannot fetch arbitrary URLs, S3 paths, or execute commands.
- Structured logs include server request ID, outcome, latency, dependency category, and content revision; exclude prompts and raw IPs. Avoid visitor IDs as high-cardinality metric dimensions.
- Monitor errors, latency, throttles, dependency failures, quota exhaustion, and model token usage. Agree retention and notification destinations before provisioning.
- Request quotas alone do not guarantee a dollar cap. Bound input/output tokens and inference attempts, select model explicitly, and provide an AI-disable configuration. Budgets alerts supplement application controls.
- Frontend and S3 releases can roll back to an approved revision; IaC changes require review. No production recovery guarantees until deployment and recovery exercises pass.

## Initial architecture decision records

These records are proposals pending user review.

| ADR | Decision | Reason and trade-off |
| --- | --- | --- |
| 001 | One modular backend deployed to Lambda | Simple deployment and low idle cost; cold starts and execution deadlines must be measured |
| 002 | Domain services depend on ports, AWS adapters implement them | Allows later FastAPI/ECS migration; adds small interface and mapping overhead |
| 003 | DynamoDB transaction for all quota counters | Prevents partial reservations; global daily item is a shared contention point, acceptable to evaluate at the intended volume |
| 004 | Versioned repository content drives frontend and S3 | Auditable grounding and consistent citations; requires release coordination |
| 005 | Stateless bounded chat, no streaming in V1 | Smaller operational and API surface; full response waits for inference and history is resent |
| 006 | Small local HTTP adapter rather than adding a web framework | Keeps native Lambda focus and dependencies intact; emulator fidelity requires separate AWS event tests |
| 007 | Proposed Python CDK code uses root uv environment | One Python toolchain; CDK library and CLI setup still need approval in the infrastructure phase |
| 008 | Frontend uses Atomic Design with typed props, semantic tokens, and enforced downward imports | User-authorized Sprint 1 decision. Presentation stays independent of API/business logic; hooks and services own future orchestration and transport. Keep only useful components and leave unused support directories empty |

Open approvals and remaining inputs are tracked in [requirements](requirements.md); phased work is tracked in the [roadmap](implementation-roadmap.md).
