NeuralRetail — Database Design Document
File: DATABASE_DESIGN.md
Version: 1.0
Status: Draft — Awaiting Approval
Database: Supabase PostgreSQL
Parent Documents: PRD v1.0, TRD v1.0, System Architecture v1.0

1. Database Overview
1.1 Objective
This document defines the complete logical database design for NeuralRetail.
It specifies:
Database entities and relationships.
Table structures.
Primary and foreign keys.
Constraints and validation.
Indexing strategy.
Multi-tenant data isolation.
Row Level Security policies.
File and dataset metadata.
Analytics and AI result storage.
Data retention and deletion policies.
1.2 Database Strategy
NeuralRetail will use Supabase PostgreSQL as its primary relational database.
The database will store:
User profiles.
Business workspaces.
Workspace memberships.
Dataset metadata.
Dataset versions.
Processing jobs.
Column metadata.
Analytics runs and results.
Dashboard configurations.
AI insights.
ML model execution metadata.
Generated reports.
Audit logs.
Large business datasets will not be stored as ordinary PostgreSQL rows by default.
Instead:
Original uploads will be stored in private Supabase Storage.
Processed datasets will use Parquet files in private storage.
PostgreSQL will store metadata and analytical results.
1.3 Database Design Principles
UUID-based primary keys.
Workspace-level data ownership.
Referential integrity.
Explicit foreign keys.
Database-level validation.
Indexed frequently queried columns.
JSONB for flexible metadata and analytical results.
RLS for tenant isolation.
Versioned datasets.
Auditable processing operations.

2. Database Architecture
2.1 Database Components
Component
Responsibility
Supabase PostgreSQL
Structured application data
Supabase Auth
User identity
Supabase Storage
Original and processed files
PostgreSQL RLS
Access control
JSONB
Flexible configuration and results
UUID
Record identification

2.2 Database Organization
The initial application schema will use the public schema for application tables.
Supabase-managed authentication will use the auth schema.
The application will reference authenticated identities through auth.users.

