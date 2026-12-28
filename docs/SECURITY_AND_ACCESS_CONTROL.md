NeuralRetail — Security & Access Control
Document: SECURITY_AND_ACCESS_CONTROL.md
Version: 1.0
Status: Draft — Pending Approval
Product: NeuralRetail — Universal Business Analytics SaaS
Architecture: Next.js + FastAPI + Supabase
Security Model: Defense in Depth + Zero Trust Principles

1. Overview
NeuralRetail is a multi-tenant Universal Business Analytics SaaS platform. Multiple businesses and their authorized members can upload, process, analyze, and manage business datasets.
Security must ensure that:
Every workspace's data remains isolated.
Only authorized users can access resources.
Uploaded files remain private.
Background workers cannot process unauthorized resources.
AI services receive only authorized data.
Sensitive credentials remain server-side.
All critical actions are traceable.
Deletion and access revocation are handled safely.
Security is a foundational requirement, not an optional feature.
1.1 Security Objectives
Objective
Requirement
Confidentiality
Prevent unauthorized data access
Integrity
Prevent unauthorized data modification
Availability
Protect services from abuse and resource exhaustion
Isolation
Enforce workspace-level separation
Authentication
Verify every protected identity
Authorization
Verify permissions for every protected operation
Accountability
Record important security events
Privacy
Minimize exposure of uploaded business data


2. Security Architecture
NeuralRetail will implement multiple independent security layers.
2.1 Security Layers
Frontend security.
Authentication security.
API authorization.
Workspace-level access control.
PostgreSQL Row Level Security.
Supabase Storage security.
Background worker security.
AI/ML processing security.
Infrastructure and secret management.
Monitoring and audit logging.
2.2 Trust Boundaries
                 USER / BROWSER
                       |
                       v
              NEXT.JS FRONTEND
                       |
              Supabase Auth Token
                       |
                       v
                 FASTAPI BACKEND
                       |
              Authentication Check
                       |
              Workspace Authorization
                       |
                       v
               APPLICATION SERVICES
                  /           \
                 v             v
          USER-SCOPED DB    JOB QUEUE
                 |             |
                 v             v
          POSTGRESQL RLS   BACKGROUND WORKER
                 |             |
                 v             v
            WORKSPACE      AUTHORIZED JOB
              DATA          EXECUTION
                                |
                     +----------+----------+
                     |          |          |
                     v          v          v
                  STORAGE   ANALYTICS    AI/ML
No component should automatically trust data or permissions supplied by another component without validation.

3. Authentication
Authentication will be managed through Supabase Auth.
3.1 Supported Authentication
Initial authentication methods:
Email and password.
Email verification.
Password reset.
Secure session management.
Logout.
Optional OAuth providers in a future phase.
3.2 Authentication Flow
User registers or logs in through Supabase Auth.
Supabase verifies the user's credentials.
Supabase issues an access token.
Frontend sends the token to FastAPI.
FastAPI validates the token.
Backend resolves the authenticated user.
Backend checks the requested workspace and resource permissions.
The operation proceeds only after authorization succeeds.
3.3 Token Validation
Backend must validate:
Token signature.
Token expiration.
Issuer.
Expected audience where applicable.
User identity.
Token validity and relevant authentication claims.
The backend must never trust a user ID supplied in the request body as proof of identity.
3.4 Token Handling
Access tokens must not be placed in URLs.
Tokens must not be written to application logs.
Authentication secrets must not be stored in frontend source code.
Session handling must follow Supabase's supported authentication patterns.
Logout and account revocation must prevent continued use of invalid sessions.
3.5 Password Security
Password storage and verification are delegated to Supabase Auth.
NeuralRetail must never:
Store plaintext passwords.
Log passwords.
Return password hashes through application APIs.
Build an independent password authentication system alongside Supabase Auth.

4. Role-Based Access Control (RBAC)
NeuralRetail will use workspace-level Role-Based Access Control.
4.1 Workspace Roles
Role
Description
Owner
Full control of workspace
Admin
Workspace and member management
Analyst
Data operations and analytics
Viewer
Read-only access to permitted resources

