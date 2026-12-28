DEPLOYMENT_AND_DEVOPS.md
Project: NeuralRetail
Document Version: 1.0
Status: Draft — Awaiting Approval
Category: Infrastructure, Deployment & DevOps

1. Purpose
This document defines the deployment and DevOps strategy for NeuralRetail, covering the complete journey from local development to production.
It establishes:
Infrastructure and hosting architecture.
Development, staging, and production environments.
Docker-based development and deployment.
CI/CD automation.
Environment and secret management.
Database migrations and release procedures.
Background worker deployment.
Monitoring, logging, and alerting.
Backup, recovery, and rollback strategies.
Infrastructure security and operational responsibilities.
The objective is to establish a deployment process that is reliable, secure, maintainable, and scalable without introducing unnecessary infrastructure complexity during the MVP.
2. Deployment Principles
NeuralRetail will follow these principles:
Environment separation: Development, staging, and production must remain isolated.
Infrastructure as configuration: Deployment settings should be version-controlled where appropriate.
Automated quality gates: Production deployment must follow successful CI checks.
Secure configuration: Secrets must never be committed to source control.
Reproducible builds: Docker and dependency lockfiles should support consistent environments.
Controlled migrations: Database changes must be versioned and reviewed.
Background processing: Long-running data operations must not depend on API request lifetimes.
Observability: Application errors, processing jobs, and infrastructure health must be measurable.
Recoverability: Deployments and data operations must have documented recovery procedures.
Cost awareness: Infrastructure should remain lightweight during MVP development.
3. Deployment Architecture
3.1 Proposed Infrastructure
Component
Technology
Responsibility
Frontend
Next.js + Vercel
Web application
Backend API
FastAPI + Python
REST API and business logic
Background Worker
Python
Data processing, analytics, ML and reports
Database
Supabase PostgreSQL
Persistent application data
Authentication
Supabase Auth
User authentication
File Storage
Supabase Storage
Original and processed datasets
Processing Queue
Queue abstraction
Background job coordination
Monitoring
Application and hosting logs
Operational visibility
CI/CD
GitHub Actions
Automated testing and deployment

3.2 High-Level Deployment Flow
                  GitHub Repository
                         |
                         v
                  GitHub Actions
                         |
                Automated Quality Gates
                         |
              +----------+----------+
              |                     |
              v                     v
         Frontend Build        Backend Build
              |                     |
              v                     v
          Vercel Deploy       API Deployment
                                    |
                                    v
                              Worker Deployment
                                    |
                  +-----------------+----------------+
                  |                 |                |
                  v                 v                v
             Supabase DB      Supabase Storage   Job Queue
