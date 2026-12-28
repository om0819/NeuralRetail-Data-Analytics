NeuralRetail — API Specification
Document: API_SPECIFICATION.md
Version: 1.0
Status: Draft — Pending Approval
Product: NeuralRetail — Universal Business Analytics SaaS
Backend: FastAPI + Python
API Style: REST
Base URL: /api/v1

1. Overview
NeuralRetail APIs provide a standardized interface between the frontend, backend services, database, background workers, analytics engine, AI services, and reporting system.
The API supports:
Authentication and user profiles.
Workspace and membership management.
Dataset uploads and management.
File validation and processing.
Dataset schema detection and data quality.
Business analytics and dashboards.
Customer and product intelligence.
AI-generated business insights.
Predictive analytics and anomaly detection.
Report generation and downloads.
Audit logging and administration.
1.1 API Design Principles
RESTful resource-based endpoints.
Versioned API routes.
JSON request and response bodies.
UUID-based resource identifiers.
Workspace-level authorization.
Asynchronous processing for heavy operations.
Consistent error responses.
Pagination for collection endpoints.
Idempotency for sensitive operations.
No fabricated analytics or unsupported predictions.

2. Base Configuration
2.1 API Environments
Environment
Base URL
Local
http://localhost:8000/api/v1
Staging
https://api-staging.example.com/api/v1
Production
https://api.example.com/api/v1

Production and staging domains are placeholders until deployment configuration is finalized.
2.2 Content Types
Request:
Content-Type: application/json
Response:
Content-Type: application/json
File upload requests use the content type specified by the uploaded file.
2.3 Authentication Headers
All protected API requests require a valid Supabase access token.
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
Content-Type: application/json
The backend must verify the token and resolve the authenticated user before processing protected requests.

3. Authentication & User APIs
Authentication is managed through Supabase Auth. The backend does not independently manage user passwords.
Method
Endpoint
Description
Auth
GET
/users/me
Get current user profile
Required
PATCH
/users/me
Update profile
Required
GET
/users/me/workspaces
List user's workspaces
Required
DELETE
/users/me
Request account deletion
Required

3.1 Get Current User
GET /users/me
Response:
{
  "id": "uuid",
  "email": "user@example.com",
  "full_name": "Business Owner",
  "avatar_url": null,
  "created_at": "2026-12-12T10:00:00Z"
}
3.2 Update Profile
PATCH /users/me
Request:
{
  "full_name": "Updated Name",
  "avatar_url": "https://example.com/avatar.png"
}
Response: Updated user profile.
3.3 Delete Account
DELETE /users/me
This endpoint initiates an account deletion workflow.
It must verify ownership, handle workspace ownership transfer or deletion, revoke active access, and schedule associated data cleanup.
It must not immediately delete workspace data belonging to other users.

4. Workspace APIs
Workspaces provide tenant isolation for business data.
Method
Endpoint
Description
POST
/workspaces
Create workspace
GET
/workspaces
List accessible workspaces
GET
/workspaces/{workspace_id}
Get workspace details
PATCH
/workspaces/{workspace_id}
Update workspace
DELETE
/workspaces/{workspace_id}
Delete workspace
GET
/workspaces/{workspace_id}/members
List members
POST
/workspaces/{workspace_id}/members
Add or invite member
PATCH
/workspaces/{workspace_id}/members/{member_id}
Update member role
DELETE
/workspaces/{workspace_id}/members/{member_id}
Remove member

4.1 Create Workspace
POST /workspaces
Request:
{
  "name": "ABC Retail Store",
  "description": "Retail business analytics",
  "business_type": "retail"
}
Response:
{
  "id": "workspace-uuid",
  "name": "ABC Retail Store",
  "slug": "abc-retail-store",
  "business_type": "retail",
  "owner_id": "user-uuid",
  "created_at": "2026-12-12T10:00:00Z"
}
4.2 Workspace Roles
Role
Permissions
Owner
Full workspace control
Admin
Manage workspace and members
Analyst
Upload data, run analysis, create reports
Viewer
Read permitted dashboards and reports

