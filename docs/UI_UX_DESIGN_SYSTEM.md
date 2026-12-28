UI_UX_DESIGN_SYSTEM.md
Project: NeuralRetail
Document: UI/UX Design System
Version: 1.3
Status: Pending Approval
Theme: Dark Mode — Primary and Default

1. Design Vision
NeuralRetail is a universal business analytics platform that transforms uploaded business data into meaningful analytics, dashboards, insights, and actionable reports.
The interface should communicate:
Intelligence and analytical clarity.
Premium SaaS product quality.
Trust and data transparency.
Simplicity despite complex analytics.
Professionalism without unnecessary visual decoration.
Design direction
A premium dark analytics workspace with:
Midnight black foundations.
Charcoal elevated surfaces.
Electric cobalt blue for primary interactions.
Acid lime for selective highlights.
Clean layouts with strong visual hierarchy.
Consistent typography and component behavior.
The interface must prioritize usability, readability, and data comprehension over decorative effects.

2. Design Principles
Understand before styling: Design around the user's goals and workflows.
Hierarchy before decoration: Important information and actions must be immediately recognizable.
Evidence over assumptions: Never display fabricated analytics, metrics, or AI-generated facts.
Consistency: Reuse semantic tokens and components.
Accessible by default: Keyboard navigation, visible focus, readable contrast, and meaningful labels.
Responsive by design: Desktop, tablet, and mobile experiences must be intentionally designed.
Functional states: Loading, empty, success, error, disabled, hover, and focus states are mandatory.
Clarity over clutter: Avoid unnecessary cards, gradients, animations, and decorative elements.
Data integrity: Visualizations must accurately represent their underlying data.
Verification: Do not claim UI or accessibility validation unless it has actually been performed.

3. Brand Typography
3.1 Selected fonts
Alurane — Exclusive primary interface font
Alurane is the single functional font throughout NeuralRetail.
It must be used for:
Brand and product headings.
Hero titles.
Page headings and section headings.
Body text and descriptions.
Buttons and navigation.
Input fields and form labels.
Dashboard labels and metric values.
Tables and data grids.
Chart labels, legends, and annotations.
Tooltips and notifications.
Dates, percentages, currencies, and numerical values.
Technical and supporting interface text.
Srikonita Script — Decorative accent
Reserved exclusively for occasional decorative brand expressions or selected editorial accents.
It must not be used for:
Navigation.
Buttons.
Forms.
Tables.
Dashboard labels.
Chart data.
Numerical values.
Functional interface content.
3.2 Excluded fonts
The following fonts are explicitly excluded from the project typography system:
Inter
Arial
Geist Mono
Miloner, Stay Wildy, and Fade Away are also not selected for the core interface.
3.3 Typography rules
Alurane must be used consistently across all functional interface elements.
Use available Alurane weights and styles where supported by the actual font files.
Establish hierarchy through size, weight, spacing, and contrast.
Maintain legibility at small dashboard and table sizes.
Do not use decorative script typography for information that users must scan quickly.
Verify actual font rendering before production.
Font dependency: The actual Alurane and Srikonita Script font files and their embedding/web-use licenses must be verified before implementation. Do not silently substitute another font if a required font asset is missing. Treat missing or unreadable font assets as an implementation blocker.

4. Color System
4.1 Primary palette
Token
Color
Hex
Usage
Midnight Black
Main background
#0B0D10
Application background
Deep Midnight
Primary surface
#11151B
Sidebar and major surfaces
Charcoal
Elevated surface
#191F28
Cards and panels
Soft Charcoal
Secondary surface
#222A35
Secondary containers
Electric Cobalt Blue
Primary action
#245BFF
Main buttons and selected states
Bright Cobalt
Interactive emphasis
#4778FF
Hover and emphasis
Acid Lime
Accent
#C7F000
Selective highlights
Soft White
Primary text
#F4F6FA
Main content
Cool Gray
Secondary text
#A3ACBA
Supporting content
Muted Gray
Tertiary text
#697484
Secondary metadata
Border Gray
Borders
#29313D
Dividers and outlines

4.2 Color usage rules
Midnight Black is the default application background.
Deep Midnight separates navigation from the main workspace.
Charcoal provides elevation and grouping.
Electric Cobalt Blue identifies primary actions.
Bright Cobalt provides interactive feedback.
Acid Lime is a selective accent, not a competing primary action color.
Soft White is used for primary readable content.
Cool Gray and Muted Gray establish secondary information hierarchy.
Border Gray separates sections without excessive visual weight.
4.3 Semantic states
Define semantic tokens for:
Success
Warning
Error
Information
Focus
Disabled
Selected
Status must never be communicated by color alone. Include text labels or recognizable indicators.
Do not introduce arbitrary additional colors without a documented semantic purpose.

