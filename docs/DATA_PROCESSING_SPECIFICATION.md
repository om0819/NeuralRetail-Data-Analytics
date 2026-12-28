DATA_PROCESSING_SPECIFICATION.md
Project: NeuralRetail
Document: Data Processing Specification
Version: 1.0
Status: Pending Approval

1. Purpose
This document defines the complete data ingestion and processing lifecycle of NeuralRetail.
The objective is to transform user-uploaded business files into structured, validated, normalized, and analytics-ready datasets while preserving original data and maintaining data integrity.
The processing system must support different business data structures without assuming that every uploaded file follows the same schema.
Core objectives
Accept supported business data files.
Extract structured information.
Detect schemas and column types.
Profile datasets.
Identify data quality problems.
Recommend appropriate cleaning operations.
Preserve original uploaded data.
Create versioned processed datasets.
Produce standardized outputs for the analytics engine.
Provide transparent processing status and error reporting.

2. Supported File Formats
2.1 CSV
Supported:
.csv
Processing capabilities:
Delimiter detection.
Header detection.
Encoding detection.
Quoted field handling.
Row and column extraction.
Missing-value detection.
Type inference.
2.2 Excel
Supported:
.xlsx
.xls subject to compatible parser support and security validation.
Processing capabilities:
Workbook inspection.
Sheet discovery.
Sheet selection.
Header detection.
Table extraction.
Multiple-sheet processing.
Column type inference.
Empty row and column detection.
Each selected worksheet must be independently identifiable.
2.3 Word Documents
Supported:
.docx
Processing capabilities:
Paragraph extraction.
Table extraction.
Heading and section identification.
Structured table conversion.
Extraction of supported tabular business information.
Word documents containing unstructured narrative text must not automatically be treated as reliable tabular datasets.
If structured business records cannot be extracted confidently, the system should report the limitation instead of inventing columns or values.
Legacy .doc support is not part of the initial MVP unless explicitly added after compatibility evaluation.
2.4 File validation
Before processing, validate:
File extension.
Actual file signature and format.
File size.
MIME type where available.
File integrity.
Parser compatibility.
Security restrictions.
Workspace ownership and upload authorization.
Never trust the extension or MIME type supplied by the browser alone.

3. Processing Architecture
The processing system will operate as an asynchronous pipeline.
High-level workflow
Upload → File Validation → Extraction → Schema Detection → Profiling → Data Quality Assessment → Cleaning Preview → User Approval → Transformation → Normalization → Analytics-Ready Dataset
Processing components
Upload Manager
File Validation Service
Extraction Service
Schema Detection Service
Data Profiling Service
Data Quality Engine
Cleaning Recommendation Engine
Transformation Engine
Normalization Service
Dataset Version Manager
Processing Job Manager
Each component should have a clear responsibility and independently testable behavior.

4. Data Ingestion
4.1 Upload lifecycle
User selects a file.
Backend validates the upload request.
File is stored in private Supabase Storage.
A dataset record is created.
A processing job is created.
Worker receives the job.
Processing begins asynchronously.
Status is persisted and made available to the frontend.
4.2 Storage rules
Original uploads must be stored separately from processed outputs.
Storage buckets:
dataset-originals
dataset-processed
dataset-previews
All buckets must remain private.
Files must be associated with:
User.
Workspace.
Dataset.
Dataset version where applicable.
4.3 Upload restrictions
The system must define configurable limits for:
Maximum file size.
Maximum number of files per request.
Maximum worksheets.
Maximum rows and columns.
Processing timeout.
Archive expansion limits where relevant.
Exact numerical limits will be finalized after infrastructure and performance evaluation.