Only authorized roles may modify workspace settings or membership.
Member invitation workflows must validate the invited user's identity and workspace authorization.

5. Dataset Management APIs
Datasets represent uploaded business data.
Method
Endpoint
Description
POST
/workspaces/{workspace_id}/datasets
Create dataset metadata
GET
/workspaces/{workspace_id}/datasets
List datasets
GET
/datasets/{dataset_id}
Get dataset details
PATCH
/datasets/{dataset_id}
Update dataset metadata
DELETE
/datasets/{dataset_id}
Delete dataset
GET
/datasets/{dataset_id}/versions
List dataset versions
GET
/datasets/{dataset_id}/versions/{version_id}
Get version details
GET
/datasets/{dataset_id}/columns
Get detected columns
GET
/datasets/{dataset_id}/preview
Preview dataset records

5.1 Create Dataset
POST /workspaces/{workspace_id}/datasets
Request:
{
  "dataset_name": "Annual Sales Data",
  "original_filename": "sales_2026.xlsx",
  "file_format": "xlsx",
  "file_size": 2048000
}
Response:
{
  "id": "dataset-uuid",
  "workspace_id": "workspace-uuid",
  "dataset_name": "Annual Sales Data",
  "processing_status": "uploaded",
  "current_version_number": 1,
  "created_at": "2026-12-12T10:00:00Z"
}
5.2 Supported File Formats
Format
Extension
Processing
CSV
.csv
Structured extraction
Excel
.xlsx
Worksheet extraction
Excel Legacy
.xls
Spreadsheet extraction
Word
.docx
Table and structured-text extraction

Unsupported, corrupted, encrypted, or oversized files must be rejected with meaningful error responses.
DOCX files are not assumed to contain structured business data. Extraction must identify recognizable tables or structured content before analytics can proceed.
5.3 Dataset Preview
GET /datasets/{dataset_id}/preview
Query parameters:
version_id: Optional dataset version.
limit: Number of preview records.
offset: Preview offset.
Response:
{
  "dataset_id": "dataset-uuid",
  "version_id": "version-uuid",
  "columns": [
    {
      "name": "Order Date",
      "detected_type": "date",
      "semantic_type": "transaction_date"
    },
    {
      "name": "Revenue",
      "detected_type": "numeric",
      "semantic_type": "revenue"
    }
  ],
  "rows": [
    {
      "Order Date": "2026-01-01",
      "Revenue": 15000
    }
  ],
  "pagination": {
    "limit": 20,
    "offset": 0
  }
}
Preview responses must be bounded and must not expose unfiltered sensitive data to unauthorized workspace members.

6. File Upload APIs
File upload uses private Supabase Storage.
Method
Endpoint
Description
POST
/datasets/{dataset_id}/upload-url
Generate upload authorization
POST
/datasets/{dataset_id}/confirm-upload
Confirm completed upload
GET
/datasets/{dataset_id}/upload-status
Check upload status

6.1 Generate Upload URL
POST /datasets/{dataset_id}/upload-url
Request:
{
  "filename": "sales_data.xlsx",
  "content_type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "file_size": 2048000
}
Response:
{
  "upload_url": "https://storage-upload-url",
  "storage_path": "workspace-id/dataset-id/version-1/file.xlsx",
  "expires_in": 300
}
The returned upload URL must be short-lived and scoped to the authorized object.
6.2 Confirm Upload
POST /datasets/{dataset_id}/confirm-upload
Request:
{
  "storage_path": "workspace-id/dataset-id/version-1/file.xlsx"
}
Response:
{
  "dataset_id": "dataset-uuid",
  "upload_status": "completed",
  "processing_status": "uploaded"
}
The backend must verify that the object exists and belongs to the expected workspace and dataset. Client-supplied paths must never be trusted as authorization.

7. Data Processing APIs
Heavy data operations run asynchronously through background workers.
Method
Endpoint
Description
POST
/datasets/{dataset_id}/process
Start processing
GET
/jobs/{job_id}
Get processing job
GET
/jobs/{job_id}/logs
Get permitted job events
POST
/jobs/{job_id}/cancel
Cancel eligible job
GET
/datasets/{dataset_id}/quality
Get data quality summary
POST
/datasets/{dataset_id}/cleaning-preview
Preview cleaning operations
POST
/datasets/{dataset_id}/cleaning-apply
Apply approved cleaning

