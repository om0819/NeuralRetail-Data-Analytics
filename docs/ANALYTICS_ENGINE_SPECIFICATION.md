ANALYTICS_ENGINE_SPECIFICATION.md
Project: NeuralRetail
Document Version: 1.0
Status: Draft — Pending Approval
Document Type: Technical Specification

1. Purpose
The Analytics Engine transforms validated and processed datasets into reliable, structured, and actionable business analytics.
It must support different business types and data structures without depending on one fixed industry schema.
The engine must:
Discover available analytical dimensions from uploaded datasets.
Identify suitable KPIs and metrics.
Execute deterministic calculations.
Generate visualizations based on available data.
Detect trends, patterns, and anomalies where supported.
Provide evidence-grounded AI interpretations.
Support dashboard generation and report exports.
Prevent unsupported or fabricated analytical results.
2. Core Design Principles
Data-driven analytics: Analytics must depend on actual dataset contents.
Schema independence: The engine must not assume every dataset contains identical columns.
Deterministic calculations: Numerical metrics must be calculated by the analytics engine, not invented by an LLM.
Evidence traceability: Every result must be traceable to a dataset version, calculation, and relevant source columns.
Graceful degradation: Missing data must reduce available analytics, not generate artificial values.
Extensibility: New analytical modules must be registerable without rewriting the core engine.
Tenant isolation: Every analytics operation must respect workspace authorization.
3. System Architecture
The Analytics Engine will operate as a modular subsystem inside the backend.
3.1 Main Components
Component
Responsibility
Dataset Analyzer
Understand available columns and data types
Semantic Mapper
Map columns to analytical concepts
Analytics Registry
Maintain available metrics and analytical modules
Metric Calculator
Execute deterministic calculations
Dimension Analyzer
Analyze categories, dates, and segments
Trend Analyzer
Identify historical patterns
Comparison Engine
Compare periods, categories, or segments
Anomaly Detector
Identify unusual observations
Insight Generator
Produce evidence-grounded explanations
Visualization Recommender
Recommend appropriate chart types
Result Validator
Validate analytical output

3.2 Processing Flow
Dataset Version
→ Dataset Metadata Retrieval
→ Schema and Semantic Analysis
→ Analytics Capability Detection
→ Metric and Dimension Selection
→ Calculation Execution
→ Result Validation
→ Insight Generation
→ Visualization Recommendation
→ Persisted Analytics Results
4. Dataset Understanding and Semantic Mapping
4.1 Input
The engine receives:
Dataset ID
Dataset version ID
Workspace ID
Processed data location
Column metadata
Data profiling results
Data quality report
Only successfully processed dataset versions can enter the normal analytics pipeline.
4.2 Column Classification
The engine should identify possible semantic types:
Semantic Type
Examples
Date / Time
order_date, transaction_date
Monetary
revenue, amount, price
Quantity
units_sold, stock_quantity
Identifier
customer_id, order_id
Category
product_category, region
Status
order_status, payment_status
Percentage
discount_rate, margin_percentage
Duration
delivery_days
Geographic
city, state, country
Text
feedback, description

Classification must consider column names, detected data types, sample values, and profiling information.
Semantic mapping is probabilistic. The system must preserve the original column name and record mapping confidence.
4.3 Mapping Confidence
High confidence: Mapping can be used automatically when the operation is safe.
Medium confidence: Mapping should be flagged for user confirmation where interpretation materially affects results.
Low confidence: Do not use the mapping for business-critical calculations without confirmation.
The engine must not assume that a column named amount always means revenue or that quantity always means units sold.
5. Analytics Capability Detection
The engine must determine which analytics are possible for each dataset.
5.1 Capability Categories
A. Descriptive Analytics
Row and record counts
Distinct values
Missing value statistics
Sum, average, median, minimum, maximum
Distribution analysis
B. Time-Based Analytics
Daily, weekly, monthly, and yearly aggregation
Period-over-period comparison
Growth and decline
Seasonality exploration where sufficient history exists
C. Category Analytics
Category-wise totals
Top and bottom categories
Contribution percentages
Segment comparisons
D. Relationship Analytics
Correlation analysis for suitable numerical variables
Relationship exploration
Cross-dimensional analysis
E. Business Analytics
Revenue analysis
Sales volume analysis
Average order value
Customer activity
Product performance
Inventory movement
Delivery performance
Business-specific metrics must only be enabled when their required fields and semantic meanings are sufficiently established.
5.2 Capability Evaluation
Each analytical capability must have:
Required columns
Optional columns
Semantic requirements
Minimum data requirements
Calculation definition
Validation rules
Output schema
Supported visualizations
The capability detector returns available, unavailable, or requires-confirmation status.
6. Metric Definition and Calculation
Every metric must have a formal definition.
6.1 Metric Metadata
Each metric definition should include:
metric_key
display_name
description
category
required_fields
calculation_type
aggregation_method
unit
formatting_rule
validation_rule
supported_dimensions
6.2 Example Metrics
Metric
Calculation
Requirement
Total Revenue
Sum of validated revenue values
Revenue field
Total Orders
Count of distinct order IDs
Order identifier
Average Order Value
Revenue / valid order count
Revenue and order identifier
Units Sold
Sum of validated quantities
Quantity field
Average Selling Price
Revenue / units sold
Revenue and quantity
Customer Count
Count of distinct customer IDs
Customer identifier
Return Rate
Returned orders / eligible orders × 100
Reliable return status and order identifiers
Gross Margin
Revenue minus cost of goods sold
Revenue and validated cost data