5. Extraction Engine
5.1 CSV extraction
The extractor must identify:
Encoding.
Delimiter.
Header row.
Column count.
Row count.
Empty records.
Quoted values.
Parsing errors.
If automatic detection is uncertain, the user should be allowed to review or configure the import settings.
5.2 Excel extraction
The extractor must:
Inspect workbook metadata.
List available worksheets.
Identify potentially relevant sheets.
Extract selected sheet data.
Detect headers.
Preserve sheet names and source references.
Report unsupported workbook structures.
Formula cells must be handled carefully. The system must not silently claim to recalculate formulas when it only reads cached values.
5.3 Word extraction
The extractor must:
Read document paragraphs.
Identify headings and sections.
Extract document tables.
Preserve table structure.
Convert supported tables into structured records.
Report extraction limitations.
Each extracted table should retain its source document and table reference.
5.4 Extraction output
The extraction service should return:
Extraction status.
Source file metadata.
Extracted tables.
Sheet/table references.
Detected headers.
Parsing warnings.
Extraction errors.

6. Schema Detection
The schema detection service identifies the structure and probable meaning of the extracted data.
6.1 Column detection
For each column, determine:
Original column name.
Normalized column name.
Inferred data type.
Null count.
Distinct count.
Sample values.
Type confidence.
Potential semantic role.
6.2 Supported data types
Initial types:
String.
Integer.
Decimal.
Boolean.
Date.
Datetime.
Time.
Categorical.
Unknown.
The system should retain the original source representation where necessary.
6.3 Semantic detection
Where evidence supports it, detect likely business fields such as:
Customer name.
Customer ID.
Product name.
Product ID.
Order ID.
Order date.
Quantity.
Revenue.
Cost.
Price.
Inventory.
Category.
Region.
Status.
Semantic classification must be confidence-based.
A column must not be assigned a business meaning solely because its name resembles a familiar field.
6.4 Schema confidence
Each inferred type or semantic role should have an associated confidence level.
Low-confidence classifications should be flagged for review rather than silently treated as confirmed.

7. Data Profiling
The profiling engine generates a statistical summary of each extracted dataset.
7.1 Dataset-level profile
Calculate:
Total rows.
Total columns.
Total cells.
Empty rows.
Duplicate rows.
Missing-value percentage.
Dataset size.
Extraction status.
7.2 Column-level profile
For each column, calculate relevant statistics.
Common statistics:
Null count.
Non-null count.
Distinct count.
Duplicate frequency.
Completeness percentage.
Numeric columns:
Minimum.
Maximum.
Mean.
Median.
Standard deviation.
Quartiles.
Categorical columns:
Unique values.
Most frequent values.
Frequency distribution.
Date columns:
Earliest date.
Latest date.
Invalid date count.
Date distribution where appropriate.
Statistics that do not apply to a column type must be omitted.
7.3 Profiling output
The output should contain:
Dataset summary.
Column profiles.
Detected data types.
Statistical summaries.
Quality indicators.
Warnings.
Profiling timestamp.

8. Data Quality Engine
The quality engine identifies potential issues without automatically modifying source data.
8.1 Quality dimensions
Completeness.
Validity.
Consistency.
Uniqueness.
Accuracy indicators where verifiable.
Structural integrity.
8.2 Issue detection
Detect:
Missing values.
Duplicate records.
Duplicate identifiers.
Invalid dates.
Mixed data types.
Inconsistent date formats.
Unexpected whitespace.
Invalid numeric values.
Malformed records.
Suspicious outliers.
Inconsistent categorical values.
Potentially invalid business relationships.
8.3 Severity levels
Severity
Meaning
Critical
Prevents reliable processing
High
Significantly affects data quality
Medium
Requires attention
Low
Minor issue
Informational
Observation or recommendation

8.4 Quality score
A dataset-level quality score may be calculated from weighted quality dimensions.
The scoring methodology must be documented and consistent.
Important rules:
A quality score is an indicator, not a guarantee of accuracy.
Missing values must not automatically imply that the entire dataset is unusable.
The score must not hide critical errors.
Display the underlying issues alongside the score.

