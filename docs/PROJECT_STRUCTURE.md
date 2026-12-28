PROJECT_STRUCTURE.md
Project: NeuralRetail
Product: Universal Business Analytics SaaS
Document Version: 1.0
Status: Draft — Awaiting Approval
Architecture: Modular Monolith + Independent Background Workers
Repository Strategy: New Independent Repository

1. Purpose
This document defines the official folder and file structure for the new NeuralRetail project.
It establishes:
Frontend architecture and folder organization.
Backend architecture and module boundaries.
Database migration organization.
Background worker structure.
Analytics and machine learning organization.
Testing structure.
Infrastructure and deployment files.
Naming conventions.
Code organization rules.
The objective is to create a maintainable structure that supports the MVP and future SaaS expansion.
2. Repository Overview
NeuralRetail will use a monorepo structure.
The frontend and backend will exist in one new repository but will remain independently deployable.
<CodeBlock language="text" editable> neuralretail/ │ ├── frontend/ │ ├── backend/ │ ├── infrastructure/ │ ├── docs/ │ ├── scripts/ │ ├── .github/ │ ├── .gitignore ├── .editorconfig ├── docker-compose.yml ├── README.md └── LICENSE </CodeBlock>
Repository Rules
Frontend code must remain inside frontend/.
Backend code must remain inside backend/.
Infrastructure configurations must remain inside infrastructure/.
Project documentation must remain inside docs/.
Reusable operational scripts must remain inside scripts/.
CI/CD workflows must remain inside .github/workflows/.
Frontend and backend must maintain separate dependency management.
Secrets and environment files must never be committed.
3. Frontend Structure
Technology: Next.js + React + TypeScript + Tailwind CSS + shadcn/ui.
The frontend will follow a feature-oriented architecture.
3.1 Complete Frontend Structure
<CodeBlock language="text" editable> frontend/ │ ├── public/ │ ├── images/ │ ├── icons/ │ └── logos/ │ ├── src/ │ │ │ ├── app/ │ │ ├── (marketing)/ │ │ │ ├── page.tsx │ │ │ ├── pricing/ │ │ │ └── about/ │ │ │ │ │ ├── (auth)/ │ │ │ ├── login/ │ │ │ ├── register/ │ │ │ ├── forgot-password/ │ │ │ └── reset-password/ │ │ │ │ │ ├── (dashboard)/ │ │ │ ├── layout.tsx │ │ │ ├── dashboard/ │ │ │ ├── datasets/ │ │ │ ├── analytics/ │ │ │ ├── customers/ │ │ │ ├── products/ │ │ │ ├── forecasting/ │ │ │ ├── insights/ │ │ │ ├── reports/ │ │ │ └── settings/ │ │ │ │ │ ├── api/ │ │ ├── layout.tsx │ │ ├── globals.css │ │ └── not-found.tsx │ │ │ ├── components/ │ │ ├── ui/ │ │ ├── layout/ │ │ ├── charts/ │ │ ├── tables/ │ │ ├── forms/ │ │ ├── feedback/ │ │ └── shared/ │ │ │ ├── features/ │ │ ├── auth/ │ │ ├── workspaces/ │ │ ├── datasets/ │ │ ├── uploads/ │ │ ├── data-quality/ │ │ ├── analytics/ │ │ ├── dashboards/ │ │ ├── customers/ │ │ ├── products/ │ │ ├── forecasting/ │ │ ├── insights/ │ │ └── reports/ │ │ │ ├── hooks/ │ │ │ ├── lib/ │ │ ├── supabase/ │ │ ├── api/ │ │ ├── auth/ │ │ ├── query/ │ │ ├── utils/ │ │ └── validations/ │ │ │ ├── services/ │ │ ├── api-client.ts │ │ └── upload-client.ts │ │ │ ├── providers/ │ │ │ ├── types/ │ │ │ ├── config/ │ │ │ └── middleware.ts │ ├── tests/ │ ├── unit/ │ ├── integration/ │ └── e2e/ │ ├── components.json ├── next.config.ts ├── package.json ├── package-lock.json ├── tsconfig.json ├── eslint.config.mjs └── .env.example </CodeBlock>
3.2 Frontend Folder Responsibilities
Folder
Responsibility
app/
Next.js routes, layouts and pages
components/ui/
Reusable UI primitives
components/layout/
Sidebar, header and navigation
components/charts/
Reusable chart components
components/tables/
Reusable data tables
components/forms/
Shared form components
features/
Feature-specific UI, logic and types
hooks/
Shared React hooks
lib/
Core utilities and integrations
services/
API and upload communication
providers/
Application-level context providers
types/
Shared TypeScript types
config/
Frontend configuration
tests/
Frontend automated tests