The examples above are candidate metric definitions. They must not be activated when required semantic conditions are missing.
6.3 Calculation Rules
Use appropriate decimal precision.
Avoid division by zero.
Handle null values according to each metric's explicit policy.
Preserve units and currencies.
Do not combine incompatible currencies.
Distinguish zero from missing values.
Record filters and aggregation logic.
Ensure calculations are reproducible.
7. Analytical Dimensions and Filtering
Supported dimensions may include:
Date and time
Product
Customer
Category
Location
Supplier
Order status
Payment status
Custom categorical fields
The engine must support:
Dimension-based grouping
Multiple filters
Date-range filtering
Sorting
Pagination for large result sets
Drill-down into supported dimensions
Filtering must be applied consistently across metrics, charts, and associated insights.
8. Time-Series Analytics
Time-series analysis is available only when the dataset contains a valid date/time field and adequate observations.
8.1 Supported Operations
Time-based aggregation
Trend direction
Period comparison
Growth rate
Rolling averages
Seasonal pattern exploration
8.2 Validation
Before calculating time-series metrics, verify:
Date parsing validity
Date coverage
Duplicate timestamps or records
Missing time periods
Data frequency
Sufficient historical observations
A partial or incomplete period must not be compared as though it were a complete period without an explicit adjustment.
9. Anomaly Detection
Anomaly detection identifies observations that differ substantially from expected patterns.
Potential methods:
Statistical thresholds
Interquartile range
Z-score
Rolling-window deviation
Isolation Forest for suitable datasets
The selected method must depend on dataset size, distribution, and analytical context.
Every anomaly result should contain:
Observation or affected period
Metric or variable
Observed value
Expected range or comparison baseline
Detection method
Severity or score
Explanation
Relevant dataset version
An anomaly is not automatically an error, fraud, or business problem. The interface must communicate this distinction.
10. AI-Powered Analytical Insights
10.1 Architecture
The AI layer interprets validated analytical results. It does not replace the calculation engine.
Flow:
Validated Analytics Results
→ Evidence Selection
→ Structured AI Context
→ LLM Provider Adapter
→ Insight Generation
→ Evidence Validation
→ Persisted Insight
10.2 Insight Categories
Performance Summary
Growth and Decline
Category Performance
Customer Patterns
Product Performance
Operational Issues
Anomaly Explanation
Opportunities and Recommendations
Only applicable categories should be generated.
10.3 Evidence Requirements
Every quantitative insight must reference supporting analytical evidence.
An insight should contain:
insight_type
title
summary
observation
supporting_metrics
supporting_dimensions
dataset_version_id
confidence
recommendation
generated_at
The system must reject or flag insights that:
Reference nonexistent metrics.
Contain unsupported numerical claims.
Misrepresent correlation as causation.
Ignore relevant data limitations.
Recommend actions based on insufficient evidence.
AI-generated recommendations must be presented as suggestions, not guaranteed outcomes.
11. Visualization Recommendation Engine
The engine should recommend visualizations based on data structure and analytical intent.
Analytical Purpose
Recommended Chart
Trend over time
Line Chart
Category comparison
Bar Chart
Contribution to total
Pie / Donut Chart
Distribution
Histogram
Relationship
Scatter Plot
Single KPI
KPI Card
Multiple metrics
Grouped Bar Chart
Geographical analysis
Map, when geographic data is reliable

Visualization selection must consider:
Number of categories
Data volume
Metric type
Dimension type
Missing values
Readability
The frontend must support empty, loading, error, and insufficient-data states.
12. Forecasting Integration
Forecasting is a separate intelligence capability that consumes validated time-series analytics.
Potential forecasting methods:
Moving Average
Exponential Smoothing
Statistical forecasting
Scikit-learn or XGBoost-based models where appropriate
Before forecasting, validate:
Historical data length
Time frequency
Missing periods
Data consistency
Trend and seasonality suitability
Evaluation performance
Forecast results must include:
Forecast horizon
Predicted values
Confidence intervals where supported
Model information
Evaluation metrics
Training dataset version
The engine must not produce forecasts when historical data is insufficient or model performance is unacceptable.
13. Analytics Result Structure
Each analytical execution should store:
Analytics run ID
Workspace ID
Dataset ID
Dataset version ID
Analytics module
Metric definitions used
Selected dimensions
Filters
Calculation parameters
Result payload
Execution status
Processing duration
Created timestamp
Results must be linked to the exact dataset version used during execution.
14. API Integration
All endpoints use the existing /api/v1 prefix and must enforce authentication and workspace authorization.
Proposed endpoints:
Method
Endpoint
Purpose
GET
/datasets/{dataset_id}/analytics/capabilities
Discover available analytics
POST
/datasets/{dataset_id}/analytics/run
Start analytics execution
GET
/analytics/runs/{run_id}
Retrieve execution status
GET
/analytics/runs/{run_id}/results
Retrieve results
GET
/analytics/runs/{run_id}/metrics
Retrieve calculated metrics
GET
/analytics/runs/{run_id}/dimensions
Retrieve available dimensions
POST
/analytics/runs/{run_id}/insights
Generate insights
GET
/analytics/runs/{run_id}/insights
Retrieve insights
POST
/analytics/runs/{run_id}/anomalies
Start anomaly analysis
GET
/analytics/runs/{run_id}/anomalies
Retrieve anomaly results

