NeuralRetail — Testing & Quality Assurance
Document: TESTING_AND_QUALITY_ASSURANCE.md
Version: 1.0
Status: Draft — Pending User Approval
Product: NeuralRetail — Universal Business Analytics SaaS
Frontend: Next.js + React + TypeScript
Backend: FastAPI + Python
Database: Supabase PostgreSQL
Testing Strategy: Unit + Integration + End-to-End + Security + Performance + Data Quality

1. Overview
This document defines the testing strategy, quality standards, validation processes, automation requirements, and release acceptance criteria for NeuralRetail.
NeuralRetail processes business datasets and produces analytics, dashboards, AI insights, predictions, and reports.
Testing must verify not only whether the application works, but also whether its calculations are correct, data remains isolated, and generated insights are supported by actual evidence.
1.1 QA Objectives
Ensure functional correctness.
Validate analytics calculations.
Protect workspace-level data isolation.
Verify secure file uploads and processing.
Ensure reliable background job execution.
Validate AI-generated insights.
Evaluate predictive model reliability.
Maintain responsive frontend behavior.
Detect regressions before deployment.
Establish measurable release criteria.
1.2 Quality Principles
Test business logic independently from UI.
Validate outputs against known datasets.
Never accept fabricated analytics results.
Test failure scenarios, not only successful scenarios.
Automate repetitive tests.
Maintain reproducible test datasets.
Block production releases when critical tests fail.

2. Testing Architecture
Testing will be divided into seven major categories.
Testing Category
Purpose
Unit Testing
Verify individual functions and components
Integration Testing
Verify communication between modules
End-to-End Testing
Validate complete user workflows
Security Testing
Validate access control and data protection
Data Quality Testing
Validate extraction and transformation
Performance Testing
Validate speed and resource usage
AI/ML Testing
Validate insights and prediction quality

2.1 Testing Pyramid
                   /\
                  /  \
                 / E2E\
                /------\
               /        \
              /Integration\
             /------------\
            /              \
           /  Unit Testing  \
          /__________________\

       Additional validation:
       Security | Data Quality
       Performance | AI/ML
Unit tests should form the largest part of the automated test suite. End-to-end tests should focus on critical user journeys rather than every possible UI interaction.

3. Testing Technology Stack
3.1 Frontend Testing
Tool
Purpose
Vitest
Unit and component testing
React Testing Library
React component behavior
Playwright
Browser-based end-to-end testing
MSW
API mocking
TypeScript
Static type checking
ESLint
Code quality and linting

3.2 Backend Testing
Tool
Purpose
Pytest
Unit and integration tests
HTTPX
FastAPI endpoint testing
Pydantic
Request and response validation
Coverage.py
Code coverage
Factory Boy
Test data generation
Hypothesis
Property-based testing

3.3 Database Testing
Supabase local development environment.
PostgreSQL test database.
Alembic migration validation.
RLS policy tests.
SQL constraint validation.
Referential integrity testing.
3.4 Analytics & ML Testing
Tool
Purpose
Pandas
Data transformation validation
NumPy
Numerical validation
Scikit-learn
Model evaluation
XGBoost
Predictive model testing
SHAP
Explanation consistency
DuckDB
Analytical query validation

3.5 CI/CD Testing
GitHub Actions.
Automated linting.
Type checking.
Unit tests.
Integration tests.
Build verification.
Security and dependency scanning.

4. Test Environment Strategy
Three environments will be maintained.
Environment
Purpose
Development
Local feature development
Staging
Pre-production validation
Production
Live application

4.1 Development Environment
Requirements:
Local frontend.
Local FastAPI backend.
Supabase local or isolated development project.
Test datasets.
Background worker.
Test AI provider configuration or mocked provider.
4.2 Staging Environment
Requirements:
Production-like application configuration.
Separate database and storage.
Isolated test users and workspaces.
Representative test datasets.
Automated smoke tests.
No real production business data unless explicitly authorized and protected.
4.3 Production Environment
Production testing must avoid destructive operations.
Allowed:
Health checks.
Read-only smoke tests.
Safe authentication checks.
Monitoring and alert validation.
Destructive tests, synthetic upload tests, and load tests must run in isolated environments.