4.2 Permission Matrix
Action
Owner
Admin
Analyst
Viewer
View workspace
Yes
Yes
Yes
Yes
Update workspace
Yes
Yes
No
No
Delete workspace
Yes
No
No
No
View members
Yes
Yes
Yes
Yes
Invite members
Yes
Yes
No
No
Change member roles
Yes
Yes*
No
No
Upload datasets
Yes
Yes
Yes
No
View datasets
Yes
Yes
Yes
Yes
Delete datasets
Yes
Yes
Yes*
No
Run analytics
Yes
Yes
Yes
No
View dashboards
Yes
Yes
Yes
Yes
Edit dashboards
Yes
Yes
Yes
No
Generate AI insights
Yes
Yes
Yes
No
Generate reports
Yes
Yes
Yes
No
Download reports
Yes
Yes
Yes
Yes
View audit logs
Yes
Yes
No
No

* Admins cannot remove or demote the workspace owner. Analyst deletion permissions may be restricted by workspace policy.
4.3 Owner Protection
The following rules are mandatory:
Every workspace must have an owner.
The owner cannot remove themselves while they remain the only owner.
Ownership transfer requires explicit confirmation.
Admins cannot promote themselves to owner.
An ordinary member cannot assign themselves a higher role.
A workspace must not be left without an authorized owner.
4.4 Platform Administrator
Platform administrators are separate from workspace roles.
Their privileges must be controlled by a trusted server-side administrative mechanism.
A workspace owner or admin must never become a platform administrator merely by changing a workspace membership role.

5. Multi-Tenant Workspace Isolation
Workspace isolation is one of the most critical security requirements.
5.1 Core Rule
A user can access only resources belonging to workspaces where they have an authorized membership.
Every workspace-owned resource must have a verified relationship to its workspace.
Examples:
Datasets.
Dataset versions.
Dataset columns.
Processing jobs.
Analytics runs.
Analytics results.
Dashboards.
AI insights.
ML models.
Reports.
Audit logs.
5.2 Authorization Sequence
Every protected operation must follow this sequence:
Authenticate the request.
Resolve the user ID from the validated token.
Resolve the target resource.
Determine its workspace ID.
Verify workspace membership.
Check the required role.
Verify resource ownership and relationship.
Execute the operation.
Record relevant audit information.
5.3 Cross-Workspace Access Prevention
Example:
User A belongs to Workspace A.
User B belongs to Workspace B.
User A requests a dataset belonging to Workspace B.
Expected result:
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested resource is unavailable."
  }
}
Unauthorized requests should not reveal whether another workspace's private resources exist.
5.4 Resource Relationship Validation
The backend must not trust a workspace ID, dataset ID, version ID, or job ID independently.
For example, when starting analytics:
Verify the dataset belongs to the requested workspace.
Verify the selected dataset version belongs to that dataset.
Verify the user has analytics permission in that workspace.
The same validation applies to dashboards, reports, AI insights, and background jobs.

6. PostgreSQL Row Level Security (RLS)
PostgreSQL RLS is a mandatory database-level security layer.
Application-level authorization alone is insufficient.
6.1 RLS Requirements
Enable RLS on every workspace-owned table.
Define explicit policies for SELECT, INSERT, UPDATE, and DELETE.
Apply workspace membership checks.
Use role-specific restrictions for sensitive operations.
Ensure foreign-key relationships cannot be used to cross workspace boundaries.
Review policies whenever a new table is introduced.
6.2 Protected Tables
RLS must cover:
workspaces
workspace_members
datasets
dataset_versions
dataset_columns
processing_jobs
analytics_runs
analytics_results
dashboards
ai_insights
ml_models
reports
audit_logs
The profiles table requires user-specific access policies.
6.3 Workspace Membership Helper
A reusable helper function may be used to verify membership.
Conceptual SQL:
CREATE OR REPLACE FUNCTION public.is_workspace_member(
    target_workspace_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_members wm
        WHERE wm.workspace_id = target_workspace_id
          AND wm.user_id = auth.uid()
    );