7.1 Start Processing
POST /datasets/{dataset_id}/process
Request:
{
  "version_id": "version-uuid",
  "options": {
    "detect_schema": true,
    "profile_data": true,
    "check_duplicates": true,
    "check_missing_values": true
  }
}
Response:
{
  "job_id": "job-uuid",
  "dataset_id": "dataset-uuid",
  "status": "queued",
  "current_stage": "validation",
  "progress": 0
}
7.2 Processing Stages
File validation.
File extraction.
Schema detection.
Column type detection.
Dataset profiling.
Data quality analysis.
Cleaning preview.
User-approved cleaning.
Data normalization.
Processed data storage.
Original files must remain preserved.
7.3 Job Status
GET /jobs/{job_id}
Response:
{
  "id": "job-uuid",
  "status": "processing",
  "current_stage": "schema_detection",
  "progress": 35,
  "attempts": 1,
  "error": null,
  "created_at": "2026-12-12T10:00:00Z",
  "started_at": "2026-12-12T10:01:00Z",
  "completed_at": null
}
Supported statuses:
queued
processing
completed
failed
cancelled
Progress is an approximate operational indicator, not a guaranteed measure of remaining time.
7.4 Data Quality
GET /datasets/{dataset_id}/quality
Response:
{
  "dataset_id": "dataset-uuid",
  "quality_summary": {
    "total_rows": 10000,
    "total_columns": 8,
    "missing_values": 120,
    "duplicate_rows": 15,
    "invalid_values": 5
  },
  "issues": [
    {
      "column": "Revenue",
      "issue_type": "missing_values",
      "count": 50,
      "severity": "medium"
    }
  ]
}
These are illustrative response values, not assumed business results.
7.5 Cleaning Preview
POST /datasets/{dataset_id}/cleaning-preview
Request:
{
  "version_id": "version-uuid",
  "operations": [
    {
      "column": "Revenue",
      "operation": "handle_missing",
      "strategy": "median"
    },
    {
      "operation": "remove_duplicates"
    }
  ]
}
Response:
{
  "preview_id": "preview-uuid",
  "affected_rows": 15,
  "affected_columns": 1,
  "warnings": [],
  "requires_confirmation": true
}
7.6 Apply Cleaning
POST /datasets/{dataset_id}/cleaning-apply
Request:
{
  "preview_id": "preview-uuid",
  "confirmed": true
}
Response:
{
  "job_id": "job-uuid",
  "status": "queued",
  "message": "Approved cleaning operation queued."
}
Cleaning operations must create or update a versioned processed dataset without overwriting the original uploaded file.

8. Analytics APIs
The Universal Analytics Engine detects available fields and executes only supported calculations.
Method
Endpoint
Description
GET
/datasets/{dataset_id}/analytics/capabilities
Detect available analyses
POST
/datasets/{dataset_id}/analytics/run
Start analytics
GET
/analytics/{analytics_run_id}
Get analytics run
GET
/analytics/{analytics_run_id}/results
Get results
GET
/analytics/{analytics_run_id}/metrics
Get calculated metrics