3. Entity Relationship Diagram
3.1 Complete Logical ERD
erDiagram

    AUTH_USERS ||--|| PROFILES : has
    PROFILES ||--o{ WORKSPACES : owns
    PROFILES ||--o{ WORKSPACE_MEMBERS : joins

    WORKSPACES ||--o{ WORKSPACE_MEMBERS : contains
    WORKSPACES ||--o{ DATASETS : owns
    WORKSPACES ||--o{ DASHBOARDS : owns
    WORKSPACES ||--o{ REPORTS : owns
    WORKSPACES ||--o{ AI_INSIGHTS : contains
    WORKSPACES ||--o{ AUDIT_LOGS : records

    DATASETS ||--o{ DATASET_VERSIONS : has
    DATASET_VERSIONS ||--o{ DATASET_COLUMNS : describes

    DATASETS ||--o{ PROCESSING_JOBS : processes
    DATASET_VERSIONS ||--o{ PROCESSING_JOBS : processes

    DATASETS ||--o{ ANALYTICS_RUNS : analyzes
    DATASET_VERSIONS ||--o{ ANALYTICS_RUNS : uses
    ANALYTICS_RUNS ||--o{ ANALYTICS_RESULTS : produces

    ANALYTICS_RUNS ||--o{ AI_INSIGHTS : informs
    ANALYTICS_RUNS ||--o{ ML_MODELS : evaluates

    DATASETS ||--o{ REPORTS : generates
    ANALYTICS_RUNS ||--o{ REPORTS : uses

    PROFILES ||--o{ AUDIT_LOGS : performs

4. Database Tables
The initial release will contain the following 15 core application tables.
4.1 profiles
Purpose: Store application-level user profile information.
Column
Type
Constraints
id
UUID
PK, FK auth.users.id
full_name
TEXT
Nullable
avatar_url
TEXT
Nullable
created_at
TIMESTAMPTZ
NOT NULL
updated_at
TIMESTAMPTZ
NOT NULL

Rules:
One profile per authenticated user.
Profile creation should be synchronized with Supabase Auth.
Deleting an authentication identity should cascade to its profile.
4.2 workspaces
Purpose: Represent an independent business workspace.
Column
Type
Constraints
id
UUID
PK
name
TEXT
NOT NULL
slug
TEXT
NOT NULL, UNIQUE
description
TEXT
Nullable
business_type
TEXT
NOT NULL
owner_id
UUID
FK profiles.id
created_at
TIMESTAMPTZ
NOT NULL
updated_at
TIMESTAMPTZ
NOT NULL

Initial business types:
retail
wholesale
ecommerce
restaurant
distribution
other
Rules:
A workspace has one designated owner.
A user may own or join multiple workspaces.
Business type can be updated later.
Workspace deletion must follow the defined retention and deletion policy.
4.3 workspace_members
Purpose: Manage workspace membership and permissions.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
user_id
UUID
FK profiles.id
role
TEXT
NOT NULL
invited_by
UUID
FK profiles.id, nullable
joined_at
TIMESTAMPTZ
NOT NULL

Allowed roles:
owner
admin
analyst
viewer
Constraints:
Unique combination of workspace_id and user_id.
Role must match an allowed value.
Workspace ownership and owner membership must remain consistent.
4.4 datasets
Purpose: Store uploaded dataset metadata.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
uploaded_by
UUID
FK profiles.id
dataset_name
TEXT
NOT NULL
original_filename
TEXT
NOT NULL
file_format
TEXT
NOT NULL
file_size
BIGINT
NOT NULL
processing_status
TEXT
NOT NULL
current_version_number
INTEGER
DEFAULT 1
row_count
BIGINT
Nullable
column_count
INTEGER
Nullable
created_at
TIMESTAMPTZ
NOT NULL
updated_at
TIMESTAMPTZ
NOT NULL

Allowed formats:
csv
xlsx
xls
docx
Processing states:
uploaded
queued
processing
completed
failed
Rules:
Every dataset belongs to exactly one workspace.
File metadata must not be treated as file authorization.
Dataset versions must preserve historical processing information.
4.5 dataset_versions
Purpose: Preserve original uploads and processed dataset versions.
Column
Type
Constraints
id
UUID
PK
dataset_id
UUID
FK datasets.id
version_number
INTEGER
NOT NULL
original_storage_path
TEXT
NOT NULL
processed_storage_path
TEXT
Nullable
schema_metadata
JSONB
DEFAULT {}
quality_summary
JSONB
DEFAULT {}
processing_status
TEXT
NOT NULL
created_by
UUID
FK profiles.id
created_at
TIMESTAMPTZ
NOT NULL

Constraints:
Unique dataset_id + version_number.
Version number must be greater than zero.
Original file must be preserved.
Processed output must be separately stored.
4.6 dataset_columns
Purpose: Store detected schema and column-level metadata.
Column
Type
Constraints
id
UUID
PK
dataset_version_id
UUID
FK dataset_versions.id
column_name
TEXT
NOT NULL
ordinal_position
INTEGER
NOT NULL
detected_type
TEXT
NOT NULL
semantic_type
TEXT
Nullable
is_nullable
BOOLEAN
NOT NULL
unique_count
BIGINT
Nullable
missing_count
BIGINT
Nullable
metadata
JSONB
DEFAULT {}
created_at
TIMESTAMPTZ
NOT NULL

Example detected types:
string
integer
decimal
date
datetime
boolean
Example semantic types:
customer_id
product_id
transaction_date
revenue
quantity
location
category
Semantic types are suggestions, not guaranteed interpretations. User confirmation or validation may be required.
Constraint:
Unique dataset_version_id + ordinal_position.
4.7 processing_jobs
Purpose: Track asynchronous processing operations.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
dataset_id
UUID
FK datasets.id
dataset_version_id
UUID
FK dataset_versions.id
job_type
TEXT
NOT NULL
status
TEXT
NOT NULL
current_stage
TEXT
Nullable
progress
INTEGER
DEFAULT 0
attempts
INTEGER
DEFAULT 0
idempotency_key
TEXT
Nullable
error_code
TEXT
Nullable
error_message
TEXT
Nullable
started_at
TIMESTAMPTZ
Nullable
completed_at
TIMESTAMPTZ
Nullable
created_at
TIMESTAMPTZ
NOT NULL

Allowed statuses:
queued
validating
extracting
cleaning
processing
completed
failed
cancelled
Constraints:
Progress between 0 and 100.
Attempts cannot be negative.
Idempotency keys must prevent accidental duplicate job creation within their defined scope.
4.8 analytics_runs
Purpose: Store each analytics execution.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
dataset_id
UUID
FK datasets.id
dataset_version_id
UUID
FK dataset_versions.id
analysis_type
TEXT
NOT NULL
status
TEXT
NOT NULL
configuration
JSONB
DEFAULT {}
created_by
UUID
FK profiles.id
started_at
TIMESTAMPTZ
Nullable
completed_at
TIMESTAMPTZ
Nullable
created_at
TIMESTAMPTZ
NOT NULL

Rules:
Each run must reference a specific dataset version.
Previous analytics runs should remain identifiable.
Recalculation creates a new run rather than overwriting historical results.
4.9 analytics_results
Purpose: Store verified analytics output.
Column
Type
Constraints
id
UUID
PK
analytics_run_id
UUID
FK analytics_runs.id
result_type
TEXT
NOT NULL
result_key
TEXT
Nullable
result_data
JSONB
NOT NULL
evidence
JSONB
DEFAULT {}
created_at
TIMESTAMPTZ
NOT NULL

Possible result types:
kpi
trend
distribution
ranking
comparison
segmentation
forecast
anomaly
All numerical metrics must be calculated by the analytics engine before being stored.
4.10 dashboards
Purpose: Store user-configurable dashboard layouts.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
dataset_id
UUID
Nullable FK datasets.id
name
TEXT
NOT NULL
layout_config
JSONB
DEFAULT {}
filters_config
JSONB
DEFAULT {}
created_by
UUID
FK profiles.id
created_at
TIMESTAMPTZ
NOT NULL
updated_at
TIMESTAMPTZ
NOT NULL

Rules:
Dashboard layout must be separated from calculated analytics.
Dashboard configuration must reference valid analytics capabilities.
Workspace authorization applies to all dashboards.
4.11 ai_insights
Purpose: Store AI-generated business explanations and recommendations.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
dataset_id
UUID
FK datasets.id
analytics_run_id
UUID
Nullable FK analytics_runs.id
insight_type
TEXT
NOT NULL
title
TEXT
NOT NULL
description
TEXT
NOT NULL
evidence
JSONB
DEFAULT {}
confidence
NUMERIC(5,4)
Nullable
status
TEXT
NOT NULL
created_at
TIMESTAMPTZ
NOT NULL

Insight categories:
performance
opportunity
risk
anomaly
recommendation
summary
Rules:
Confidence, when supplied, must be between 0 and 1.
Evidence must reference supporting analytical results.
AI-generated text must be validated before publication.
Unsupported numerical claims must be rejected.
4.12 ml_models
Purpose: Track model execution and prediction metadata.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
dataset_id
UUID
FK datasets.id
analytics_run_id
UUID
Nullable FK analytics_runs.id
model_type
TEXT
NOT NULL
model_version
TEXT
Nullable
feature_schema
JSONB
DEFAULT {}
evaluation_metrics
JSONB
DEFAULT {}
artifact_storage_path
TEXT
Nullable
status
TEXT
NOT NULL
created_at
TIMESTAMPTZ
NOT NULL

Rules:
Store metadata, not large model binaries, in PostgreSQL.
Model artifacts belong in private storage.
Predictions must retain the model and dataset version used to generate them.
4.13 reports
Purpose: Store generated report metadata.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
FK workspaces.id
dataset_id
UUID
Nullable FK datasets.id
analytics_run_id
UUID
Nullable FK analytics_runs.id
report_type
TEXT
NOT NULL
file_format
TEXT
NOT NULL
storage_path
TEXT
Nullable
status
TEXT
NOT NULL
created_by
UUID
FK profiles.id
created_at
TIMESTAMPTZ
NOT NULL
completed_at
TIMESTAMPTZ
Nullable

Allowed formats:
pdf
xlsx
csv
4.14 audit_logs
Purpose: Record important user and system activities.
Column
Type
Constraints
id
UUID
PK
workspace_id
UUID
Nullable FK workspaces.id
actor_user_id
UUID
Nullable FK profiles.id
action
TEXT
NOT NULL
resource_type
TEXT
NOT NULL
resource_id
UUID
Nullable
metadata
JSONB
DEFAULT {}
created_at
TIMESTAMPTZ
NOT NULL

Examples:
workspace.created
dataset.uploaded
dataset.deleted
analytics.completed
report.generated
member.role_changed
Audit records must not contain passwords, access tokens, raw business records or unnecessary sensitive data.

5. Relationships and Referential Integrity
5.1 Primary Keys
All application tables will use UUID primary keys.
Recommended default:
gen_random_uuid()
5.2 Foreign Keys
Foreign keys will enforce relationships between:
Profiles and authentication identities.
Workspaces and owners.
Workspace members and users.
Datasets and workspaces.
Dataset versions and datasets.
Processing jobs and dataset versions.
Analytics runs and dataset versions.
Analytics results and analytics runs.
AI insights and their supporting analytics.
Reports and their source datasets or analytics runs.
5.3 Delete Behavior
Relationship
Delete behavior
Auth user → Profile
CASCADE
Workspace → Memberships
CASCADE
Workspace → Datasets
Controlled deletion workflow
Dataset → Versions
CASCADE after retention checks
Dataset → Processing jobs
CASCADE after retention checks
Analytics run → Results
CASCADE
Workspace → Audit logs
Retention-controlled

Workspace and dataset deletion must use a controlled application workflow to remove associated storage objects as well as database records.
Storage cleanup must not be assumed to happen automatically through foreign-key deletion.

6. Database Constraints
6.1 Required Constraints
Primary keys on all tables.
Foreign keys for all relationships.
NOT NULL on mandatory fields.
Unique workspace slug.
Unique workspace membership.
Unique dataset version number per dataset.
Valid progress range.
Valid confidence range.
Non-negative file size.
Valid processing states.
Valid workspace role values.
Valid file format values.
6.2 Example Constraints
ALTER TABLE public.processing_jobs
ADD CONSTRAINT progress_range_check
CHECK (progress >= 0 AND progress <= 100);

ALTER TABLE public.ai_insights
ADD CONSTRAINT confidence_range_check
CHECK (
    confidence IS NULL
    OR (confidence >= 0 AND confidence <= 1)
);

ALTER TABLE public.datasets
ADD CONSTRAINT file_size_positive_check
CHECK (file_size >= 0);

ALTER TABLE public.workspace_members
ADD CONSTRAINT valid_workspace_role
CHECK (role IN ('owner', 'admin', 'analyst', 'viewer'));
The final migration scripts must create these constraints during table creation rather than relying on manual production changes.

7. Indexing Strategy
Indexes will be added to frequently queried foreign keys, filter fields and lookup fields.
7.1 Recommended Indexes
Table
Index
Purpose
workspaces
owner_id
Owner workspace lookup
workspace_members
user_id, workspace_id
Membership lookup
datasets
workspace_id, created_at
Dataset listing
dataset_versions
dataset_id, version_number
Version lookup
dataset_columns
dataset_version_id
Schema lookup
processing_jobs
workspace_id, status
Job monitoring
processing_jobs
dataset_id, created_at
Dataset history
analytics_runs
dataset_id, created_at
Analytics history
analytics_results
analytics_run_id
Result retrieval
dashboards
workspace_id
Dashboard listing
ai_insights
workspace_id, created_at
Insight retrieval
reports
workspace_id, created_at
Report listing
audit_logs
workspace_id, created_at
Audit history

7.2 Indexing Rules
Index frequently used foreign keys.
Avoid unnecessary duplicate indexes.
Use composite indexes according to real query patterns.
Add GIN indexes to JSONB fields only when required.
Review query plans before optimizing.
Introduce partitioning only when data volume justifies it.

8. Multi-Tenant Security & RLS
8.1 Security Principle
Every workspace-owned record must be accessible only to authorized workspace members.
RLS will be enabled on all workspace-owned tables.
8.2 Workspace Membership Helper
A carefully controlled helper function can be used to check membership.
Illustrative SQL:
CREATE OR REPLACE FUNCTION public.is_workspace_member(
    target_workspace_id UUID
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_members wm
        WHERE wm.workspace_id = target_workspace_id
          AND wm.user_id = (SELECT auth.uid())
    );
$$;
The function owner, execution privileges and RLS behavior must be reviewed carefully. It should not expose membership information beyond the intended authorization check.
8.3 RLS Policy Strategy
Profiles
Users can read and update their own profile.
Workspaces
Users can access workspaces they belong to.
Workspace Members
Members can view authorized membership information. Only owners and admins can manage memberships, subject to the owner-protection rules.
Datasets
Authorized members can view datasets. Upload and deletion permissions depend on role.
Dataset Versions
Access must be inherited from the parent dataset's workspace.
Dataset Columns
Access must be inherited from the associated dataset version and workspace.
Processing Jobs
Only authorized workspace members can view processing status.
Analytics Runs and Results
Access must be restricted to members of the relevant workspace.
Dashboards
Only authorized workspace members can view or modify permitted dashboards.
AI Insights
Insights must remain within their associated workspace.
ML Models
Model metadata and artifacts must be workspace-isolated.
Reports
Reports must be accessible only to authorized workspace members.
Audit Logs
Access must be restricted to authorized administrative roles and platform administrators.
8.4 Important Implementation Rule
RLS policies must cover SELECT, INSERT, UPDATE and DELETE separately.
Frontend route protection alone is not sufficient.
The backend must also enforce role permissions before performing operations.
Background workers using privileged credentials must independently validate job and workspace relationships. Supabase service-role credentials bypass RLS and must never be exposed to users or browsers.

9. Supabase Storage Design
9.1 Storage Buckets
Recommended private buckets:
Bucket
Purpose
dataset-originals
Original uploaded files
dataset-processed
Processed Parquet files
dataset-previews
Generated previews
neuralretail-reports
Exported reports
ml-artifacts
Model artifacts

All buckets must remain private.
9.2 Storage Path Convention
dataset-originals/
    {workspace_id}/
        {dataset_id}/
            version-{number}/original-file

dataset-processed/
    {workspace_id}/
        {dataset_id}/
            version-{number}/data.parquet

dataset-previews/
    {workspace_id}/
        {dataset_id}/
            version-{number}/preview.json

neuralretail-reports/
    {workspace_id}/
        {report_id}/report.pdf

ml-artifacts/
    {workspace_id}/
        {model_id}/model-artifact
9.3 Storage Security
Private buckets only.
Workspace membership validation.
Storage policies.
Server-generated object paths.
Signed URLs for temporary downloads.
File type and size validation.
No permanent public download URLs.
Cleanup after approved deletion workflows.
The first folder segment is not authorization by itself; storage policies must verify membership against the database.

10. Dataset Versioning Strategy
10.1 Why Versioning?
Businesses may upload corrected or updated datasets.
The platform must preserve the original data and previous analytical results.
10.2 Version Workflow
Dataset Created
      |
Version 1 Uploaded
      |
Version 1 Processed
      |
Analytics Generated
      |
New File Uploaded
      |
Version 2 Created
      |
Version 2 Processed
      |
New Analytics Run
10.3 Versioning Rules
Never silently overwrite an original file.
Every new dataset revision receives a version number.
Analytics runs reference a specific version.
Reports reference their source analytics run.
Previous results remain traceable.
Current version is explicitly identified.

11. Analytics Result Storage Strategy
11.1 JSONB Usage
JSONB will store flexible analytical outputs.
Example:
{
  "metric": "total_revenue",
  "value": 125000,
  "currency": "INR",
  "period": "monthly",
  "source": {
    "dataset_version_id": "example-uuid",
    "column": "revenue"
  }
}
This is illustrative data, not a hardcoded dashboard value.
11.2 Storage Rules
Store calculated results rather than repeatedly recalculating every dashboard request.
Keep result schemas versioned at the application level.
Associate results with analytics runs.
Record supporting field references.
Preserve calculation configuration.
Avoid placing full raw datasets inside JSONB.

12. Data Lifecycle Management
12.1 Dataset Lifecycle
UPLOAD
  |
VALIDATE
  |
PROCESS
  |
ANALYZE
  |
STORE RESULTS
  |
ARCHIVE OR DELETE
12.2 Deletion Workflow
When a user requests dataset deletion:
Verify authorization.
Mark dataset for deletion.
Stop or cancel eligible processing jobs.
Remove associated private storage objects.
Remove related database records according to retention rules.
Record the deletion activity where permitted.
Confirm completion.
If storage deletion fails, the system must retain enough metadata to retry cleanup rather than silently leaving orphaned files.
12.3 Retention
Retention periods will be configurable.
The final policy will consider:
User deletion requests.
Workspace deletion.
Failed processing files.
Temporary previews.
Reports.
Audit records.
Applicable legal requirements.

13. Database Migration Strategy
13.1 Migration Tool
Alembic will manage schema migrations.
13.2 Migration Standards
Every schema change must have a migration.
Migrations must be version-controlled.
Production migrations must be reviewed.
Destructive migrations require backups and explicit approval.
Rollback procedures must be documented.
RLS policies must be version-controlled.
Seed data must never include real user business data.
13.3 Development and Production
Separate Supabase projects will be maintained for development and production.
Database credentials and secrets must be stored in environment variables.

14. Performance Strategy
Index workspace and foreign-key lookups.
Paginate large record lists.
Avoid storing entire business datasets in PostgreSQL.
Use DuckDB for analytical processing.
Use Parquet for processed datasets.
Cache suitable dashboard results.
Monitor slow SQL queries.
Avoid oversized JSONB documents.
Use asynchronous processing for expensive operations.

15. Database Testing Strategy
15.1 Schema Tests
Table creation.
Foreign-key integrity.
Unique constraints.
NOT NULL constraints.
Check constraints.
Migration consistency.
15.2 Security Tests
User A cannot access User B's private workspace.
Viewer cannot delete datasets.
Analyst cannot manage workspace membership.
Non-member cannot retrieve private reports.
Unauthorized users cannot access storage objects.
Service-role credentials never reach the frontend.
15.3 Functional Tests
User registration creates a profile.
Workspace creation works.
Workspace membership works.
Dataset metadata is stored.
Dataset versions are preserved.
Processing jobs update correctly.
Analytics results reference the correct run.
Reports remain linked to their source data.

16. Database Completion Criteria
The database foundation will be considered ready when:
All 15 core tables are implemented.
Primary and foreign keys are configured.
Constraints are applied.
Indexes are created.
Supabase Auth integration works.
Workspace membership is functional.
RLS policies are tested.
Storage policies are tested.
Dataset versioning works.
Processing jobs can be tracked.
Analytics results can be stored.
AI insights and reports are linked to their source data.
Migrations are version-controlled.
Security tests pass.

17. Next Documents
After approval:
API_SPECIFICATION.md — Complete API contracts, request and response schemas, status codes, validation and permissions.
APPLICATION_FLOW.md — Screen-by-screen user workflows.
UI_UX_DESIGN.md — Visual design system and interface specifications.
IMPLEMENTATION_ROADMAP.md — Development milestones and execution sequence.

Document Status: DATABASE_DESIGN.md v1.0 — Awaiting Approval
PRD: Approved
TRD: Approved
System Architecture: Approved
Next Step: API_SPECIFICATION.md