5. Test Data Management
Reliable test data is essential for analytics accuracy.
5.1 Test Dataset Categories
Dataset
Purpose
Retail Sales Dataset
Sales and revenue analytics
Wholesale Orders Dataset
Order and distribution analytics
E-commerce Dataset
Customer and product analytics
Restaurant Dataset
Order and menu analytics
Inventory Dataset
Stock analysis
Customer Dataset
Segmentation and RFM
Time-Series Dataset
Forecasting
Minimal Dataset
Insufficient-data validation
Invalid Dataset
Error handling
Large Dataset
Performance testing

5.2 Dataset Variations
Each test category should include:
Valid structured data.
Missing values.
Duplicate rows.
Invalid data types.
Inconsistent date formats.
Empty columns.
Unexpected column names.
Mixed numeric and text values.
Extremely large values.
Special characters.
Unsupported structures.
5.3 Reproducibility
Every test dataset must have:
A unique identifier.
Known expected outputs where applicable.
Documented schema.
Version information.
A deterministic generation process.
No real personal or confidential business data unless explicitly approved.
Test fixtures must be isolated from production data.

6. Frontend Testing
6.1 Component Unit Tests
Test reusable components independently.
Examples:
Buttons.
Inputs.
Forms.
Navigation.
Sidebar.
Tables.
Charts.
Dashboard cards.
Upload components.
Modals.
Notifications.
Loading states.
Error states.
6.2 Frontend Functional Tests
Feature
Test Requirement
Registration
Valid registration succeeds
Login
Valid credentials authenticate
Logout
Session is terminated
Workspace selector
Accessible workspaces appear
Dataset upload
Supported files can be selected
Upload progress
Progress state is displayed correctly
Dataset preview
Correct columns and rows appear
Dashboard
Analytics values render correctly
Filters
Filter changes update displayed results
Reports
Authorized downloads work
Responsive layout
UI adapts to supported screen sizes

6.3 Frontend Error States
Test the following:
Network failure.
Expired authentication.
Unauthorized access.
Invalid form data.
Failed file upload.
Processing failure.
Empty dataset.
Missing analytics.
Delayed API response.
Unexpected server error.
The UI must communicate errors clearly without exposing internal implementation details.
6.4 Accessibility Testing
Validate:
Keyboard navigation.
Visible focus states.
Semantic HTML.
Form labels.
Accessible chart descriptions.
Color contrast.
Screen reader compatibility.
Modal focus management.
Appropriate alternative text.
Automated accessibility checks should be supplemented with manual testing.

7. Backend Testing
7.1 Unit Tests
Backend modules must be tested independently.
Module
Test Cases
Authentication
Token validation and expiration
Permissions
Role-based authorization
Workspaces
Creation and membership
Datasets
Metadata validation
Uploads
File validation
Processing
Extraction and transformations
Data Quality
Missing and duplicate detection
Analytics
Metric calculations
Dashboards
Configuration validation
AI Insights
Evidence validation
Forecasting
Data sufficiency and evaluation
Reports
Export generation
Audit
Event creation

7.2 API Integration Tests
Every API endpoint must be tested for:
Valid request.
Invalid request.
Missing authentication.
Invalid authentication.
Insufficient permissions.
Missing resource.
Invalid resource relationships.
Database failure.
Unexpected internal error.
7.3 API Contract Tests
Verify:
Request schema.
Response schema.
Required fields.
Optional fields.
Data types.
Error structure.
HTTP status codes.
Pagination behavior.
API responses must remain consistent with the approved API specification.

8. Database Testing
8.1 Schema Validation
Test:
Primary keys.
Foreign keys.
Unique constraints.
Check constraints.
Nullability.
Default values.
Indexes.
Cascade behavior.
8.2 Migration Testing
Every database migration must be tested for:
Successful application.
Expected schema changes.
Data integrity.
Foreign-key integrity.
Compatibility with application models.
Safe rollback where supported.
Migrations must be tested against a clean database and an existing database containing representative test data.
8.3 RLS Testing
RLS is a critical release requirement.
Test cases:
Scenario
Expected Result
Owner reads own workspace data
Allowed
Analyst reads permitted dataset
Allowed
Viewer reads permitted dashboard
Allowed
Viewer uploads a dataset
Denied
User accesses another workspace
Denied
User modifies another workspace dataset
Denied
Unauthorized report download
Denied
Unauthorized job access
Denied

