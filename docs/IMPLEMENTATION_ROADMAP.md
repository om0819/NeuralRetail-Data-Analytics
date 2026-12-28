IMPLEMENTATION_ROADMAP.md
Project: NeuralRetail
Product Vision: Universal Business Analytics SaaS
Document Version: 1.0
Status: Draft — Awaiting Approval
Category: Product Development & Execution Planning

1. Purpose
This document defines the complete implementation roadmap for NeuralRetail, from initial repository setup to MVP launch and future SaaS expansion.
It establishes:
Development phases and their sequence.
Feature implementation priorities.
Technical dependencies.
Milestones and deliverables.
Acceptance criteria for each phase.
Testing and release checkpoints.
Development sequencing.
MVP completion criteria.
Post-MVP expansion strategy.
The roadmap will serve as the primary execution reference during development.
2. Product Development Strategy
NeuralRetail will be developed using an incremental, milestone-driven approach.
The development strategy follows five principles:
Build the foundation before advanced features.
Complete one functional module at a time.
Test every major workflow before moving forward.
Keep the MVP focused on reliable business analytics.
Introduce advanced AI and ML features only after the underlying data pipeline is reliable.
Development Philosophy
Foundation
    |
    v
Authentication & Workspaces
    |
    v
Data Upload & Management
    |
    v
Data Processing Engine
    |
    v
Universal Analytics Engine
    |
    v
Dynamic Dashboards
    |
    v
AI Insights & Intelligence
    |
    v
Reports & Export
    |
    v
Production Readiness
    |
    v
MVP Launch
Advanced features will be developed on top of verified core functionality.
3. Overall Development Phases
Phase
Name
Priority
0
Project Foundation & Repository Setup
P0
1
Authentication & Workspace Management
P0
2
Dataset Upload & Management
P0
3
Data Processing & Quality Engine
P0
4
Universal Analytics Engine
P0
5
Dashboard & Visualization
P0
6
AI Insights & Customer Intelligence
P1
7
Predictive Analytics & Anomaly Detection
P1
8
Reports & Export System
P1
9
Security, Testing & Production Readiness
P0
10
MVP Launch
P0
11
SaaS Expansion & Advanced Features
P2


PHASE 0 — Project Foundation & Repository Setup
Priority: P0
Objective: Establish the technical foundation before implementing product features.
0.1 Repository Setup
Create a completely new NeuralRetail repository.
Keep the existing NeuralRetail repository untouched.
Establish the approved folder structure.
Configure .gitignore.
Add README.md.
Add documentation directory.
Configure branch strategy.
0.2 Frontend Foundation
Initialize:
Next.js.
React.
TypeScript.
Tailwind CSS.
shadcn/ui.
Recharts.
TanStack Query.
React Hook Form.
Zod.
Lucide icons.
Create initial structure:
frontend/
├── app/
├── components/
├── hooks/
├── lib/
├── services/
├── types/
└── public/
0.3 Backend Foundation
Initialize:
Python environment.
FastAPI.
Pydantic.
SQLAlchemy.
Alembic.
Pytest.
HTTPX.
Create:
backend/
├── app/
│   ├── api/
│   ├── core/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   └── modules/
├── migrations/
├── workers/
├── tests/
└── requirements/
0.4 Infrastructure Foundation
Configure Docker.
Configure Docker Compose.
Configure local environment variables.
Configure Supabase development project.
Establish frontend-backend connectivity.
Configure initial CI pipeline.
Deliverables
New GitHub repository.
Working frontend application.
Working FastAPI application.
Local development environment.
Initial Docker configuration.
Initial CI workflow.
Completion Criteria
Frontend starts successfully.
Backend starts successfully.
API documentation is accessible.
Environment configuration works.
Basic CI checks pass.