8.1 Detect Analytics Capabilities
GET /datasets/{dataset_id}/analytics/capabilities
Response:
{
  "dataset_id": "dataset-uuid",
  "available_analyses": [
    {
      "analysis_type": "sales_analysis",
      "supported": true,
      "required_fields": [
        "revenue",
        "transaction_date"
      ]
    },
    {
      "analysis_type": "customer_segmentation",
      "supported": false,
      "missing_fields": [
        "customer_id"
      ]
    }
  ]
}
The response must be generated from detected dataset schema and analytics requirements.
8.2 Run Analytics
POST /datasets/{dataset_id}/analytics/run
Request:
{
  "version_id": "version-uuid",
  "analysis_types": [
    "sales_analysis",
    "product_analysis",
    "geographic_analysis"
  ],
  "filters": {
    "date_from": "2026-01-01",
    "date_to": "2026-12-31"
  }
}
Response:
{
  "analytics_run_id": "analytics-uuid",
  "status": "queued",
  "analysis_types": [
    "sales_analysis",
    "product_analysis"
  ]
}
Only supported analyses should be accepted. Unsupported analysis types must return a structured validation error.
8.3 Analytics Results
GET /analytics/{analytics_run_id}/results
Response:
{
  "analytics_run_id": "analytics-uuid",
  "status": "completed",
  "results": [
    {
      "result_type": "metric",
      "result_key": "total_revenue",
      "result_data": {
        "value": 500000,
        "currency": null
      },
      "evidence": {
        "source_column": "Revenue",
        "aggregation": "sum"
      }
    }
  ]
}
Currency must remain unknown unless it can be established from the dataset or user-provided configuration.

9. Dashboard APIs
Method
Endpoint
Description
POST
/workspaces/{workspace_id}/dashboards
Create dashboard
GET
/workspaces/{workspace_id}/dashboards
List dashboards
GET
/dashboards/{dashboard_id}
Get dashboard
PATCH
/dashboards/{dashboard_id}
Update dashboard
DELETE
/dashboards/{dashboard_id}
Delete dashboard
POST
/dashboards/{dashboard_id}/refresh
Refresh dashboard data

9.1 Create Dashboard
POST /workspaces/{workspace_id}/dashboards
Request:
{
  "name": "Business Overview",
  "dataset_id": "dataset-uuid",
  "layout_config": {
    "widgets": [
      {
        "widget_type": "metric_card",
        "metric": "total_revenue"
      },
      {
        "widget_type": "line_chart",
        "metric": "revenue_over_time"
      }
    ]
  },
  "filters_config": {}
}
Response:
{
  "id": "dashboard-uuid",
  "name": "Business Overview",
  "workspace_id": "workspace-uuid",
  "dataset_id": "dataset-uuid"
}
Dashboard widgets must reference available analytics results. The backend must validate widget configuration against the dataset's supported metrics.

10. Customer Intelligence APIs
Customer analytics are available only when sufficient customer-level data exists.
Method
Endpoint
Description
GET
/datasets/{dataset_id}/customers/capabilities
Check customer analytics support
POST
/datasets/{dataset_id}/customers/segment
Start customer segmentation
GET
/datasets/{dataset_id}/customers/segments
Get customer segments
GET
/datasets/{dataset_id}/customers/rfm
Get RFM analysis
GET
/datasets/{dataset_id}/customers/summary
Get customer summary

10.1 Customer Segmentation
POST /datasets/{dataset_id}/customers/segment
Request:
{
  "version_id": "version-uuid",
  "method": "rfm",
  "configuration": {
    "number_of_segments": 5
  }
}
Response:
{
  "job_id": "job-uuid",
  "status": "queued",
  "method": "rfm"
}
Possible segmentation methods include RFM and supported clustering algorithms.
Customer Lifetime Value must be clearly labeled as an estimate and only generated when appropriate historical data and assumptions are available.

11. Product & Inventory Intelligence APIs
Method
Endpoint
Description
GET
/datasets/{dataset_id}/products/capabilities
Check product analytics support
GET
/datasets/{dataset_id}/products/performance
Product performance
GET
/datasets/{dataset_id}/products/categories
Category analysis
GET
/datasets/{dataset_id}/inventory/summary
Inventory summary
POST
/datasets/{dataset_id}/inventory/analyze
Start inventory analysis

Product analysis requires recognizable product or category fields.
Inventory analytics require relevant stock, quantity, or movement fields. The API must not claim stock availability from sales records alone.

12. AI Insights APIs
AI insights interpret validated analytics results.
Method
Endpoint
Description
POST
/datasets/{dataset_id}/insights/generate
Generate AI insights
GET
/workspaces/{workspace_id}/insights
List insights
GET
/insights/{insight_id}
Get insight
PATCH
/insights/{insight_id}
Update insight status
DELETE
/insights/{insight_id}
Delete insight