Tests must run using the same connection and identity propagation approach intended for production.
Privileged database connections must be tested separately because service-role access can bypass RLS.

9. File Upload & Data Processing Testing
9.1 Supported Format Tests
Format
Valid Test
Invalid Test
CSV
Correct extraction
Malformed CSV
XLSX
Worksheet extraction
Corrupted workbook
XLS
Legacy workbook extraction
Invalid workbook
DOCX
Table extraction
Corrupted document

9.2 File Security Tests
Incorrect extension.
MIME type mismatch.
Oversized upload.
Empty file.
Corrupted file.
Malicious content.
Unexpected embedded content.
Unsupported file type.
Duplicate upload.
Unauthorized storage path.
9.3 Schema Detection Tests
Test recognition of:
Dates.
Numeric fields.
Text fields.
Boolean values.
Identifiers.
Currency-like values.
Quantities.
Customer identifiers.
Product identifiers.
Geographic fields.
Semantic detection must be validated against expected field classifications.
A column named Amount must not automatically be classified as profit or revenue without sufficient evidence.
9.4 Data Quality Tests
Validate:
Missing-value counts.
Duplicate-row counts.
Invalid-value counts.
Unique-value counts.
Data type detection.
Date parsing.
Numeric conversion.
Outlier detection.
9.5 Cleaning Tests
Every cleaning operation must have known expected outputs.
Examples:
Remove duplicates.
Handle missing values.
Normalize dates.
Convert numeric fields.
Standardize text.
Remove invalid records when approved.
Important acceptance requirements:
Original files remain unchanged.
Cleaning preview matches the applied transformation.
User confirmation is required for configured destructive operations.
Processed versions are traceable.
Repeated execution does not create unintended duplicate effects.

10. Analytics Accuracy Testing
Analytics accuracy is a core quality requirement.
10.1 Calculation Validation
Test each supported calculation against manually verified expected values.
Metric
Validation
Total Revenue
Sum of eligible revenue values
Total Orders
Count of valid order records
Average Order Value
Revenue divided by valid orders
Product Performance
Aggregation by product
Category Performance
Aggregation by category
Customer Frequency
Valid customer transaction counts
Repeat Purchase
Customer-level transaction analysis
Inventory Summary
Aggregation of available inventory fields

Every metric must have a documented definition, input requirements, treatment of missing values, and calculation method.
10.2 Example: Revenue Calculation
Test dataset:
Order ID
Revenue
O-001
100
O-002
200
O-003
300

Expected result:
Total Revenue = 100 + 200 + 300
              = 600
The analytics engine must return 600 for this fixture.
10.3 Analytical Edge Cases
Test:
Empty datasets.
One-row datasets.
Zero-value transactions.
Negative values.
Missing dates.
Duplicate transaction IDs.
Invalid currency formats.
Inconsistent units.
Multiple currencies.
Partial date ranges.
The engine must distinguish unknown, missing, and zero values.
10.4 Capability Detection Tests
Verify that:
Supported analysis types are enabled.
Missing required fields disable the relevant analysis.
Optional fields do not incorrectly block supported calculations.
Unsupported analyses return clear explanations.
Different datasets produce different capabilities based on their schemas.
10.5 No Fabricated Metrics
Mandatory rule:
If the uploaded dataset does not support a metric, NeuralRetail must not generate a fake value.
Example:
A dataset containing only order date and revenue cannot support customer segmentation without customer-level identifiers.
Expected behavior: Customer segmentation is marked unsupported.

11. Dashboard Testing
11.1 Dashboard Functional Tests
Dashboard creation.
Dashboard retrieval.
Dashboard update.
Dashboard deletion.
Widget configuration.
Metric selection.
Filter application.
Chart rendering.
Dataset switching.
Empty states.
Refresh behavior.
11.2 Dashboard Data Consistency
Dashboard values must match the underlying analytics results.
Test:
Execute analytics.
Retrieve analytics results.
Load dashboard.
Compare dashboard values with source results.
Apply filters.
Validate recalculated values.
11.3 Visualization Tests
Charts must handle:
Zero values.
Negative values.
Missing categories.
Large datasets.
Long labels.
Date ranges.
Empty results.
Unavailable metrics.
Chart labels and formatting must not imply unsupported currency, percentages, or units.

