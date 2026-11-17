# Engineering portfolio

A learning-focused engineering portfolio with a planned AI assistant grounded in approved public content. Sprint 1 implements the React foundation using Atomic Design; the backend, AI assistant, and cloud infrastructure remain proposed.

## Current state

Inspected on 2026-11-17 at `C:\portfolio` (the same project is referenced as `/mnt/c/portfolio` under WSL).

- Root Python project: Python 3.11, `uv`, `pyproject.toml`, `uv.lock`, and one `.venv`.
- Installed Python dependencies declared in the project: Boto3, LangGraph, Pydantic, and pydantic-settings; pytest, pytest-cov, and Ruff are declared for development.
- `frontend/`: React and TypeScript Vite application, npm lockfile, ESLint, Tailwind CSS integration, React Router, and Lucide. Sprint 1 adds Atomic Design components, responsive layout/navigation, home and not-found routes, design tokens, and dependency-boundary checks.
- `backend/`, `infrastructure/`, and `docs/` directories already exist. Backend and infrastructure are empty. Root `main.py` is the original placeholder.
- No approved owner profile/projects, API, AI integration, or deployed infrastructure exists yet. The homepage has project-scope copy and honest empty states.

## Proposed architecture

React on Amplify Hosting calls API Gateway and a single modular Python Lambda backend. Backend modules handle validation, atomic DynamoDB quotas, bounded LangGraph orchestration, Bedrock inference, and read-only access to approved knowledge published to S3. CloudWatch provides operational visibility. The portfolio works independently of chat availability.

No microservices, Kubernetes, load balancer, or continuously running production containers are planned for V1. Business logic stays independent of Lambda.

## Documentation

- [Requirements and open decisions](docs/requirements.md)
- [High-level design and decision records](docs/high-level-design.md)
- [Low-level design](docs/low-level-design.md)
- [API contract](docs/api-contract.md)
- [Implementation roadmap and verification](docs/implementation-roadmap.md)
- [Contributor and agent rules](AGENTS.md)
- [Sprint 1 walkthrough and checks](docs/sprint-1.md)

## Local development

Run these commands from the repository root using the existing environments and lockfiles:

```powershell
uv sync --locked
uv run python --version
npm --prefix frontend ci
npm --prefix frontend run dev -- --host localhost --port 5173 --strictPort
```

The frontend is available at `http://localhost:5173`. Dependency synchronization requires package registry access. Do not create a second Python environment inside `backend/` or `infrastructure/`.

Known installation issue: the existing npm lockfile is missing transitive entries reported by `npm ci`. Sprint 1 preserves it. See the [installation note](docs/sprint-1.md) for a local-install workaround and its reproducibility limit.

Existing frontend checks:

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
```

The backend development address is reserved as `http://localhost:8000`. No HTTP server exists yet; the roadmap proposes a small local adapter for native Lambda handlers. `uv run main.py` only runs the existing greeting and does not start an API.

## Workflow

The user authorized the Atomic Design update and Sprint 1 implementation. Each later phase begins with an explanation and plan, followed by user approval, incremental implementation, verification, and documentation. Creating billable AWS resources requires explicit approval. All personal information and accomplishments must come from approved user content.