$$;
This is a conceptual implementation and must be validated against the final Supabase database roles and migration environment.
Security requirements for the function:
Use a trusted owner.
Use fully qualified object names.
Keep the search path restricted.
Prevent unauthorized function replacement.
Restrict function execution grants appropriately.
Review recursive RLS behavior.
Never treat arbitrary client-supplied user IDs as authenticated identities.
6.4 RLS Policy Example
Conceptual SELECT policy:
CREATE POLICY "workspace_member_can_read_datasets"
ON public.datasets
FOR SELECT
TO authenticated
USING (
    public.is_workspace_member(workspace_id)
);
Conceptual INSERT policy:
CREATE POLICY "workspace_member_can_insert_datasets"
ON public.datasets
FOR INSERT
TO authenticated
WITH CHECK (
    public.is_workspace_member(workspace_id)
);
These examples establish membership checks only. Final policies must also enforce role permissions, resource relationships, and the intended ownership rules.
6.5 Database Connection Context
If FastAPI connects to PostgreSQL directly using SQLAlchemy, RLS must receive the authenticated user's verified identity.
The implementation must either:
Use a user-scoped Supabase access token for database requests; or
Set verified JWT claims transaction-locally for the database operation using a carefully controlled connection context.
Requirements:
Never set claims from untrusted request fields.
Use transaction-local settings rather than persistent connection settings.
Ensure connection-pool reuse cannot leak one user's identity into another request.
Test RLS behavior using the actual production connection pattern.
A backend connection running with unrestricted privileges must not be assumed to provide normal user-level RLS protection.

7. Supabase Storage Security
All business data and generated reports must be stored in private buckets.
7.1 Storage Buckets
Bucket
Purpose
Access
dataset-originals
Original uploaded files
Private
dataset-processed
Cleaned datasets
Private
dataset-previews
Temporary preview files
Private
neuralretail-reports
Generated reports
Private
ml-artifacts
Model artifacts
Private

7.2 Storage Path Structure
workspace_id/
    dataset_id/
        version_id/
            original/
            processed/
            previews/

workspace_id/
    reports/
        report_id/

workspace_id/
    ml-artifacts/
        model_id/
Storage paths must be generated or validated by the backend.
7.3 Storage Authorization
A user must be a member of the resource's workspace.
Upload access must be restricted to authorized operations.
Download access must require authorization.
Storage policies must validate workspace relationships.
Temporary signed URLs must have limited expiration.
Public bucket access is prohibited for business data.
7.4 Signed URL Security
Signed URLs must:
Be generated only after authorization.
Be limited to the required file.
Expire after a short configurable period.
Never be written to permanent application logs.
Not grant access to unrelated files.

8. File Upload Security
NeuralRetail accepts CSV, XLSX, XLS, and DOCX files.
Uploaded documents must be treated as untrusted input.
8.1 File Validation
Validation must include:
Extension allowlist.
MIME type validation.
File signature or content validation.
File size limits.
File integrity checks.
Format-specific parsing checks.
Corruption detection.
The file extension alone is not sufficient to establish the file type.
8.2 Malicious File Protection
The system must:
Reject executable file formats.
Reject unsupported archives and nested payloads.
Avoid executing formulas, macros, scripts, or embedded content.
Avoid automatic external-link retrieval.
Restrict parser resource consumption.
Apply timeouts and memory limits to file-processing jobs.
Consider malware scanning before production file processing.
Excel formulas must be treated as data, not executed.
DOCX extraction must not execute embedded objects or retrieve external resources.
8.3 Resource Exhaustion Protection
The system must enforce configurable limits for:
Maximum upload size.
Maximum rows.
Maximum columns.
Maximum worksheet count.
Maximum document complexity.
Maximum processing duration.
Maximum memory consumption.
Exact numerical limits will be finalized during implementation and infrastructure testing.
8.4 Original File Preservation
Original files must remain immutable after upload.
Cleaning and normalization must create separate processed versions.