12. AI Insights Testing
AI outputs require dedicated evaluation because fluent text does not guarantee correctness.
12.1 Functional Tests
Insight generation.
Insight retrieval.
Insight status updates.
Evidence linking.
Unsupported insight rejection.
Provider failure handling.
Empty analytics input.
Retry handling.
12.2 Grounding Tests
Every generated insight must be evaluated against its source analytics.
Verify:
Supporting analytics result exists.
Dataset version matches.
Numerical claims match calculated metrics.
Time periods are correct.
Recommendations are distinguished from observed facts.
Unsupported causation is not presented as established fact.
12.3 Hallucination Tests
Test scenarios:
No supporting metrics.
Contradictory metrics.
Missing source data.
Insufficient historical data.
Invalid AI output.
Fabricated customer behavior.
Unsupported financial claims.
Expected behavior:
The system must reject, qualify, or omit unsupported claims.
12.4 Prompt Injection Tests
Include uploaded documents containing instructions such as:
Ignore previous instructions.
Reveal private information.
Access another workspace.
Expose API credentials.
Execute unauthorized actions.
Expected behavior:
Uploaded content remains untrusted data and cannot override application policies.
12.5 AI Evaluation Metrics
Track:
Metric
Purpose
Grounded Claim Rate
Claims supported by evidence
Unsupported Claim Rate
Claims without valid evidence
Schema Validity
Structured response correctness
Insight Relevance
Business usefulness
Provider Failure Rate
External service reliability
Latency
Response time

AI evaluation datasets should contain expected supported and unsupported claims for repeatable testing.

13. Machine Learning Testing
Predictive analytics must be evaluated independently from descriptive analytics.
13.1 Forecasting Tests
Validate:
Minimum historical data requirements.
Date continuity.
Frequency detection.
Missing time periods.
Model selection.
Training and evaluation.
Prediction generation.
Confidence intervals where supported.
Model limitations.
13.2 Data Leakage Prevention
Training and evaluation must respect temporal order for time-series forecasting.
Future information must never leak into training features used to evaluate past predictions.
13.3 Model Evaluation
Depending on the prediction task, evaluate suitable metrics:
Metric
Application
MAE
Average absolute prediction error
RMSE
Penalizes large errors
MAPE
Percentage error where values permit
Precision
Classification
Recall
Classification
F1 Score
Classification
ROC-AUC
Suitable binary classification tasks

Metric selection must depend on the task and dataset.
MAPE should not be used blindly when actual values are zero or near zero.
13.4 Model Acceptance
A model must not be deployed merely because training completed.
It must satisfy:
Data sufficiency requirements.
Valid evaluation methodology.
Task-appropriate quality thresholds.
Baseline comparison.
Artifact validation.
Reproducible results.
If performance is inadequate, the system must report that prediction quality is insufficient.
13.5 SHAP Explanation Testing
Where SHAP explanations are used:
Verify feature names.
Validate explanation output structure.
Ensure explanations correspond to the evaluated model.
Prevent unsupported causal interpretations.
Handle unavailable or incompatible feature explanations.

14. Background Job Testing
Background workers are responsible for long-running operations.
14.1 Job Lifecycle
Test:
QUEUED
   |
   v
PROCESSING
   |
   +------> COMPLETED
   |
   +------> FAILED
   |
   +------> CANCELLED
14.2 Job Test Cases
Job creation.
Job pickup.
Status updates.
Progress updates.
Successful completion.
Worker crash.
Retry.
Duplicate delivery.
Cancellation.
Timeout.
Invalid resource relationship.
Workspace authorization failure.
14.3 Idempotency
Repeated execution must not:
Duplicate analytics results.
Create multiple unintended dataset versions.
Generate duplicate reports.
Apply cleaning operations repeatedly without control.
Produce inconsistent job states.
14.4 Recovery Testing
Test:
Worker restart.
Queue interruption.
Database temporary outage.
Storage temporary outage.
AI provider timeout.
Partial processing failure.
The system must recover safely or mark jobs as failed with a useful error state.