3.3 Feature Module Pattern
Every major feature should organize its own code.
Example:
<CodeBlock language="text" editable> features/ └── datasets/ ├── components/ │ ├── dataset-list.tsx │ ├── dataset-card.tsx │ └── dataset-preview.tsx │ ├── hooks/ │ ├── use-datasets.ts │ └── use-dataset-preview.ts │ ├── services/ │ └── dataset-service.ts │ ├── schemas/ │ └── dataset-schema.ts │ ├── types/ │ └── dataset.types.ts │ └── index.ts </CodeBlock>
Rule: Feature-specific code belongs inside its feature folder. Truly reusable components belong inside the shared components/ directory.
4. Backend Structure
Technology: Python + FastAPI + Pydantic + SQLAlchemy + Alembic.
The backend will follow a modular monolith architecture.
Each business module will have its own responsibilities and clear boundaries.
4.1 Complete Backend Structure
<CodeBlock language="text" editable> backend/ │ ├── app/ │ │ │ ├── main.py │ │ │ ├── core/ │ │ ├── config.py │ │ ├── security.py │ │ ├── database.py │ │ ├── logging.py │ │ ├── exceptions.py │ │ └── dependencies.py │ │ │ ├── api/ │ │ ├── router.py │ │ └── v1/ │ │ ├── router.py │ │ └── endpoints/ │ │ │ ├── modules/ │ │ ├── users/ │ │ ├── workspaces/ │ │ ├── members/ │ │ ├── datasets/ │ │ ├── uploads/ │ │ ├── processing/ │ │ ├── data_quality/ │ │ ├── analytics/ │ │ ├── dashboards/ │ │ ├── customers/ │ │ ├── products/ │ │ ├── forecasting/ │ │ ├── anomalies/ │ │ ├── ai_insights/ │ │ ├── reports/ │ │ └── administration/ │ │ │ ├── integrations/ │ │ ├── supabase/ │ │ ├── storage/ │ │ ├── llm/ │ │ └── queue/ │ │ │ ├── processing/ │ │ ├── extractors/ │ │ ├── profiling/ │ │ ├── schema_detection/ │ │ ├── cleaning/ │ │ ├── normalization/ │ │ └── parquet/ │ │ │ ├── intelligence/ │ │ ├── analytics_engine/ │ │ ├── customer_intelligence/ │ │ ├── product_intelligence/ │ │ ├── forecasting/ │ │ ├── anomaly_detection/ │ │ └── explainability/ │ │ │ ├── reporting/ │ │ ├── generators/ │ │ ├── templates/ │ │ └── exporters/ │ │ │ └── shared/ │ ├── constants/ │ ├── enums/ │ ├── utils/ │ └── types/ │ ├── workers/ │ ├── main.py │ ├── registry.py │ ├── handlers/ │ │ ├── processing_handler.py │ │ ├── analytics_handler.py │ │ ├── forecasting_handler.py │ │ └── report_handler.py │ └── scheduler/ │ ├── migrations/ │ ├── env.py │ └── versions/ │ ├── tests/ │ ├── unit/ │ ├── integration/ │ ├── api/ │ ├── security/ │ ├── analytics/ │ ├── processing/ │ └── fixtures/ │ ├── scripts/ │ ├── requirements/ │ ├── base.txt │ ├── dev.txt │ └── production.txt │ ├── Dockerfile ├── pyproject.toml ├── alembic.ini └── .env.example </CodeBlock>
4.2 Backend Module Pattern
Each business module will follow a consistent structure.
Example:
<CodeBlock language="text" editable> modules/ └── datasets/ ├── __init__.py ├── router.py ├── schemas.py ├── models.py ├── service.py ├── repository.py ├── dependencies.py └── exceptions.py </CodeBlock>
Responsibilities:
File
Responsibility
router.py
HTTP endpoints
schemas.py
Pydantic request/response schemas
models.py
SQLAlchemy models where module-owned
service.py
Business logic
repository.py
Database access
dependencies.py
Module-specific dependencies
exceptions.py
Module-specific errors