9. Background Worker Security
Background workers execute long-running processing and intelligence operations.
They are trusted backend components but must not operate without authorization checks.
9.1 Worker Responsibilities
File extraction.
Schema detection.
Data profiling.
Data cleaning.
Analytics calculations.
Customer segmentation.
Forecasting.
Anomaly detection.
AI insight generation.
Report generation.
9.2 Worker Authorization
Every job must contain validated references to:
Job ID.
Workspace ID.
Dataset ID.
Dataset version ID.
Job type.
Before execution, the worker must verify:
Job exists.
Dataset exists.
Dataset belongs to the specified workspace.
Dataset version belongs to the dataset.
Job references the correct dataset version.
Job is in an executable state.
The job has not been cancelled or superseded.
9.3 Service Role Restrictions
Supabase service-role credentials bypass normal RLS protections.
Therefore:
Service-role keys must remain server-side.
They must never be exposed to Next.js client code.
Workers must use a dedicated restricted execution layer.
Every privileged operation must perform explicit workspace and resource authorization.
Service-role access must be limited to the minimum required operations.
Credentials must be rotated when compromised.
A worker must never trust a queue message as proof of authorization.
9.4 Job Isolation
Jobs must not access another workspace's files.
Job temporary files must be isolated.
Temporary data must be cleaned after execution.
Failed jobs must not expose raw business data through error messages.
Retries must be idempotent.
Job execution must have resource limits.

10. AI & Machine Learning Security
AI features may process sensitive business information.
NeuralRetail must apply data minimization and evidence-based processing.
10.1 AI Data Protection
Send only the data needed for the requested operation.
Prefer aggregated analytics results over raw customer-level records.
Remove unnecessary personally identifiable information.
Do not send passwords, access tokens, or secrets to AI providers.
Do not include raw business datasets in prompts by default.
Apply workspace authorization before every AI request.
10.2 Prompt Injection Protection
Uploaded files and extracted text must be treated as untrusted data.
The system must:
Separate instructions from uploaded content.
Never treat document text as system instructions.
Prevent uploaded content from overriding application policies.
Validate tool calls against server-side permissions.
Restrict AI actions to explicitly authorized capabilities.
10.3 Evidence Validation
AI insights must reference verified analytics results.
The backend must validate:
Source analytics run.
Dataset version.
Supporting metric.
Calculation output.
Insight status.
Confidence representation.
AI-generated text must not independently establish business metrics.
10.4 Model Artifact Protection
ML artifacts must:
Be stored in private storage.
Be associated with the correct workspace and dataset.
Be accessible only to authorized backend processes.
Be validated before loading.
Never be loaded from arbitrary user-supplied locations.
Model serialization and deserialization must use trusted, controlled artifact sources.

11. API Security
All protected API routes must enforce authentication and authorization.
11.1 General API Requirements
HTTPS in staging and production.
Strict request validation using Pydantic.
Safe response serialization.
Request size limits.
Rate limiting.
Secure error handling.
Input normalization where required.
No unrestricted mass assignment.
No exposure of internal infrastructure details.
11.2 CORS
CORS must allow only explicitly configured frontend origins.
Production must not use wildcard origins with credentialed requests.
Development origins must be separated from production configuration.
11.3 CSRF Protection
If authentication uses cookie-based sessions, state-changing requests must have appropriate CSRF protections.
If bearer tokens are used through authorization headers, token handling and browser storage must still be reviewed for XSS exposure.
11.4 XSS Protection
Escape untrusted user-generated content.
Sanitize rendered rich text.
Avoid unsafe HTML rendering.
Use a Content Security Policy where practical.
Validate user-provided URLs.
Avoid placing secrets in client-side code.
11.5 SQL Injection Protection
Use parameterized queries.
Use SQLAlchemy's safe query patterns.
Avoid concatenating user input into SQL.
Restrict dynamic sorting and filtering to allowlisted fields.
Validate JSON-based query configurations.