PHASE 1 — Authentication & Workspace Management
Priority: P0
Objective: Establish secure user identity and multi-tenant workspace functionality.
1.1 Authentication
Implement:
User registration.
User login.
Logout.
Session management.
Password recovery.
Authentication state.
Protected routes.
Supabase Auth will provide the authentication foundation.
1.2 User Profile
Implement:
User profile.
Full name.
Profile image.
Account settings.
Profile updates.
1.3 Workspace Management
Implement:
Create workspace.
Workspace listing.
Workspace switching.
Workspace settings.
Workspace deletion workflow.
1.4 Role-Based Access Control
Implement roles:
Role
Access
Owner
Full workspace control
Admin
Workspace administration
Analyst
Analytics and dataset operations
Viewer
Read-only access

1.5 Security
Verify Supabase JWT tokens.
Enforce workspace membership.
Implement PostgreSQL RLS policies.
Test cross-workspace access restrictions.
Validate API authorization.
Deliverables
Authentication module.
User profile module.
Workspace management.
Role-based access.
Protected application routes.
Completion Criteria
A user must be able to register, log in, create a workspace, and access only authorized workspace resources.

PHASE 2 — Dataset Upload & Management
Priority: P0
Objective: Allow businesses to upload and manage their business datasets.
2.1 Supported File Formats
Initial support:
CSV.
XLSX.
XLS.
DOCX.
DOCX support will focus on recognizable structured business data, especially tables.
2.2 Upload Interface
Develop:
Drag-and-drop upload.
File selection.
Upload progress.
File size validation.
File type validation.
Upload error handling.
Upload history.
2.3 Dataset Management
Implement:
Dataset listing.
Dataset details.
Dataset deletion.
Dataset versioning.
Upload metadata.
Processing status.
2.4 Dataset Preview
Display:
Column names.
Sample records.
Row count.
Column count.
File format.
Upload date.
Initial schema information.
2.5 Storage Integration
Integrate private Supabase Storage.
Store original files.
Generate controlled upload URLs.
Verify upload ownership.
Maintain storage metadata.
Deliverables
Upload interface.
Dataset management APIs.
Private file storage integration.
Dataset preview.
Dataset version management.
Completion Criteria
A user can upload a supported dataset, view its metadata and preview its contents without exposing the original file publicly.

PHASE 3 — Data Processing & Quality Engine
Priority: P0
Objective: Convert uploaded business files into validated and analytics-ready datasets.
This phase is one of the most important parts of NeuralRetail.
3.1 File Extraction
Implement extraction using:
Format
Processing Technology
CSV
Pandas
XLSX
OpenPyXL + Pandas
XLS
OpenPyXL-compatible conversion or appropriate legacy reader
DOCX
python-docx

Unsupported or unreadable documents must produce meaningful errors.
3.2 Automatic Schema Detection
Detect:
Column names.
Data types.
Date columns.
Numeric columns.
Categorical columns.
Identifier columns.
Potential business fields.
Example:
order_id       → Identifier
order_date     → Date
customer_name  → Customer
product_name   → Product
quantity       → Numeric
unit_price     → Currency
revenue        → Currency
region         → Geography
Semantic classification must be treated as a detection result, not guaranteed truth.
3.3 Data Profiling
Calculate:
Total records.
Missing values.
Duplicate records.
Unique values.
Minimum and maximum values.
Numeric distributions.
Column-level summaries.
3.4 Data Quality Engine
Detect:
Missing values.
Invalid dates.
Invalid numeric values.
Duplicate records.
Inconsistent categories.
Invalid identifiers.
Potential outliers.
3.5 Cleaning Workflow
Implement:
Detect data issues.
Show quality summary.
Suggest cleaning actions.
Allow user review.
Generate cleaning preview.
Apply approved transformations.
Preserve original source data.
Store processed dataset version.
3.6 Processed Storage
Use:
Parquet for normalized analytical datasets.
JSONB for schema and quality metadata.
Supabase Storage for private processed files.
Deliverables
File extraction engine.
Schema detection.
Data profiling.
Quality analysis.
Cleaning preview.
Cleaning application.
Versioned processed datasets.
Completion Criteria
The platform must reliably convert supported input files into validated analytical datasets while preserving original files and documenting transformations.