Long-running operations must use asynchronous job execution.
15. Database Integration
The engine will use the approved database architecture.
Primary tables:
datasets
dataset_versions
dataset_columns
analytics_runs
analytics_results
ai_insights
ml_models
processing_jobs
audit_logs
Additional metric-definition or analytics-registry tables may be introduced during implementation if required.
The system must avoid duplicating dataset contents in analytics metadata tables.
16. Technology Mapping
Layer
Technology
API
FastAPI
Validation
Pydantic
Data Manipulation
Pandas, NumPy
Query Execution
DuckDB
Columnar Storage
PyArrow / Parquet
Statistical Analysis
SciPy / Scikit-learn where required
ML
Scikit-learn, XGBoost
Explainability
SHAP where applicable
AI Interpretation
LLM Provider Adapter
Database
Supabase PostgreSQL
Background Jobs
Worker and queue abstraction
Charts
Recharts

Technology selection is subject to compatibility, deployment constraints, and implementation testing.
17. Performance and Scalability
The analytics engine should:
Prefer columnar data formats for analytical workloads.
Avoid loading entire large datasets into memory unnecessarily.
Use DuckDB for suitable analytical queries.
Execute expensive operations asynchronously.
Cache reusable results with dataset-version-aware cache keys.
Support cancellation of eligible jobs.
Record execution duration and resource consumption.
Apply configurable resource limits.
Performance targets will be established through representative benchmarks rather than assumed without testing.
18. Security and Data Isolation
Verify user identity before analytics execution.
Verify workspace membership and permissions.
Scope all data access to authorized workspaces.
Never expose service-role credentials.
Validate all filters and query parameters.
Prevent unsafe SQL construction.
Treat uploaded text and AI context as untrusted data.
Do not allow dataset contents to override system instructions.
Apply RLS and backend authorization checks.
Record relevant execution and administrative events.
19. Error Handling
The engine must return structured errors for:
Unsupported dataset
Missing required fields
Ambiguous semantic mapping
Insufficient data
Invalid metric configuration
Calculation failure
Timeout
Worker failure
AI provider failure
Unauthorized workspace access
Failures must not silently produce partial or misleading metrics.
20. Testing and Quality Assurance
Required test categories:
Unit Tests
Metric calculation accuracy
Semantic mapping
Dimension grouping
Filter behavior
Validation rules
Visualization recommendation
Integration Tests
Dataset-to-analytics pipeline
Database persistence
Worker execution
AI evidence validation
Workspace isolation
Analytical Accuracy Tests
Known-value datasets
Null and duplicate records
Currency and unit handling
Incomplete periods
Edge cases such as zero denominators
Performance Tests
Small, medium, and large datasets
Concurrent analytics jobs
Memory consumption
Query execution time
Security Tests
Cross-workspace access attempts
Unauthorized dataset access
Unsafe filter inputs
Prompt injection resistance
21. MVP Implementation Priority
Priority
Capability
P0
Dataset capability detection
P0
Semantic column mapping
P0
Descriptive statistics
P0
Core metric calculations
P0
Category and date-based grouping
P0
Result persistence
P0
Basic chart recommendations
P1
Period comparisons
P1
Evidence-grounded AI insights
P1
Basic anomaly detection
P2
Advanced anomaly detection
P2
Forecasting
P2
Advanced segmentation and relationship analysis

22. Acceptance Criteria
The Analytics Engine v1.0 is acceptable when:
It can analyze supported processed CSV and Excel datasets.
It detects available analytical capabilities dynamically.
It does not require a fixed business-specific schema.
It calculates supported metrics deterministically.
It identifies unavailable metrics and explains why.
It supports category and time-based analysis when data permits.
It persists results against exact dataset versions.
It generates visualizations from validated results.
AI insights reference actual analytical evidence.
It prevents cross-workspace data access.
It handles missing, invalid, and insufficient data safely.
Automated tests verify analytical accuracy and security.
23. Open Decisions
The following require confirmation before implementation:
Should users be able to create custom metrics using a formula builder in the MVP, or should this be a later feature?
Should the analytics engine automatically generate a default dashboard after processing, or wait for user selection?
Should users be able to save reusable analytics configurations?
What should be the default maximum number of rows processed synchronously?
Should AI insights be generated automatically after every successful analytics run, or only when requested?
Which forecasting horizons should be supported initially?

End of Document — ANALYTICS_ENGINE_SPECIFICATION.md v1.0
Approval Status: Pending User Review