12. Secret Management
Sensitive credentials must be stored outside source control.
12.1 Protected Secrets
Examples:
Supabase project URL.
Supabase anon/publishable key.
Supabase service-role key.
Database credentials.
AI provider API keys.
Storage credentials.
Queue credentials.
Email provider credentials.
12.2 Secret Handling Rules
Use environment variables or an approved secret manager.
Never commit production credentials.
Keep .env files out of Git.
Maintain a safe .env.example containing placeholders only.
Separate development, staging, and production secrets.
Restrict access to production credentials.
Rotate exposed credentials immediately.
Audit privileged credential access.
12.3 Frontend Restrictions
Only explicitly approved public configuration values may be exposed to the browser.
Supabase service-role keys, database passwords, and AI provider credentials must never be exposed.

13. Audit Logging & Monitoring
Security-sensitive actions must be recorded.
13.1 Audit Events
Authentication-related security events.
Workspace creation and deletion.
Member invitations and removal.
Role changes.
Ownership transfers.
Dataset upload and deletion.
Cleaning approvals.
Analytics execution.
AI insight generation.
Report creation and download.
Administrative actions.
Permission failures.
13.2 Audit Log Fields
{
  "workspace_id": "workspace-uuid",
  "actor_user_id": "user-uuid",
  "action": "dataset.uploaded",
  "resource_type": "dataset",
  "resource_id": "dataset-uuid",
  "metadata": {
    "file_format": "xlsx"
  },
  "created_at": "2026-12-12T10:00:00Z"
}
Audit metadata must not contain:
Passwords.
Access tokens.
API secrets.
Raw uploaded records.
Unnecessary personal information.
Temporary signed URLs.
13.3 Monitoring
Monitor:
Repeated authentication failures.
Unauthorized access attempts.
Abnormal upload activity.
Processing failures.
Excessive API requests.
Worker failures.
Unexpected privileged operations.
Storage access anomalies.
Logs must have access restrictions and retention policies.

14. Data Privacy & Retention
NeuralRetail must minimize the collection and retention of sensitive data.
14.1 Data Minimization
Collect only required account information.
Process only the dataset fields needed for an analysis.
Avoid unnecessary customer-level data in AI requests.
Restrict preview responses.
Avoid retaining unnecessary temporary files.
14.2 Data Deletion
Dataset deletion must follow a controlled workflow:
Verify requester permissions.
Mark dataset as pending deletion.
Prevent new processing jobs.
Cancel eligible active jobs.
Remove original and processed storage objects.
Remove previews and associated artifacts.
Delete or appropriately cascade database records.
Record the deletion event.
Verify cleanup completion.
If storage deletion fails, the system must retain a recoverable cleanup state and retry safely.
14.3 Account Deletion
Account deletion must consider:
Workspace ownership.
Membership relationships.
Workspace data belonging to other members.
Pending processing jobs.
Reports and model artifacts.
Audit retention obligations.
Deleting a user account must not automatically destroy shared workspace data without an authorized ownership and retention decision.
14.4 Retention Policies
Retention periods for uploads, reports, temporary files, logs, and backups will be configurable and finalized before production launch.

15. Rate Limiting & Abuse Prevention
The platform must protect expensive operations against abuse.
15.1 Protected Operations
Authentication endpoints.
Upload authorization.
Dataset processing.
Analytics execution.
AI insight generation.
Forecasting.
Report generation.
Administrative operations.
15.2 Controls
Request throttling.
Upload size limits.
Job concurrency limits.
Per-workspace usage controls.
AI provider usage controls.
Processing timeouts.
Retry limits.
Abuse monitoring.
Rate limits must be enforced server-side.

16. Infrastructure Security
16.1 Environment Separation
Maintain separate environments:
Development.
Staging.
Production.
Each environment must have separate database credentials, storage configuration, API secrets, and authentication settings.
16.2 Deployment Security
Enforce HTTPS.
Restrict production deployment permissions.
Protect environment variables.
Review dependency vulnerabilities.
Use secure container configurations.
Restrict database network access where supported.
Avoid exposing internal worker interfaces publicly.
16.3 Dependency Security
The project must:
Pin dependency versions.
Monitor known vulnerabilities.
Remove unused packages.
Review package provenance where practical.
Update dependencies through controlled changes.
Run security checks during CI.