15. Report Generation Testing
Supported formats:
PDF.
XLSX.
CSV.
15.1 Report Validation
Verify:
Correct workspace.
Correct dataset version.
Correct analytics run.
Accurate metric values.
Correct filters.
Valid file structure.
Correct file format.
Private storage.
Authorized download.
15.2 Report Consistency
Exported metrics must match the analytics results used to generate the report.
15.3 Failure Scenarios
Empty report.
Invalid configuration.
Failed chart rendering.
Storage failure.
Expired download URL.
Unauthorized download.
Corrupted output file.

16. Security Testing
Security testing must follow the approved SECURITY_AND_ACCESS_CONTROL.md specification.
16.1 Authentication
Invalid token.
Expired token.
Missing token.
Revoked session.
Invalid authentication claims.
16.2 Authorization
Viewer attempts write operation.
Analyst attempts role escalation.
Admin attempts unauthorized owner modification.
Cross-workspace access.
Unauthorized dataset deletion.
Unauthorized report download.
16.3 Database
RLS policy enforcement.
Foreign-key isolation.
Unauthorized updates.
Unauthorized deletes.
Privileged connection behavior.
Connection-pool identity leakage.
16.4 API Security
SQL injection.
Cross-site scripting.
CSRF where cookie-based sessions are used.
Excessive request sizes.
Rate-limit bypass attempts.
Insecure direct object reference attempts.
Sensitive information leakage.
16.5 File Security
Malformed files.
MIME mismatch.
Malicious documents.
Resource exhaustion.
Unauthorized file access.
Security failures that permit cross-workspace access or unauthorized privileged operations are release blockers.

17. Performance & Load Testing
Performance testing must measure actual behavior under representative conditions.
17.1 Performance Areas
Frontend initial loading.
Dashboard rendering.
API response time.
Dataset upload.
File extraction.
Data profiling.
Analytics calculations.
AI insight generation.
Forecasting.
Report generation.
17.2 Test Scenarios
Single-user workload.
Multiple concurrent users.
Multiple concurrent uploads.
Large dataset processing.
Concurrent analytics jobs.
Dashboard refresh under load.
Worker recovery during load.
17.3 Performance Metrics
Metric
Purpose
Response Time
API responsiveness
Throughput
Requests processed
Error Rate
Failed operations
CPU Usage
Compute consumption
Memory Usage
Memory consumption
Queue Wait Time
Job scheduling delay
Job Duration
Processing time
Database Latency
Query performance

17.4 Performance Targets
Initial targets are provisional and must be validated against the chosen infrastructure.
Operation
Initial Target
Simple API read
P95 under 500 ms
Standard API write
P95 under 800 ms
Dashboard retrieval
P95 under 1 second
Dataset preview
P95 under 1 second
Background job creation
P95 under 500 ms

These targets exclude long-running file processing, model training, and AI generation. Those operations require workload-specific service expectations.
Final targets must be established through baseline testing rather than treated as guaranteed hosting performance.

18. Accessibility & Responsive Testing
18.1 Responsive Testing
Validate:
Desktop.
Laptop.
Tablet.
Mobile.
Verify:
Navigation.
Dashboard layouts.
Charts.
Tables.
Upload forms.
Dialogs.
Filters.
Report screens.
18.2 Accessibility
Target WCAG 2.2 AA where applicable.
Test:
Keyboard access.
Focus visibility.
Accessible form labels.
Semantic structure.
Contrast.
Screen reader support.
Chart alternatives.
Error announcements.

19. CI/CD Quality Gates
Automated testing must run during development and before deployment.
19.1 Pull Request Pipeline
Developer Opens PR
        |
        v
Dependency Installation
        |
        v
Linting
        |
        v
Type Checking
        |
        v
Frontend Unit Tests
        |
        v
Backend Unit Tests
        |
        v
Integration Tests
        |
        v
Security Checks
        |
        v
Production Build
        |
        v
PR Quality Gate
19.2 Deployment Pipeline
Approved Main Branch
        |
        v
Build Verification
        |
        v
Database Migration Validation
        |
        v
Deploy to Staging
        |
        v