9. Cleaning Recommendation Engine
The cleaning engine proposes transformations based on detected issues.
It must not silently overwrite the original dataset.
9.1 Supported cleaning operations
Missing values
Remove rows with missing values.
Fill selected values with an approved constant.
Fill numeric values using selected statistical methods.
Fill categorical values using an approved category.
Preserve missing values.
Duplicates
Identify exact duplicate rows.
Identify potential duplicate records.
Remove confirmed duplicates after approval.
Text normalization
Trim leading and trailing whitespace.
Normalize case.
Standardize approved category labels.
Remove unwanted characters where appropriate.
Type correction
Convert numeric strings into numeric types.
Parse recognized date formats.
Convert valid boolean representations.
Flag values that cannot be converted safely.
Outlier handling
Identify statistical outliers.
Offer review or treatment recommendations.
Never automatically remove outliers without an approved rule.
9.2 Cleaning preview
Before applying transformations, show:
Detected issue.
Recommended action.
Number of affected rows.
Number of affected columns.
Before/after examples.
Potential impact.
Whether the operation is reversible.
9.3 User approval
The user must be able to:
Accept a recommendation.
Reject a recommendation.
Modify supported parameters.
Select individual cleaning operations.
Review the expected result.
Destructive or information-losing transformations require explicit approval.
9.4 Transformation audit
Record:
Operation name.
Parameters.
Dataset version.
User approval.
Execution timestamp.
Rows affected.
Result status.

10. Data Transformation and Normalization
After approved cleaning operations, the transformation engine creates a standardized dataset.
10.1 Transformation requirements
Normalize column naming.
Standardize compatible data types.
Normalize date representations.
Handle null values consistently.
Preserve source references.
Maintain row-level traceability where possible.
Avoid changing business meaning.
10.2 Canonical dataset
All supported inputs should be converted into a common internal representation.
The canonical dataset must include:
Dataset identifier.
Dataset version identifier.
Column metadata.
Normalized values.
Source references.
Transformation metadata.
Processing metadata.
10.3 Output format
Recommended internal formats:
Parquet for processed analytical datasets.
JSON for processing metadata.
PostgreSQL for dataset and processing metadata.
Use PyArrow and DuckDB for efficient data handling and analytical operations.
CSV and Excel exports remain available for user-facing downloads where supported.

11. Dataset Versioning
Dataset versioning is mandatory.
11.1 Version rules
Original uploads remain immutable.
Each successful transformation creates a new dataset version.
Previous processed versions remain identifiable.
Analytics runs reference the exact dataset version used.
Reports reference their source dataset version.
Failed processing jobs must not replace the latest successful version.
11.2 Version metadata
Store:
Dataset ID.
Version number.
Original file reference.
Processed file reference.
Schema snapshot.
Transformation history.
Processing status.
Created timestamp.
Created by.

12. Processing Job Management
All substantial processing operations must execute asynchronously.
12.1 Job states
QUEUED
VALIDATING
EXTRACTING
PROFILING
QUALITY_CHECK
WAITING_FOR_APPROVAL
TRANSFORMING
NORMALIZING
COMPLETED
FAILED
CANCELLED
12.2 Job requirements
Persistent job status.
Progress reporting.
Retry support.
Idempotent execution where possible.
Failure details.
Processing timestamps.
Workspace authorization.
Worker isolation.
12.3 Retry handling
Retry only operations that are safe to retry.
A repeated job execution must not create duplicate dataset versions or duplicate transformations.
12.4 Failure handling
On failure:
Preserve the original upload.
Record the failed processing stage.
Store a safe error message.
Keep diagnostic details in protected logs.
Allow retry when appropriate.
Avoid exposing sensitive file contents in errors.

13. Database Integration
The processing system must integrate with the approved database design.
Relevant tables:
datasets
dataset_versions
dataset_columns
processing_jobs
analytics_runs
audit_logs
Processing metadata must remain separate from large file contents.
Processed files belong in private object storage.
Ownership requirements
Every dataset and processing job must be associated with a workspace.
All read/write operations must verify workspace membership and authorization.
PostgreSQL RLS and backend authorization must enforce tenant isolation.

14. Security and Privacy
File security
Validate file signatures.
Reject unsupported or malformed files.
Protect against malicious document content.
Restrict file sizes and processing resources.
Prevent path traversal.
Avoid unsafe archive extraction.
Use private storage.
Generate short-lived signed URLs when required.
Processing security
Workers must validate job ownership