Not every module must contain every file. Small modules may use a simpler structure.
4.3 Backend Layer Responsibilities
Core
Application configuration, authentication helpers, database connections, logging, exceptions and shared dependencies.
API
Versioned REST API routes and endpoint registration.
Modules
Business-domain functionality such as datasets, workspaces, customers and reports.
Processing
File extraction, schema detection, data profiling, cleaning and normalization.
Intelligence
Analytics calculations, customer intelligence, forecasting and anomaly detection.
Integrations
External infrastructure adapters such as Supabase, storage, LLM providers and queues.
Reporting
PDF, Excel and CSV generation.
Workers
Independent background job execution.
5. Data Processing Structure
The data processing pipeline is central to NeuralRetail.
It will use independent components rather than placing all processing logic inside API endpoints.
<CodeBlock language="text" editable> processing/ │ ├── extractors/ │ ├── base.py │ ├── csv_extractor.py │ ├── excel_extractor.py │ └── docx_extractor.py │ ├── profiling/ │ ├── profiler.py │ ├── statistics.py │ └── missing_values.py │ ├── schema_detection/ │ ├── detector.py │ ├── type_detector.py │ └── semantic_detector.py │ ├── cleaning/ │ ├── validator.py │ ├── duplicate_handler.py │ ├── missing_value_handler.py │ └── transformation.py │ ├── normalization/ │ ├── normalizer.py │ └── date_normalizer.py │ └── parquet/ ├── writer.py └── reader.py </CodeBlock>
Processing Rules
Original files remain preserved.
Processing must be version-aware.
Cleaning transformations must be traceable.
Invalid files must fail safely.
Large datasets must use controlled memory consumption.
Processing must be reusable by background workers.
The API must not perform long-running data transformations synchronously.
6. Analytics Engine Structure
The analytics engine must be metadata-driven.
Its structure:
<CodeBlock language="text" editable> intelligence/ └── analytics_engine/ │ ├── registry/ │ ├── registry.py │ ├── definitions.py │ └── capability_detector.py │ ├── metrics/ │ ├── sales.py │ ├── revenue.py │ ├── orders.py │ ├── products.py │ ├── customers.py │ ├── geography.py │ └── inventory.py │ ├── calculators/ │ ├── aggregation.py │ ├── comparison.py │ └── time_series.py │ ├── execution/ │ ├── engine.py │ └── executor.py │ ├── validation/ │ └── metric_validator.py │ └── schemas/ └── result_schema.py </CodeBlock>
Analytics Rules
Every metric must define its required fields.
Every calculation must have a documented formula.
Unsupported metrics must not be generated.
Every result must reference its source dataset version.
Analytics execution must be reproducible.
Results must include appropriate evidence and metadata.
7. AI and Machine Learning Structure
AI and ML functionality must remain separated from deterministic analytics calculations.
<CodeBlock language="text" editable> intelligence/ │ ├── customer_intelligence/ │ ├── rfm.py │ ├── segmentation.py │ └── customer_metrics.py │ ├── forecasting/ │ ├── data_validation.py │ ├── feature_engineering.py │ ├── model_selection.py │ ├── training.py │ ├── evaluation.py │ └── prediction.py │ ├── anomaly_detection/ │ ├── detector.py │ └── evaluation.py │ └── explainability/ └── shap_explainer.py
modules/
└── ai_insights/
├── router.py
├── schemas.py
├── service.py
├── evidence_validator.py
└── prompt_builder.py
integrations/
└── llm/
├── base.py
├── provider_factory.py
└── providers/
</CodeBlock>
Separation Rules
Deterministic metrics must be calculated independently of LLMs.
AI must interpret verified analytics outputs.
ML models must validate data sufficiency before execution.
Predictions must be stored with model and evaluation metadata.
Provider-specific LLM logic must remain inside integrations.
8. Database Structure
Database schema changes will be managed through Alembic.
<CodeBlock language="text" editable> backend/ ├── migrations/ │ ├── env.py │ ├── script.py.mako │ └── versions/ │ ├── 001_initial_schema.py │ ├── 002_workspace_security.py │ └── ... │ └── app/ └── core/ └── database.py </CodeBlock>
Database Rules
Use UUID primary keys.
Follow the approved database design.
Maintain foreign key relationships.
Apply RLS to workspace-owned data.
Keep migrations version-controlled.
Never modify production schema outside the approved migration process.
Keep development and production database credentials separate.
The migration filenames above are illustrative examples, not existing migration files.
9. Background Worker Structure
Workers will execute long-running operations independently of the API.
<CodeBlock language="text" editable> workers/ │ ├── main.py ├── registry.py │ ├── handlers/ │ ├── processing_handler.py │ ├── analytics_handler.py │ ├── forecasting_handler.py │ └── report_handler.py │ ├── services/ │ ├── job_service.py │ └── retry_service.py │ ├── monitoring/ │ └── worker_health.py │ └── scheduler/ </CodeBlock>
Worker Responsibilities
Process queued jobs.
Update job progress.
Validate workspace and resource access.
Handle retries.
Prevent duplicate execution.
Record failures.
Support graceful shutdown.
10. Infrastructure Structure
<CodeBlock language="text" editable> infrastructure/ │ ├── docker/ │ ├── frontend.Dockerfile │ ├── backend.Dockerfile │ └── worker.Dockerfile │ ├── deployment/ │ ├── frontend/ │ ├── backend/ │ └── worker/ │ ├── supabase/ │ ├── config.toml │ ├── migrations/ │ └── seed.sql │ └── monitoring/ </CodeBlock>
Infrastructure configuration will be committed only when it contains no secrets or sensitive deployment values.
11. Documentation Structure
All approved and future technical documents will live inside docs/.
<CodeBlock language="text" editable> docs/ │ ├── PRD.md ├── TRD.md ├── ARCHITECTURE.md ├── DATABASE_DESIGN.md ├── API_SPECIFICATION.md ├── SECURITY_AND_ACCESS_CONTROL.md ├── TESTING_AND_QUALITY_ASSURANCE.md ├── DEPLOYMENT_AND_DEVOPS.md ├── IMPLEMENTATION_ROADMAP.md ├── PROJECT_STRUCTURE.md ├── UI_UX_DESIGN_SYSTEM.md ├── DATA_PROCESSING_SPECIFICATION.md └── ANALYTICS_ENGINE_SPECIFICATION.md </CodeBlock>
Additional implementation documents may be introduced when they provide clear value.
12. Testing Structure
Frontend and backend tests will remain close to their respective applications.
Frontend
Unit tests.
Component tests.
Feature integration tests.
End-to-end tests.
Backend
Unit tests.
API tests.
Database integration tests.
Security tests.
Processing tests.
Analytics accuracy tests.
Worker lifecycle tests.
Test Data
Reusable synthetic test datasets and fixtures must be maintained in test directories.
Production customer data must never be copied into ordinary development test fixtures.
13. Naming Conventions
13.1 Frontend
Element
Convention
Example
Components
PascalCase
DatasetTable.tsx
Hooks
camelCase with use
useDatasets.ts
Utilities
camelCase
formatCurrency.ts
Types
PascalCase
Dataset.types.ts
Constants
UPPER_SNAKE_CASE
API_BASE_URL
Feature folders
kebab-case
data-quality/