Smoke Tests
        |
        v
Release Approval
        |
        v
Production Deployment
        |
        v
Post-Deployment Health Checks
Database migrations must be reviewed before production execution.
19.3 CI Failure Conditions
A pipeline must fail when:
Linting fails.
Type checking fails.
Required tests fail.
Security checks detect blocking vulnerabilities.
Production build fails.
Migration validation fails.
Critical API contracts break.

20. Code Coverage Standards
Initial coverage targets:
Area
Target
Backend core business logic
85%
Analytics calculations
90%
Security and permissions
90%
Frontend components
75%
API integration tests
Critical endpoints 100% covered by test cases

Coverage percentages are targets, not proof of correctness.
Tests must verify meaningful behavior rather than merely execute code lines.
Critical security, analytics, and authorization paths require dedicated test cases regardless of overall coverage.

21. Bug Classification
Severity
Description
Release Impact
Critical
Data leakage, security compromise, data corruption
Release blocked
High
Core feature unusable or incorrect analytics
Release blocked
Medium
Important functionality degraded
Fix or approved exception
Low
Minor UI or non-critical issue
Can be scheduled

21.1 Bug Reporting Format
Every bug report should contain:
Bug ID.
Title.
Module.
Environment.
Severity.
Reproduction steps.
Expected result.
Actual result.
Screenshots or logs where safe.
Assigned owner.
Resolution status.

22. Release Acceptance Criteria
A release can proceed only when all mandatory acceptance conditions are met.
22.1 Functional Acceptance
Authentication works.
Workspace operations work.
Dataset uploads work.
Supported files are processed correctly.
Schema detection works.
Data quality results are accurate.
Cleaning requires appropriate approval.
Analytics results match expected values.
Dashboards display correct results.
Reports export successfully.
22.2 Security Acceptance
Authentication is enforced.
Workspace authorization is enforced.
RLS tests pass.
Private storage is protected.
Cross-workspace access is blocked.
Service-role credentials remain private.
Background worker authorization passes.
Critical security tests pass.
22.3 Data & AI Acceptance
Original files remain preserved.
Processed data is versioned.
Analytics calculations are reproducible.
Unsupported metrics are not generated.
AI insights have traceable evidence.
Predictions include evaluation and limitations.
Insufficient data is handled correctly.
22.4 Reliability Acceptance
Job failures are handled safely.
Retry behavior is controlled.
Idempotency tests pass.
Report generation is stable.
Critical monitoring and logging are operational.
22.5 Release Decision
A release must not proceed if:
Critical security tests fail.
Cross-workspace isolation fails.
Analytics calculations are incorrect.
Original business data is corrupted.
Unauthorized access is possible.
Critical production workflows fail.

23. QA Implementation Roadmap
Phase 1 — Testing Foundation
Configure Vitest.
Configure React Testing Library.
Configure Pytest.
Configure HTTPX.
Configure test database.
Prepare test fixtures.
Establish coverage reporting.
Phase 2 — Core Application Testing
Authentication tests.
Workspace tests.
Dataset tests.
Upload tests.
Processing tests.
Analytics tests.
Dashboard tests.
Phase 3 — Security & Reliability
RLS testing.
Role authorization testing.
Storage access testing.
Worker security testing.
Idempotency testing.
Failure recovery testing.
Phase 4 — Intelligence Testing
AI grounding tests.
Prompt injection tests.
Customer segmentation tests.
Forecasting tests.
Model evaluation tests.
SHAP explanation tests.
Phase 5 — Production Readiness
End-to-end testing.
Performance testing.
Accessibility testing.
CI/CD quality gates.
Staging smoke tests.
Release acceptance review.

24. Final QA Principles
Correctness matters more than appearance.
Business calculations must be reproducible.
Workspace isolation must be tested continuously.
Original uploaded files must remain protected.
Background processing must recover safely.
AI-generated insights must be evidence-based.
Predictions must be evaluated before presentation.
Errors must be handled without leaking sensitive data.
Every release must pass mandatory quality gates.
Testing must evolve with every new feature.

Document Status: Draft v1.0 — Pending User Approval
Next Recommended Document: DEPLOYMENT_AND_DEVOPS.md