3.3 Architectural Decisions
Frontend, API, and worker will be independently deployable.
API and worker will share backend domain logic and dependency definitions.
The API and worker will initially use the same backend codebase with different startup commands.
Supabase will manage PostgreSQL, authentication, and private file storage.
The job queue will use an abstraction so its provider can be changed without redesigning the processing pipeline.
A modular monolith will remain the default architecture until scaling requirements justify separation.
4. Environment Strategy
NeuralRetail will maintain three environments.
4.1 Development
Purpose:
Local development.
Feature implementation.
Unit and integration testing.
Database schema experimentation.
Infrastructure:
Local Next.js frontend.
Local FastAPI backend.
Local Python worker.
Local Supabase development environment where practical.
Local Docker services.
4.2 Staging
Purpose:
Pre-production validation.
End-to-end testing.
Migration verification.
Upload and processing workflow testing.
Release candidate validation.
Requirements:
Separate staging database.
Separate storage configuration.
Separate authentication configuration.
Staging API and worker.
Restricted test accounts and access.
4.3 Production
Purpose:
Serve actual customers.
Store real business datasets.
Run production analytics and background jobs.
Requirements:
Production database and storage.
Production authentication configuration.
Secure secrets.
Monitoring and alerting.
Backups and recovery procedures.
Restricted administrative access.
Environment isolation rule: No development or staging service should accidentally connect to production resources.
5. Hosting Strategy
5.1 Frontend — Vercel
Responsibilities:
Next.js application hosting.
Production builds.
Preview deployments.
Domain and HTTPS configuration.
Frontend environment variables.
Deployment approach:
Connect the frontend repository or monorepo project to Vercel.
Configure the frontend root directory.
Define build and install settings.
Configure environment variables separately for development, preview, and production.
Deploy preview builds for pull requests.
Promote approved changes to production.
5.2 Backend API — Python-Compatible Hosting
Responsibilities:
Run FastAPI.
Expose /api/v1.
Validate authentication.
Execute application operations.
Create and monitor processing jobs.
Hosting requirements:
Python runtime support.
Docker deployment support preferred.
HTTPS.
Environment variable and secret configuration.
Health checks.
Application logs.
Appropriate request and execution limits.
The final provider will be selected after comparing current pricing, free-tier restrictions, persistent process support, resource limits, and production suitability.
5.3 Background Worker — Python-Compatible Hosting
Responsibilities:
File extraction.
Dataset validation.
Data cleaning and normalization.
Analytics computation.
ML training and inference.
AI insight preparation.
Report generation.
Worker requirements:
Long-running process support.
Queue connectivity.
Controlled concurrency.
Retry handling.
Resource monitoring.
Graceful shutdown.
Job idempotency.
The worker must not depend on a browser request remaining open.
5.4 Supabase
Responsibilities:
PostgreSQL database.
Supabase Auth.
Private Storage.
Row-Level Security.
Configuration:
Separate projects for development, staging, and production where practical.
Restrict database access.
Enable required RLS policies.
Keep service-role credentials backend-only.
Configure storage policies for private buckets.
6. Repository and Deployment Structure
The new NeuralRetail repository will be maintained independently from the existing NeuralRetail repository.
Proposed structure:
neuralretail/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── hooks/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── app/
│   ├── migrations/
│   ├── tests/
│   ├── workers/
│   ├── requirements/
│   ├── Dockerfile
│   └── pyproject.toml
│
├── infrastructure/
│   ├── docker/
│   ├── scripts/
│   └── deployment/
│
├── docs/
│   ├── PRD.md
│   ├── TRD.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── API_SPECIFICATION.md
│   ├── SECURITY_AND_ACCESS_CONTROL.md
│   ├── TESTING_AND_QUALITY_ASSURANCE.md
│   └── DEPLOYMENT_AND_DEVOPS.md
│
├── .github/
│   └── workflows/
│
├── .gitignore
├── docker-compose.yml
└── README.md
This is the proposed structure, not an existing implemented repository.
7. Docker Strategy
Docker will provide consistent backend and worker environments.
7.1 Backend Docker Image
The backend Docker image should:
Use a supported Python version.
Install pinned dependencies.
Run as a non-root user.
Expose the configured API port.
Use environment-based configuration.
Include a health-check endpoint.
Avoid including secrets in image layers.
7.2 Worker Docker Image
The worker image should:
Use the backend's shared dependency definitions.
Start the worker process rather than the API server.
Support graceful shutdown.
Handle interrupted jobs safely.
Expose operational health information where supported.
7.3 Docker Compose
Local development services may include:
Frontend.
Backend API.
Background worker.
Local database or Supabase local services.
Local queue service, if selected.
Production services will be deployed according to their hosting provider's supported deployment model.
8. CI/CD Pipeline
GitHub Actions will manage automated quality checks and deployment workflows.
8.1 Pull Request Pipeline
Every pull request should trigger:
Frontend
Dependency installation.
TypeScript checks.
ESLint.
Unit tests.
Production build.
Backend
Dependency installation.
Formatting and lint checks.
Type checking where configured.
Unit tests.
API tests.
Coverage checks.
Database
Migration validation.
Schema consistency checks.
Relevant RLS and database tests.
Security
Dependency vulnerability scanning.
Secret scanning.
Configuration checks.
A pull request should not be merged when required checks fail.
8.2 Staging Deployment
After an approved change is merged into the designated integration branch:
Run the CI pipeline.
Build frontend and backend artifacts.
Deploy to staging.
Apply reviewed database migrations.
Run smoke tests.
Validate API and worker health.
Perform critical workflow checks.
8.3 Production Deployment
Production deployment should follow:
Release approval.
Successful CI pipeline.
Staging validation.
Database migration review.
Production deployment.
Smoke testing.
Monitoring for errors and performance regressions.
Production deployment must not automatically proceed when critical quality gates fail.
8.4 Example GitHub Actions Workflow
Illustrative workflow:
name: NeuralRetail CI

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: frontend/package-lock.json

      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test -- --run
      - run: npm run build

  backend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"

      - run: pip install -r requirements/dev.txt
      - run: pytest