12.1 Generate Insights
POST /datasets/{dataset_id}/insights/generate
Request:
{
  "version_id": "version-uuid",
  "analytics_run_id": "analytics-uuid",
  "insight_types": [
    "performance",
    "trend",
    "opportunity",
    "anomaly"
  ]
}
Response:
{
  "job_id": "job-uuid",
  "status": "queued"
}
12.2 Insight Response
{
  "id": "insight-uuid",
  "insight_type": "trend",
  "title": "Revenue trend detected",
  "description": "Revenue increased during the selected period.",
  "confidence": 0.87,
  "evidence": {
    "analytics_result_key": "revenue_over_time",
    "supporting_values": []
  },
  "status": "active"
}
The above is an illustrative schema.
AI must not:
Invent metrics or business events.
Claim causation from correlation alone.
Present unsupported recommendations as established facts.
Generate insights without supporting evidence.
If the evidence is insufficient, the system should return an insufficient-data result rather than fabricate an insight.

13. Predictive Analytics APIs
Predictive analytics are conditional on data sufficiency.
Method
Endpoint
Description
GET
/datasets/{dataset_id}/forecasting/capabilities
Check forecasting support
POST
/datasets/{dataset_id}/forecasting/run
Start forecasting
GET
/forecasting/{forecast_id}
Get forecast
GET
/forecasting/{forecast_id}/results
Get forecast results
POST
/datasets/{dataset_id}/anomalies/detect
Start anomaly detection
GET
/datasets/{dataset_id}/anomalies
Get detected anomalies

13.1 Run Forecasting
POST /datasets/{dataset_id}/forecasting/run
Request:
{
  "version_id": "version-uuid",
  "target_metric": "revenue",
  "date_column": "Order Date",
  "horizon": 30,
  "frequency": "daily"
}
Response:
{
  "job_id": "job-uuid",
  "status": "queued",
  "forecast_type": "revenue"
}
13.2 Forecast Result
{
  "forecast_id": "forecast-uuid",
  "target_metric": "revenue",
  "horizon": 30,
  "frequency": "daily",
  "model": "selected-model",
  "evaluation_metrics": {},
  "predictions": [],
  "limitations": []
}
Forecast responses must include relevant evaluation metrics and limitations. If historical observations are insufficient, forecasting must be rejected with a meaningful explanation.

14. Reports APIs
Reports are generated asynchronously and stored in private storage.
Method
Endpoint
Description
POST
/workspaces/{workspace_id}/reports
Create report
GET
/workspaces/{workspace_id}/reports
List reports
GET
/reports/{report_id}
Get report details
GET
/reports/{report_id}/download-url
Generate temporary download URL
DELETE
/reports/{report_id}
Delete report

14.1 Create Report
POST /workspaces/{workspace_id}/reports
Request:
{
  "dataset_id": "dataset-uuid",
  "analytics_run_id": "analytics-uuid",
  "report_type": "business_overview",
  "file_format": "pdf",
  "configuration": {
    "include_insights": true,
    "include_charts": true
  }
}
Response:
{
  "report_id": "report-uuid",
  "status": "queued",
  "file_format": "pdf"
}
Supported export formats:
PDF
XLSX
CSV
14.2 Download Report
GET /reports/{report_id}/download-url
Response:
{
  "download_url": "https://temporary-private-download-url",
  "expires_in": 300
}
Download URLs must be temporary and issued only after checking workspace authorization.

15. Audit & Administration APIs
15.1 Audit APIs
Method
Endpoint
Description
GET
/workspaces/{workspace_id}/audit-logs
Get workspace audit logs

Audit logs are immutable through ordinary user-facing APIs.
Important events include:
Workspace creation and deletion.
Member additions and removals.
Role changes.
Dataset uploads and deletions.
Processing operations.
Cleaning approvals.
Analytics execution.
Report generation and downloads.
Administrative actions.
15.2 Administration APIs
Platform administration endpoints require a verified platform administrator role.
Method
Endpoint
Description
GET
/admin/users
List users
GET
/admin/workspaces
List workspaces
GET
/admin/jobs
Monitor processing jobs
GET
/admin/system/health
System health
GET
/admin/audit-logs
Platform audit logs