5. Layout and Spacing System
5.1 Application shell
The authenticated product should use a consistent workspace layout:
Persistent desktop sidebar.
Top navigation/header.
Main content workspace.
Contextual actions where required.
Responsive navigation for smaller screens.
5.2 Spacing scale
Use a consistent 4px-based spacing system.
Token
Value
Usage
space-1
4px
Tight inline spacing
space-2
8px
Compact elements
space-3
12px
Related controls
space-4
16px
Standard component spacing
space-5
20px
Form and card spacing
space-6
24px
Section spacing
space-8
32px
Major grouping
space-10
40px
Large section separation
space-12
48px
Page-level spacing
space-16
64px
Major layout separation

5.3 Layout rules
Maintain consistent content alignment.
Use sufficient whitespace between unrelated sections.
Avoid unnecessarily dense dashboards.
Use grid layouts for analytics cards and responsive content.
Prevent horizontal overflow except in intentionally scrollable data regions.
Keep primary actions visually accessible.

6. Shape, Borders, and Elevation
6.1 Border radius
Use a controlled radius scale:
Small controls: 6px.
Standard buttons and inputs: 8px.
Cards and panels: 12px.
Large dialogs: 16px.
Pills: fully rounded only when appropriate.
6.2 Borders
Use Border Gray for standard separation.
Use stronger contrast for selected or focused components.
Avoid excessive outlines around every element.
6.3 Elevation
Use subtle elevation to establish hierarchy.
Prefer surface contrast and borders over heavy shadows.
Use shadows sparingly for overlays, dropdowns, and dialogs.
Avoid excessive glassmorphism and glow effects.

7. Core Product Experience
7.1 Authentication
Screens:
Sign in.
Sign up.
Forgot password.
Password reset.
Account verification.
Requirements:
Clear labels and validation messages.
Visible password visibility control.
Accessible keyboard navigation.
Clear success and error feedback.
7.2 Workspace Dashboard
The main dashboard should provide:
Workspace identity.
Dataset overview.
Recent uploads.
Processing status.
Analytics summaries.
Recent insights.
Quick actions.
The dashboard must not display metrics that cannot be derived from actual workspace data.
7.3 Dataset Upload
The upload experience should support:
CSV files.
Excel files.
Word documents where supported by the processing pipeline.
UX requirements:
Clear upload area.
Drag-and-drop support.
File selection.
Supported format information.
Upload progress.
Processing status.
Validation feedback.
Dataset preview.
Confirmation before applying destructive cleaning operations.
Users must understand what happens to their files after upload.
7.4 Data Preview and Quality
Display:
Detected columns.
Data types.
Sample records.
Missing values.
Duplicate records.
Invalid values.
Data quality warnings.
Suggested cleaning operations.
Never silently modify original uploaded data.
Provide clear distinctions between original data, processed data, and proposed transformations.
7.5 Analytics Workspace
The analytics workspace should adapt to the available dataset.
Possible sections:
Overview.
Trends.
Comparisons.
Distributions.
Customer analytics.
Product analytics.
Inventory analytics.
Financial analytics.
Custom analytics.
Only show analytics supported by the uploaded data.
7.6 AI Insights
AI insights must be:
Grounded in actual analytics results.
Traceable to supporting metrics or records.
Clearly separated from raw data.
Honest about uncertainty.
Free from fabricated business conclusions.
Use a clear hierarchy for insight title, explanation, supporting evidence, and recommended action.
7.7 Predictive Analytics
Forecasting and predictive features should appear only when the available data satisfies the required conditions.
When data is insufficient:
Explain the limitation.
Identify missing requirements.
Avoid presenting unsupported predictions.
7.8 Reports and Exports
Provide clear report actions for supported formats.
Include:
Report type.
Dataset/version context.
Generation status.
Download action.
Failure and retry states.
Downloads must respect workspace permissions.

8. Component Design System
Build reusable components rather than styling each screen independently.
8.1 Buttons
Variants:
Primary.
Secondary.
Outline.
Ghost.
Destructive.
States:
Default.
Hover.
Focus.
Active.
Disabled.
Loading.
Primary buttons use Electric Cobalt Blue.
8.2 Cards
Card types:
Metric cards.
Analytics cards.
Insight cards.
Dataset cards.
Report cards.
Empty-state cards.
Use consistent padding, surface colors, border treatment, and hierarchy.
8.3 Forms
Requirements:
Visible labels.
Helpful descriptions.
Inline validation.
Error messages.
Disabled states.
Keyboard accessibility.
8.4 Tables
Requirements:
Clear column headings.
Readable row spacing.
Sorting where supported.
Filtering where useful.
Pagination for large datasets.
Responsive handling.
Clear empty and loading states.
8.5 Charts
Use Recharts for data visualizations.
Requirements:
Accurate values.
Clear labels.
Readable legends.
Useful tooltips.
Appropriate chart selection.
Consistent semantic colors.
Responsive sizing.
Empty-state handling.
Never use chart decoration that distorts the data or creates misleading impressions.
8.6 Navigation
Use consistent labels and recognizable navigation patterns.
Desktop:
Sidebar navigation.
Clear active state.
Workspace context.
User/account controls.
Mobile:
Responsive navigation pattern.
Accessible touch targets.
No hidden critical actions.
8.7 Dialogs and Notifications
Dialogs must:
Explain the action.
Provide clear primary and secondary actions.
Support keyboard interaction.
Protect destructive operations.
Notifications must be concise and distinguish success, warning, and error states.