This is a starter example. Final workflow files must match the actual dependency files, scripts, and deployment providers.
9. Environment Variables and Secrets
9.1 Frontend Variables
Examples:
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_API_BASE_URL=
Only values intended for browser exposure may use the NEXT_PUBLIC_ prefix.
9.2 Backend Variables
Examples:
APP_ENV=
APP_SECRET_KEY=

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_JWT_SECRET=

DATABASE_URL=

STORAGE_BUCKET_ORIGINALS=
STORAGE_BUCKET_PROCESSED=
STORAGE_BUCKET_PREVIEWS=
STORAGE_BUCKET_REPORTS=
STORAGE_BUCKET_ML_ARTIFACTS=

QUEUE_URL=

LLM_PROVIDER=
LLM_API_KEY=
Actual authentication verification must follow the selected Supabase JWT verification configuration.
9.3 Secret Management Rules
Never commit .env files.
Maintain .env.example with placeholder values.
Store production secrets in hosting-provider secret managers.
Restrict secret access to authorized services.
Rotate compromised or exposed credentials immediately.
Never expose the Supabase service-role key to frontend code.
Never log tokens, passwords, private keys, or raw sensitive customer data.
Keep separate credentials for each environment.
10. Database Migration Strategy
Alembic will manage backend database schema migrations.
10.1 Migration Workflow
Update SQLAlchemy models.
Generate an Alembic migration.
Review the generated migration manually.
Test it against a development database.
Run migration tests.
Apply it to staging.
Verify application compatibility.
Apply it to production through a controlled release process.
10.2 Migration Rules
Every schema change must be version-controlled.
Production schema changes must not be performed manually without documentation.
Destructive migrations require special review.
Large data migrations should be planned separately from normal schema migrations.
Backward-compatible changes are preferred.
Application code should tolerate the transition between old and new schema versions when necessary.
10.3 Migration Safety
For risky schema changes, use an expand-and-contract approach:
Add the new schema element.
Deploy code compatible with both old and new structures.
Backfill data if necessary.
Switch application usage.
Remove obsolete structures in a later release.
11. Background Worker Operations
The worker is a critical component because NeuralRetail performs resource-intensive operations.
11.1 Job Lifecycle
Queued
  |
  v
Processing
  |
  +------> Completed
  |
  +------> Failed
  |
  +------> Retry Scheduled
  |
  +------> Cancelled
11.2 Worker Reliability
Workers must support:
Idempotent execution.
Retry policies with backoff.
Maximum attempt limits.
Job timeout controls.
Failure recording.
Graceful shutdown.
Duplicate-job protection.
Workspace and dataset authorization checks.
Progress updates.
11.3 Worker Deployment
API and worker deployments should be independent.
A worker release must be compatible with the queue message format and database schema used by the API.
Queue-provider selection and exact concurrency limits will be finalized during implementation.
12. Health Checks and Monitoring
12.1 Health Endpoints
The backend should expose:
Endpoint
Purpose
/health
Basic application health
/ready
Readiness to serve requests
/api/v1/health
Versioned API health, if required