Platform administration must use a separate authorization boundary from workspace roles.

16. Standard Response Structure
Successful responses should use consistent structures.
16.1 Success Response
{
  "success": true,
  "data": {},
  "message": "Request completed successfully."
}
For paginated responses:
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "total_pages": 5
  }
}
16.2 Error Response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The supplied request is invalid.",
    "details": []
  },
  "request_id": "request-uuid"
}
Error responses must not expose stack traces, SQL statements, credentials, storage secrets, or internal infrastructure details.

17. HTTP Status Codes
Status
Meaning
Example
200
OK
Resource retrieved
201
Created
Workspace created
202
Accepted
Background job queued
204
No Content
Resource deleted
400
Bad Request
Invalid request
401
Unauthorized
Missing or invalid token
403
Forbidden
Insufficient permissions
404
Not Found
Resource unavailable
409
Conflict
Duplicate or conflicting operation
413
Payload Too Large
File exceeds upload limit
415
Unsupported Media Type
Unsupported file format
422
Unprocessable Entity
Semantic validation failure
429
Too Many Requests
Rate limit exceeded
500
Internal Server Error
Unexpected server error
503
Service Unavailable
Temporary service outage

Resource access should not reveal whether another workspace's private resource exists. Unauthorized cross-workspace access may return 404.

18. API Error Codes
Error Code
Meaning
AUTH_REQUIRED
Authentication required
INVALID_TOKEN
Invalid or expired token
PERMISSION_DENIED
Insufficient permissions
WORKSPACE_NOT_FOUND
Workspace unavailable
DATASET_NOT_FOUND
Dataset unavailable
FILE_TOO_LARGE
File size limit exceeded
UNSUPPORTED_FILE_FORMAT
File format unsupported
FILE_VALIDATION_FAILED
File validation failed
DATA_EXTRACTION_FAILED
File extraction failed
SCHEMA_DETECTION_FAILED
Schema detection failed
INSUFFICIENT_DATA
Dataset insufficient for analysis
ANALYSIS_NOT_SUPPORTED
Requested analysis unsupported
JOB_NOT_CANCELLABLE
Job cannot be cancelled
REPORT_NOT_READY
Report generation incomplete
RESOURCE_CONFLICT
Resource state conflict
RATE_LIMIT_EXCEEDED
Request rate exceeded
INTERNAL_ERROR
Unexpected internal error


19. Authorization & Security
19.1 Authorization Flow
Every protected request must follow:
Validate Supabase access token.
Resolve authenticated user.
Identify requested resource.
Resolve its workspace.
Verify workspace membership.
Verify the required role and permission.
Execute the operation.
Record relevant audit events.
19.2 Workspace Isolation
Every workspace-owned resource must be scoped to a workspace.
Users must not access another workspace's datasets, analytics, dashboards, reports, or jobs.
Backend authorization and PostgreSQL RLS must both be enforced.
Storage objects must remain private.
Service-role keys must never reach the frontend.
19.3 File Security
Validate extension, MIME type, and actual file signature.
Enforce configurable upload size limits.
Generate safe storage paths server-side.
Reject unsupported or malformed files.
Use temporary upload and download URLs.
Never execute uploaded file content as code.
Protect against malicious documents and resource-exhaustion attacks.
19.4 Sensitive Data
Avoid logging raw uploaded records.
Do not expose secrets in API responses.
Limit preview and export access.
Apply workspace authorization before AI or external-provider processing.
Keep provider credentials in server-side secret storage.

20. Idempotency & Background Processing
Operations that may be retried should support idempotency.
Relevant operations:
Upload confirmation.
Dataset processing.
Cleaning application.
Analytics execution.
Insight generation.
Forecasting.
Report generation.
Example header:
Idempotency-Key: unique-client-generated-key
The backend must persist and validate idempotency keys within an appropriate scope.
Background jobs must support:
Persistent status.
Retry limits.
Failure reasons.
Cancellation where safe.
Idempotent execution.
Workspace and resource authorization.
Job-to-dataset version consistency.