PHASE 4 — Universal Analytics Engine
Priority: P0
Objective: Generate business analytics dynamically from available dataset fields.
This is the core product engine.
4.1 Analytics Capability Detection
Before generating analytics, the system must determine which metrics are supported by the dataset.
Example:
Available Fields
Possible Analysis
Order Date + Revenue
Revenue trends
Order ID + Revenue
Order and sales summaries
Customer ID + Order Date
Customer activity
Product + Quantity
Product performance
Region + Revenue
Regional performance
Cost + Revenue
Profit analysis
Inventory + Quantity Sold
Inventory analysis

Missing fields must not be silently fabricated.
4.2 Analytics Registry
Create a metadata-driven analytics registry.
Each analysis definition should include:
Analysis identifier.
Required fields.
Optional fields.
Field types.
Calculation method.
Output schema.
Validation rules.
Supported business categories.
4.3 Core Analytics Modules
Sales Analytics
Total sales.
Sales trends.
Order count.
Average order value where supported.
Period-wise performance.
Revenue Analytics
Total revenue.
Revenue growth where comparison periods exist.
Revenue trends.
Revenue contribution.
Product Analytics
Best-performing products.
Product contribution.
Quantity sold.
Category performance.
Customer Analytics
Customer count.
Repeat customers.
Purchase frequency.
Customer contribution.
Geographical Analytics
Regional sales.
Revenue distribution.
Location-based comparisons.
Profit Analytics
Gross profit.
Profit margin.
Cost analysis.
Profit calculations must only be enabled when suitable cost and revenue fields are available.
Inventory Analytics
Stock levels.
Inventory movement.
Stock turnover where sufficient fields exist.
Potential stock-out indicators.
4.4 Business Type Adaptation
Support different business contexts:
Retail.
Wholesale.
E-commerce.
Restaurants.
Distribution.
Other businesses with compatible structured data.
The analytics engine must be driven by data capabilities rather than forcing every business into the same predefined schema.
4.5 Analytics Execution
Create analytics run.
Validate input dataset version.
Select supported analyses.
Calculate metrics.
Store results.
Store evidence and metadata.
Track execution status.
Deliverables
Analytics registry.
Capability detection.
Metric calculation engine.
Sales and revenue analytics.
Product and customer analytics.
Geography and inventory analytics where supported.
Analytics result storage.
Completion Criteria
A dataset with known expected results must produce accurate metrics, and unsupported metrics must be excluded with clear explanations.

PHASE 5 — Dynamic Dashboard & Visualization
Priority: P0
Objective: Present analytics in an interactive and understandable interface.
5.1 Dashboard Layout
Create:
Dashboard overview.
KPI cards.
Charts.
Tables.
Trend visualizations.
Category breakdowns.
Dataset information.
Data quality indicators.
5.2 Chart Types
Use Recharts for:
Line charts.
Bar charts.
Area charts.
Pie charts.
Donut charts.
Scatter plots where appropriate.
5.3 Dynamic Visualization
The dashboard should:
Render widgets based on available analytics.
Hide unsupported metrics.
Handle empty data.
Display missing-data warnings.
Support time-based filters where available.
Support category filters.
Support dataset selection.
5.4 Dashboard Management
Implement:
Dashboard creation.
Dashboard naming.
Dashboard saving.
Widget configuration.
Dashboard refresh.
Layout configuration.
5.5 User Experience
Responsive design.
Loading states.
Empty states.
Error states.
Accessible charts.
Clear metric descriptions.
Deliverables
Main analytics dashboard.
KPI cards.
Dynamic chart rendering.
Filters.
Dashboard persistence.
Responsive dashboard interface.
Completion Criteria
A user can upload a dataset, process it, and see a dashboard containing only analytics supported by that dataset.