9. Interaction and Motion
9.1 Motion principles
Motion should communicate state changes and relationships, not serve as decoration.
Use:
Subtle hover feedback.
Short transitions.
Loading indicators.
Expand/collapse feedback.
Dialog transitions.
Chart transitions where they improve comprehension.
Avoid:
Excessive parallax.
Constant movement.
Distracting background animations.
Long transitions that delay user actions.
9.2 Interaction states
Every interactive component must account for:
Hover.
Focus.
Active.
Disabled.
Loading.
Success.
Error.
9.3 Reduced motion
Respect the user's reduced-motion preference and provide an experience that remains understandable without animation.

10. Responsive Design
Design for:
Small mobile screens.
Typical mobile screens.
Tablets.
Laptops.
Wide desktop displays.
Mobile requirements
Navigation must adapt to narrow screens.
Cards should stack appropriately.
Tables may use intentional horizontal scrolling or an alternative compact presentation.
Forms must remain usable with mobile keyboards.
Buttons and touch targets must be comfortably sized.
No accidental horizontal page overflow.
Desktop requirements
Make effective use of available workspace.
Preserve consistent alignment.
Avoid excessive empty space.
Maintain readable data density.
Responsive design must preserve functionality, not merely shrink desktop layouts.

11. Accessibility
Target: WCAG 2.2 AA.
Requirements:
Semantic HTML.
Correct heading hierarchy.
Keyboard-operable controls.
Visible focus indicators.
Accessible labels and descriptions.
Sufficient text and interface contrast.
Meaningful error messages.
Alternative text for meaningful images.
Reduced-motion support.
No reliance on color alone.
Usability under zoom and reflow.
Accessibility must be considered during component design, not added as a final cosmetic step.

12. Design Tokens and Implementation
The design system should be translated into reusable semantic tokens.
Token categories:
Colors.
Typography.
Spacing.
Radius.
Borders.
Elevation.
Motion.
Breakpoints.
Use the project's approved stack:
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
Implementation rules:
Use Alurane as the only functional font.
Keep Srikonita Script decorative only.
Do not introduce excluded fonts through framework defaults or component libraries.
Use semantic design tokens.
Reuse components.
Keep business logic separate from presentation.
Preserve API contracts and application behavior.
Avoid unnecessary dependencies.
Do not leave fake links or non-functional buttons.
Do not rewrite unrelated files.

13. Repository and Reference Methodology
Before implementation:
Inspect the new NeuralRetail repository.
Identify existing framework and component conventions.
Understand the product's user workflows.
Select a relevant primary design reference.
Optionally select one secondary reference for a specific pattern.
Read the complete selected DESIGN.md.
Extract relevant visual decisions.
Translate them into NeuralRetail's own semantic tokens.
Implement reusable components.
Validate the result.
The supplied UI/UX methodology is informed by the design-md reference library and emphasizes repository reconnaissance, evidence-based design, accessibility, responsive behavior, functional states, and verification.
Reference measurements are observations, not official brand specifications. Do not copy another product's identity wholesale.

14. Quality Assurance Checklist
Visual quality
Dark theme is the default.
Approved palette is used consistently.
Alurane is used throughout functional UI.
Srikonita Script is decorative only.
Excluded fonts are absent.
Spacing and component hierarchy are consistent.
Functional quality
Buttons perform their intended actions.
Forms validate correctly.
Loading, empty, success, and error states exist.
Upload and processing states are understandable.
Charts reflect actual data.
No unsupported analytics are displayed.
Responsive quality
Mobile layout checked.
Tablet layout checked.
Desktop layout checked.
No unintended horizontal overflow.
Touch interactions are usable.
Accessibility quality
Keyboard navigation works.
Focus indicators are visible.
Labels and descriptions are accessible.
Contrast is sufficient.
Reduced-motion behavior is supported.
Implementation quality
Components are reusable.
Design tokens are centralized.
No unrelated files are modified.
Build and available checks are run.
Unverified items are explicitly documented.

15. Final Design Decisions
Area
Final Decision
Product identity
Premium business analytics SaaS
Default theme
Dark mode
Main background
Midnight Black
Primary surface
Deep Midnight
Elevated surface
Charcoal
Primary action
Electric Cobalt Blue
Accent
Acid Lime
Primary typography
Alurane
Decorative typography
Srikonita Script
Other core fonts
Not selected
Chart library
Recharts
Component system
shadcn/ui
CSS framework
Tailwind CSS
Accessibility target
WCAG 2.2 AA
Design approach
Evidence-based, responsive, accessible

Typography is a fixed project decision: Alurane is the exclusive functional font across the entire NeuralRetail interface, including body text, controls, dashboards, tables, charts, and numerical values. Inter, Arial, and Geist Mono must not be used.

Document Version: 1.3
Approval Status: Pending User Approval
Next Document: DATA_PROCESSING_SPECIFICATION.md
Implementation will begin only after the required planning documents have been approved.