21. Rate Limiting & Resource Limits
Rate limits and file limits must be configurable rather than hardcoded into the API contract.
Recommended rate-limit categories:
Category
Protection
Authentication-related endpoints
Abuse prevention
File uploads
Size and frequency limits
Analytics
Compute usage limits
AI insights
Provider and usage limits
Forecasting
Model execution limits
Report generation
Resource limits
General reads
Request throttling

When a limit is exceeded, return HTTP 429 with an appropriate retry indication.
Exact numeric limits will be finalized after infrastructure and pricing decisions.

22. API Documentation & Testing
FastAPI should generate OpenAPI documentation automatically.
Development documentation:
/docs — Swagger UI
/redoc — ReDoc
/openapi.json — OpenAPI schema
Production documentation access should be configurable.
22.1 Testing Requirements
Unit tests
Request validation.
Permission checks.
Analytics calculations.
Error handling.
Schema detection.
Integration tests
Authentication.
Workspace isolation.
Database operations.
Supabase Storage integration.
Job creation and status updates.
Report generation.
Security tests
Cross-workspace access attempts.
Invalid tokens.
Role escalation attempts.
Unauthorized storage access.
Malformed file uploads.
Resource enumeration.
API contract tests
Request schema validation.
Response schema validation.
HTTP status codes.
Error structure consistency.

23. API Module Organization
Suggested FastAPI structure:
backend/
├── app/
│   ├── main.py
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   ├── exceptions.py
│   │   └── permissions.py
│   │
│   ├── api/
│   │   └── v1/
│   │       ├── router.py
│   │       └── endpoints/
│   │           ├── users.py
│   │           ├── workspaces.py
│   │           ├── datasets.py
│   │           ├── uploads.py
│   │           ├── processing.py
│   │           ├── analytics.py
│   │           ├── dashboards.py
│   │           ├── customers.py
│   │           ├── products.py
│   │           ├── insights.py
│   │           ├── forecasting.py
│   │           ├── anomalies.py
│   │           ├── reports.py
│   │           └── administration.py
│   │
│   ├── schemas/
│   ├── services/
│   ├── repositories/
│   ├── models/
│   ├── workers/
│   └── tests/

24. Database Mapping
API resources map to the approved database design.
API Resource
Database Tables
Users
profiles
Workspaces
workspaces
Members
workspace_members
Datasets
datasets
Dataset versions
dataset_versions
Dataset columns
dataset_columns
Jobs
processing_jobs
Analytics
analytics_runs
Analytics results
analytics_results
Dashboards
dashboards
AI insights
ai_insights
ML models
ml_models
Reports
reports
Audit
audit_logs

The database design contains 14 core application tables. This specification does not introduce additional required tables. Any future invitation, subscription, or billing tables will be added through a separately reviewed schema change.

25. MVP API Implementation Priority
P0 — Core Product
Authentication and user profile.
Workspace CRUD and membership permissions.
Dataset metadata and upload.
File validation and preview.
Dataset processing and job status.
Schema detection and data quality.
Cleaning preview and approval.
Analytics capability detection.
Analytics execution and results.
Dashboard CRUD.
Secure dataset and report access.
P1 — Intelligence
Customer segmentation.
Product intelligence.
AI insights.
Forecasting.
Anomaly detection.
PDF, XLSX, and CSV reports.
P2 — Expansion
Advanced collaboration.
Invitations and subscription management.
Usage metering.
Advanced platform administration.
Extended integrations.

26. Final API Contract Principles
Every workspace resource must enforce tenant isolation.
Every analysis must reference a specific dataset version.
Heavy processing must be asynchronous.
Original uploaded files must remain preserved.
Analytics must be based on actual detected fields.
AI insights must be traceable to evidence.
Predictions must include suitability checks and limitations.
Reports must use private storage and temporary access URLs.
API contracts must remain synchronized with Pydantic schemas and OpenAPI.
Breaking API changes require an explicit versioning strategy.

Document Status: Draft v1.0 — Pending User Approval
Next Document: SECURITY_AND_ACCESS_CONTROL.md