PHASE 6 — AI Insights & Customer Intelligence
Priority: P1
Objective: Add intelligent business interpretation and customer analysis.
6.1 AI Insight Engine
The AI layer will interpret deterministic analytics rather than independently inventing business metrics.
Implement:
Performance summaries.
Positive trends.
Negative trends.
Unusual changes.
Business opportunities.
Data-backed recommendations.
6.2 Evidence-Based AI
Every insight should have:
Insight title.
Description.
Supporting metrics.
Dataset reference.
Analytics run reference.
Confidence information where meaningful.
The system must distinguish observed facts from suggestions and uncertain interpretations.
6.3 Customer Intelligence
Implement:
RFM analysis.
Customer segmentation.
Repeat purchase analysis.
Customer purchase frequency.
Customer contribution.
Customer lifetime value estimates where data supports them.
6.4 Segmentation
Potential customer segments:
Champions.
Loyal customers.
Potential loyalists.
New customers.
At-risk customers.
Lost customers.
Segment definitions must be transparent and configurable.
Deliverables
AI insight generation.
Evidence validation.
Customer analytics.
RFM engine.
Customer segmentation.
Customer intelligence dashboard.
Completion Criteria
AI-generated business interpretations must be traceable to actual analytics results, and customer segmentation must be reproducible from the source dataset.

PHASE 7 — Predictive Analytics & Anomaly Detection
Priority: P1
Objective: Introduce predictive capabilities when sufficient historical data exists.
7.1 Forecasting
Potential capabilities:
Sales forecasting.
Revenue forecasting.
Demand forecasting.
Inventory demand estimation.
Customer churn risk estimation.
7.2 Model Selection
Use suitable approaches from:
Statistical forecasting.
Scikit-learn.
XGBoost.
Model selection must depend on the dataset, prediction objective, and evaluation results.
7.3 Data Sufficiency
Before model training:
Validate required fields.
Check historical coverage.
Check missing values.
Validate chronological order.
Detect insufficient observations.
Prevent temporal data leakage.
If the dataset is insufficient, explain why forecasting is unavailable.
7.4 Model Evaluation
Track suitable metrics such as:
MAE.
RMSE.
MAPE where mathematically appropriate.
R² for suitable regression tasks.
Use time-aware validation for forecasting.
7.5 Explainability
Use SHAP where suitable to explain model predictions and feature contributions.
7.6 Anomaly Detection
Detect potential anomalies in:
Sales.
Revenue.
Orders.
Product demand.
Inventory movement.
Deliverables
Forecasting engine.
Model evaluation.
Prediction storage.
Anomaly detection.
Model explainability.
Prediction interface.
Completion Criteria
Predictions must include relevant evaluation information and must not be presented as reliable when data quality or historical coverage is insufficient.

PHASE 8 — Reports & Export System
Priority: P1
Objective: Allow users to export business analytics and reports.
8.1 Supported Formats
PDF.
Excel.
CSV.
8.2 Report Types
Business overview.
Sales report.
Revenue report.
Product performance.
Customer analysis.
Inventory report.
Forecast report.
AI insights report.
Only supported sections should appear in generated reports.
8.3 Report Generation
Workflow:
User selects report type.
Backend validates access.
Report configuration is prepared.
Background worker generates the report.
File is stored privately.
Report status is updated.
User receives a controlled download URL.
8.4 Report Management
Report history.
Download.
Delete.
Generation status.
Error handling.
Deliverables
PDF generation.
Excel export.
CSV export.
Background report processing.
Secure downloads.
Completion Criteria
Users can generate and securely download reports from their authorized analytics results.