17. Security Testing Strategy
Security testing is required before production release and after significant security changes.
17.1 Authentication Tests
Missing token.
Invalid token.
Expired token.
Wrong issuer or audience.
Revoked session.
Expected result: Protected access is denied.
17.2 Authorization Tests
Viewer attempts upload.
Analyst attempts role escalation.
Admin attempts ownership transfer without permission.
User attempts access to another workspace's dataset.
User attempts download of another workspace's report.
Expected result: Unauthorized operations are denied without leaking private resource information.
17.3 RLS Tests
Verify authorized workspace access.
Verify unauthorized workspace access is blocked.
Verify INSERT and UPDATE restrictions.
Verify DELETE restrictions.
Verify nested resource relationships.
Verify connection-pool identity isolation.
Verify helper function security and grants.
17.4 Storage Tests
Unauthorized file download.
Unauthorized upload.
Expired signed URL.
Cross-workspace storage path access.
Invalid file format.
Oversized file.
17.5 Worker Tests
Invalid job ID.
Mismatched workspace and dataset.
Mismatched dataset version.
Cancelled job execution.
Duplicate job execution.
Unauthorized artifact access.
17.6 AI Security Tests
Prompt injection in uploaded documents.
Attempts to retrieve another workspace's data.
Unsupported metric generation.
Missing evidence.
Unauthorized provider requests.
Sensitive data leakage.
17.7 Release Gate
Production deployment must be blocked if critical security tests fail.

18. Incident Response
A security incident may include:
Exposed API credentials.
Unauthorized dataset access.
Cross-workspace data leakage.
Compromised user accounts.
Malicious uploads.
Unauthorized administrative activity.
18.1 Response Process
Detect and classify the incident.
Contain affected services or credentials.
Revoke compromised credentials and sessions.
Identify affected workspaces and resources.
Preserve relevant audit evidence.
Remove unauthorized access.
Restore affected services safely.
Assess notification and legal obligations.
Document the incident and corrective actions.
Incident response procedures and notification timelines must be finalized before production launch.

19. Security Implementation Priority
P0 — Mandatory Before MVP Launch
Supabase Auth integration.
Backend token verification.
Workspace RBAC.
PostgreSQL RLS.
Cross-workspace isolation tests.
Private Supabase Storage.
Secure upload validation.
Service-role key protection.
Worker authorization.
Safe error handling.
Audit logging for critical actions.
Secret management.
P1 — Before Advanced Intelligence Release
AI data minimization.
Prompt injection defenses.
Model artifact protection.
Advanced abuse prevention.
Resource quotas.
Enhanced monitoring.
Automated dependency security checks.
Retention and deletion automation.
P2 — Production Maturity
Advanced anomaly monitoring.
Centralized security event management.
Formal incident response exercises.
Regular penetration testing.
Extended security compliance controls.
Advanced administrative security workflows.

20. Security Acceptance Criteria
The security implementation is accepted when:
Every protected API verifies authentication.
Workspace roles are enforced server-side.
Cross-workspace access is blocked.
PostgreSQL RLS is enabled and tested on protected tables.
Storage buckets are private.
Signed URLs are temporary and authorization-controlled.
Original uploads are protected against modification.
Workers verify job and resource relationships.
Service-role credentials remain private.
AI processing follows data minimization and evidence validation.
Sensitive information is excluded from logs.
Dataset deletion handles storage and database cleanup.
Critical security tests pass.
Production deployment has no unresolved critical security vulnerabilities.

21. Final Security Principles
NeuralRetail will follow these principles throughout development:
Never trust the client.
Never trust an unverified identity.
Never trust a workspace ID without checking membership.
Never rely on frontend permissions alone.
Never expose service-role credentials.
Never make business data publicly accessible.
Never let workers execute unverified jobs.
Never send unnecessary sensitive data to AI providers.
Never fabricate analytics or predictive results.
Never deploy with known critical security failures.
Document Status: Draft v1.0 — Pending User Approval
Next Recommended Document: TESTING_AND_QUALITY_ASSURANCE.md