13.2 Backend
Element
Convention
Example
Files
snake_case
dataset_service.py
Classes
PascalCase
DatasetService
Functions
snake_case
create_dataset()
Constants
UPPER_SNAKE_CASE
MAX_UPLOAD_SIZE
Modules
snake_case
data_quality/
Tests
test_ prefix
test_dataset_service.py

13.3 Database
Table names: snake_case, plural.
Column names: snake_case.
Primary keys: id.
Foreign keys: <entity>_id.
Timestamps: created_at, updated_at.
Boolean fields: is_ or has_ prefix where appropriate.
14. Architecture Rules
The following rules are mandatory:
Frontend must communicate with backend through defined API contracts.
Frontend must not directly access privileged database operations.
Backend business logic must not be written inside route handlers.
Database access must be controlled through appropriate repositories or data-access services.
Feature-specific logic must remain inside its domain module.
Shared utilities must not become a dumping ground for unrelated code.
API and worker processes must be independently deployable.
Long-running processing must use background jobs.
Analytics calculations must remain deterministic and testable.
AI integrations must use provider abstractions.
Every workspace-owned operation must enforce workspace authorization.
Every major module must have appropriate tests.
15. Implementation Order
The repository structure will be created incrementally.
Step
Task
1
Create repository root
2
Initialize frontend
3
Initialize backend
4
Configure core backend architecture
5
Configure Docker and local development
6
Configure Supabase integration
7
Configure migrations
8
Create initial test structure
9
Configure CI workflows
10
Verify local development environment

Do not create hundreds of empty files and folders in advance. Add module files when their implementation begins.
16. Definition of Done
The project structure will be considered implemented when:
New repository exists independently.
Frontend structure is initialized.
Backend structure is initialized.
Core architecture folders are established.
Module boundaries are documented.
Worker structure is established.
Database migration structure is initialized.
Testing directories are configured.
Docker development configuration is working.
CI configuration is working.
README and environment examples are available.

17. Final Architecture Decision
NeuralRetail will use:
One independent monorepo + feature-oriented Next.js frontend + modular FastAPI backend + independent Python workers + Supabase infrastructure.
This structure will support the initial MVP while allowing new business modules and analytics capabilities to be added without redesigning the entire project.
Document Status: PROJECT_STRUCTURE.md v1.0 — Draft, awaiting approval.