PHASE 9 — Security, Testing & Production Readiness
Priority: P0
Objective: Validate the complete product before production launch.
This phase is not limited to the end of development. Security and testing must happen continuously throughout all previous phases.
9.1 Functional Testing
Validate:
Authentication.
Workspaces.
Dataset upload.
Dataset processing.
Analytics.
Dashboards.
AI insights.
Forecasting.
Reports.
9.2 Data Accuracy Testing
Use controlled datasets with known expected results.
Verify:
Calculations.
Data cleaning.
Aggregations.
Customer segmentation.
Forecasting evaluation.
Report consistency.
9.3 Security Testing
Verify:
JWT authentication.
Workspace isolation.
RLS policies.
Storage permissions.
API authorization.
Upload security.
Secret management.
AI prompt injection defenses.
9.4 Performance Testing
Evaluate:
API response times.
Dashboard rendering.
Dataset preview.
Processing duration.
Worker concurrency.
Database performance.
9.5 Reliability Testing
Test:
Failed uploads.
Interrupted jobs.
Retry mechanisms.
Duplicate job requests.
Worker restarts.
Storage failures.
Database connectivity failures.
9.6 Deployment Validation
Staging deployment.
Production configuration.
Migration verification.
Backup validation.
Monitoring.
Smoke testing.
Rollback procedure.
Deliverables
Complete test suite.
Security validation.
Performance report.
Production deployment configuration.
Release checklist.
Completion Criteria
All critical user journeys pass, no unresolved critical security issues remain, and deployment/recovery procedures have been validated.

PHASE 10 — MVP Launch
Priority: P0
Objective: Release the first usable version of NeuralRetail.
MVP Feature Set
The MVP must include:
User registration and login.
Workspace creation.
Secure workspace access.
CSV and Excel uploads.
DOCX structured-table support.
Dataset preview.
Schema detection.
Data quality analysis.
User-approved cleaning.
Dataset versioning.
Universal analytics engine.
Dynamic dashboards.
Evidence-based AI insights.
Basic customer intelligence where supported.
PDF, Excel, and CSV exports.
Production monitoring and security controls.
Forecasting and advanced anomaly detection can follow as a subsequent release if they are not ready for a reliable MVP.
MVP Launch Checklist
Core features operational.
Critical tests passing.
Workspace isolation verified.
Secure file storage verified.
Analytics accuracy validated.
AI evidence checks operational.
Reports generated successfully.
Production deployment completed.
Backup and recovery procedures tested.
Monitoring and alerting configured.
Documentation updated.
MVP Success Definition
A business user should be able to:
Register → Create Workspace → Upload Data → Preview → Validate → Clean → Analyze → View Dashboard → Understand Insights → Export Report.
This complete workflow is the primary MVP success criterion.

PHASE 11 — SaaS Expansion & Advanced Features
Priority: P2
Objective: Expand NeuralRetail into a more complete commercial analytics platform.
11.1 Collaboration
Workspace invitations.
Team collaboration.
Advanced role management.
Shared dashboards.
Activity history.
11.2 Subscription & Billing
Subscription plans.
Usage limits.
Billing integration.
Payment history.
Plan upgrades and downgrades.
Usage-based restrictions.
11.3 Advanced Analytics
Advanced customer lifetime value.
Cohort analysis.
Retention analysis.
Advanced segmentation.
Cross-dataset analytics.
Custom metrics.
11.4 Advanced AI
Natural-language analytics queries.
Conversational business assistant.
Automated report summaries.
Context-aware recommendations.
Business-specific insight templates.
11.5 Enterprise Capabilities
Advanced workspace controls.
Audit and compliance features.
Extended data retention.
Enterprise access management.
Advanced monitoring.
11.6 Scalability
Worker autoscaling.
Advanced queue management.
Caching.
Query optimization.
Infrastructure as Code.
Service separation where justified.

4. Feature Priority Matrix
Feature
Priority
Target Phase
Authentication
P0
1
Workspaces
P0
1
Dataset upload
P0
2
Dataset preview
P0
2
Schema detection
P0
3
Data quality
P0
3
Data cleaning
P0
3
Analytics engine
P0
4
Dynamic dashboard
P0
5
AI insights
P1
6
RFM segmentation
P1
6
Forecasting
P1
7
Anomaly detection
P1
7
Report export
P1
8
Production readiness
P0
9
MVP release
P0
10
Billing
P2
11
Collaboration
P2
11
Natural-language analytics
P2
11