Health checks should not expose secrets, database credentials, or sensitive infrastructure information.
12.2 Monitoring Areas
Application
API error rate.
Request latency.
Failed requests.
Authentication failures.
Database
Connection failures.
Query latency.
Connection pool usage.
Storage consumption.
Background Processing
Queue depth.
Job completion time.
Failed job count.
Retry count.
Worker availability.
Infrastructure
CPU and memory usage.
Disk usage where applicable.
Deployment failures.
Service availability.
12.3 Logging
Use structured logs containing:
Timestamp.
Log level.
Service name.
Environment.
Request ID.
Job ID where applicable.
Workspace ID where safe and necessary.
Error code.
Sanitized error message.
Avoid logging complete uploaded files, access tokens, passwords, or sensitive business records.
12.4 Alerting
Alerts should be configured for:
Repeated API failures.
Production service downtime.
Database connectivity problems.
Worker unavailability.
Persistent queue backlog.
Repeated job failures.
Storage capacity concerns.
Security-related incidents.
Exact thresholds will be established after observing baseline production behavior.
13. Backup and Disaster Recovery
13.1 Database Backups
Use the backup capabilities available under the selected Supabase plan.
Verify backup frequency and retention before production launch.
Maintain a documented database restoration procedure.
Consider additional exports for critical business data where justified.
Restrict backup access.
13.2 File Storage Backups
Original uploaded files must be treated as important source data.
Define a recovery approach for private storage objects.
Verify whether the selected storage service provides suitable backup and recovery guarantees.
Keep database metadata and storage object references consistent.
Test recovery of representative uploaded datasets and reports.
13.3 Recovery Objectives
Initial proposed targets:
Metric
Initial Target
RPO
24 hours or better
RTO
8 hours or better

These are provisional objectives, not guaranteed infrastructure capabilities. Final objectives depend on hosting plans, backup frequency, data volume, and recovery testing.
13.4 Disaster Recovery Procedure
Identify and classify the incident.
Restrict affected services if necessary.
Preserve relevant logs and audit evidence.
Restore database and storage data as applicable.
Verify database and storage consistency.
Restart API and worker services.
Validate authentication and workspace isolation.
Run critical workflow smoke tests.
Restore normal traffic.
Document the incident and corrective actions.
14. Rollback Strategy
14.1 Application Rollback
If a production deployment introduces critical errors:
Stop further deployment activity.
Identify the last stable release.
Roll back the affected service.
Verify API and worker compatibility.
Run health checks and smoke tests.
Monitor the system.
Frontend, API, and worker versions must be tracked so incompatible releases are not accidentally combined.
14.2 Database Rollback
Database rollback must be treated separately from application rollback.
Prefer forward-fix migrations for production data changes.
Use reversible migrations only where safely possible.
Do not assume restoring an older application version reverses a database migration.
Take or verify appropriate backups before risky changes.
Use point-in-time recovery only if supported by the selected database plan.
15. Domain and HTTPS Configuration
Production deployment should include:
A custom domain for the web application.
A dedicated API subdomain, if appropriate.
HTTPS for all public endpoints.
Secure DNS configuration.
Correct CORS allowlists.
Secure cookie settings where cookies are used.
Redirects from HTTP to HTTPS.
Authentication callback URLs for each environment.
The final domain names will be decided before production deployment.
16. Cost and Infrastructure Management
MVP infrastructure should prioritize simplicity and controlled spending.
Potential cost areas:
Frontend hosting.
Python API hosting.
Worker hosting.
Database resources.
File storage.
Queue service.
LLM API usage.
Monitoring and logging.
Cost-control practices
Set usage alerts where available.
Limit worker concurrency.
Restrict maximum upload size.
Avoid unnecessary duplicate processing.
Cache reusable analytics results.
Monitor storage growth.
Use efficient columnar formats for processed datasets.
Apply retention policies to temporary files and artifacts.
Track LLM usage and cost per workspace where feasible.
Important: Provider pricing, free-tier limits, sleeping behavior, background execution restrictions, storage limits, and production terms must be checked before selecting final hosting services.
17. Release Management
17.1 Versioning
Use semantic versioning where applicable:
MAJOR.MINOR.PATCH
Example:
1.0.0
1.1.0
1.1.1
17.2 Release Checklist
Before production release:
CI pipeline passes.
Frontend build succeeds.
Backend tests pass.
Database migrations reviewed.
Staging validation completed.
Security checks pass.
Environment variables verified.
Backup status checked.
API and worker versions compatible.
Smoke tests completed.
Rollback plan available.
17.3 Release Notes
Every release should record:
Version.
Deployment date.
Included features.
Bug fixes.
Database changes.
Infrastructure changes.
Known issues.
Rollback reference.
18. Operational Responsibilities
Area
Responsibility
Frontend
Build, preview, and production deployment
Backend API
Availability, health, logs, and performance
Worker
Job processing, retries, and failure recovery
Database
Migrations, access policies, and backups
Storage
Private access, retention, and recovery
CI/CD
Automated validation and release workflows
Security
Secrets, access control, and vulnerability response
Monitoring
Alerts, incidents, and operational visibility

