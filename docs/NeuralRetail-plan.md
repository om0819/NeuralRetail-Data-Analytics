# NeuralRetail • Phase 0 implementation plan

Start in a new local Git repository at /workspace/neuralretail. Keep the existing project and uploaded originals untouched. The current master instructions approve the 13 specifications despite their older draft labels.

## Decisions before coding

- Use the detailed PROJECT_STRUCTURE.md layout under frontend/src/app. The roadmap abbreviates it to frontend/app. Keep one route tree.
- Require verified Alurane and Srikonita Script files and web embedding licenses before branded release. A development-only system font requires explicit permission.
- Treat the sample dashboard as an optional design preview. Real workspace dashboards belong to Phase 5. If approved, use isolated, labeled example records, trace totals to backend calculations and expose the underlying records. Never present sample figures when a real dataset is missing.
- Keep GitHub publication and Supabase provisioning separate until a target and access are confirmed. No secrets in source control.

## Implementation order

| Location | Purpose | Acceptance check |
| --- | --- | --- |
| README.md, docs/, .gitignore, .editorconfig | Local setup, specification copies and branch workflow | Originals unchanged, secrets and build outputs ignored |
| backend/app, requirements, migrations, tests | FastAPI, Pydantic, SQLAlchemy, Alembic, pytest and HTTPX | Health and readiness responses, request validation, documentation and safe errors |
| frontend/src, components.json, package.json | Strict Next.js and React, Tailwind, shadcn/ui, Lucide, TanStack Query, Recharts, React Hook Form and Zod | Lint, type check, production build, API connectivity, loading and failure states |
| Dockerfiles, docker-compose.yml, .github/workflows | Reproducible local services and continuous integration | Validate Compose and run checks locally. Record hosted CI separately |

## UI review

UI UX Pro Max 2.2.3 recommends comparative analytics and line charts for trends. Apply those recommendations inside v1.3. Keep the midnight surfaces, cobalt primary actions, limited lime emphasis, 4px spacing scale and 12px panel radius. Use labeled series, keyboard controls, equivalent tabular values, visible focus and reduced motion. Check narrow and desktop widths, contrast and overflow.

## Release boundaries

A running API alone cannot establish readiness for tenant data. Phase 1 requires Supabase Auth, membership enforcement and cross-workspace RLS tests. Defer files to Phase 2, profiling and cleaning approval to Phase 3 and dynamic metrics to Phase 4. Keep AI and forecasting behind evidence and data sufficiency checks.