5. Critical Dependencies
The following dependencies must be respected:
Feature
Depends On
Workspace security
Authentication + database policies
Dataset upload
Authentication + private storage
Dataset preview
File extraction
Schema detection
File extraction
Data cleaning
Profiling + quality detection
Analytics engine
Processed datasets + semantic schema
Dynamic dashboards
Analytics results
AI insights
Verified analytics results
Customer intelligence
Customer and transaction fields
Forecasting
Historical data + feature validation
Anomaly detection
Validated analytical data
Reports
Analytics results + report generation
Production launch
Security + testing + deployment readiness

Critical Path
The primary critical path is:
Repository Setup
      |
      v
Authentication
      |
      v
Dataset Upload
      |
      v
Data Processing
      |
      v
Analytics Engine
      |
      v
Dynamic Dashboard
      |
      v
Testing & Production
      |
      v
MVP Launch
AI, forecasting, and advanced customer intelligence can be developed after their underlying data capabilities are available.
6. Development Workflow
Every feature should follow the same implementation cycle:
Requirement
    |
    v
Technical Design
    |
    v
Database Changes
    |
    v
Backend Implementation
    |
    v
Backend Tests
    |
    v
Frontend Implementation
    |
    v
Integration Testing
    |
    v
Security Validation
    |
    v
Review & Approval
    |
    v
Merge
For features that are primarily frontend or infrastructure work, the order may be adapted while preserving dependencies and quality gates.
7. Milestone Management
Each phase should produce a measurable milestone.
Milestone
Expected Outcome
M0
Development environment ready
M1
Authentication and workspace system ready
M2
Dataset upload and preview working
M3
Data processing pipeline working
M4
Core analytics engine working
M5
Dynamic dashboard working
M6
AI and customer intelligence working
M7
Predictive capabilities working
M8
Reports and exports working
M9
Production readiness achieved
M10
MVP launched

A milestone is complete only after its acceptance criteria and relevant tests pass.
8. Progress Tracking
Development progress should be tracked at three levels:
Phase Level
Not Started.
In Progress.
Blocked.
Testing.
Completed.
Task Level
Task owner.
Priority.
Dependencies.
Estimated effort.
Actual status.
Test status.
Release Level
Release version.
Included features.
Known issues.
Deployment status.
Rollback reference.
A Project Tracker may be introduced later to manage this information.
9. Scope Protection
To avoid unnecessary complexity during MVP development:
Do not introduce microservices prematurely.
Do not build every business-specific feature separately.
Do not generate analytics unsupported by available fields.
Do not build subscription billing before the core analytics workflow is stable.
Do not introduce complex collaboration features before workspace fundamentals are complete.
Do not add advanced AI features before evidence-backed analytics is reliable.
Do not change the approved stack without reviewing the technical impact.
10. Definition of Done
A feature is considered complete only when:
Requirements are implemented.
Relevant backend/frontend changes are complete.
Database changes are migrated where applicable.
Authorization is enforced.
Unit tests pass.
Integration tests pass where applicable.
Error and empty states are handled.
Documentation is updated.
CI quality gates pass.
The feature has been reviewed and accepted.
11. Final Implementation Strategy
NeuralRetail will be built in this order:
Foundation → Identity → Data → Processing → Analytics → Visualization → Intelligence → Reporting → Production → Expansion.
The first major objective is not to build the largest number of features. It is to deliver one complete and reliable analytics workflow that a real business user can use successfully.

Document Status
IMPLEMENTATION_ROADMAP.md v1.0 — Draft, awaiting approval.
This roadmap is a proposed execution plan. It does not indicate that any phase has already been implemented or deployed.