During MVP development, these responsibilities may be handled by the same development team rather than separate operations roles.
19. Deployment Roadmap
Phase 1 — Local Development
Set up frontend and backend environments.
Configure Docker.
Configure local database development.
Run API and worker locally.
Validate environment variables.
Phase 2 — Initial Cloud Deployment
Create separate Supabase project configuration.
Deploy frontend.
Deploy backend API.
Deploy worker.
Configure private storage.
Verify authentication and workspace isolation.
Phase 3 — CI/CD Automation
Configure GitHub Actions.
Automate frontend and backend checks.
Add migration validation.
Configure preview and staging deployments.
Add production release approval.
Phase 4 — Production Readiness
Configure monitoring.
Configure backups.
Verify recovery procedure.
Configure custom domains and HTTPS.
Perform security checks.
Run load and failure-recovery tests.
Phase 5 — Scaling
Optimize worker concurrency.
Improve queue management.
Add caching where useful.
Optimize database queries.
Introduce additional infrastructure only when measured demand justifies it.
20. Deployment Acceptance Criteria
The deployment architecture will be considered ready for MVP when:
Frontend is deployed and accessible through HTTPS.
FastAPI is deployed and its health checks pass.
Background worker runs independently of the API.
Supabase authentication works across environments.
Database migrations can be applied through a controlled process.
Private storage access is correctly enforced.
Workspace isolation is validated in the deployed environment.
CI checks run automatically.
Staging deployment and smoke tests work.
Production deployment has a documented rollback procedure.
Application and worker errors are observable.
Database and storage recovery procedures are documented and tested.
21. Future DevOps Improvements
Potential improvements after MVP:
Infrastructure as Code.
Automated database migration gates.
Advanced deployment strategies.
Worker autoscaling.
Centralized observability.
Distributed tracing.
Cost dashboards.
Automated disaster-recovery exercises.
More granular service-level objectives.
Dedicated queue infrastructure when workload requires it.
These improvements should be introduced based on actual operational needs, not prematurely.

22. Final Deployment Decision Summary
Decision
Proposed Direction
Frontend hosting
Vercel
Backend hosting
Python-compatible cloud hosting
Worker hosting
Independent Python worker service
Database
Supabase PostgreSQL
Authentication
Supabase Auth
File storage
Supabase Storage
Containerization
Docker
Local orchestration
Docker Compose
CI/CD
GitHub Actions
Database migrations
Alembic
Monitoring
Hosting logs + application monitoring
Deployment architecture
Independently deployable frontend, API and worker
Release strategy
Automated checks + staging validation + controlled production release

Document Status: Draft v1.0 — Awaiting Approval
Next Recommended Document: IMPLEMENTATION_ROADMAP.md
This document defines the proposed deployment and operational strategy. It does not represent an already deployed infrastructure or configured cloud environment.

