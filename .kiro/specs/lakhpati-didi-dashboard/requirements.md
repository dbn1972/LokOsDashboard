# Requirements Document

## Introduction

The Lakhpati Didi Dashboard is a national-level decision intelligence platform for the Ministry of Rural Development / NRLM. It monitors the progress of Self Help Group (SHG) women toward achieving ₹1,00,000+ annual income (Lakhpati status). The dashboard serves ministry officials, state mission teams, district program managers, block officials, and data analysts. It is built as a React + TypeScript application using shadcn/ui components and Recharts, with mock API data for development.

The dashboard covers eleven functional areas: Executive Overview, Lakhpati Progress Tracking, Income Insights, Enterprise Insights, Credit & Financial Inclusion, Market Linkage & Mela App Analytics, Demographic & Inclusion Insights, Time-Based Trends, Geographic Performance, Intervention & Decision Support, and Data Quality & Governance.

---

## Glossary

- **PLD**: Potential Lakhpati Didi — a woman identified as a candidate to achieve ₹1,00,000+ annual income.
- **Lakhpati Didi**: A woman currently earning ₹1,00,000 or more annually.
- **Current Lakhpati Didi**: A woman whose current annual income is ₹1,00,000 or above.
- **Cumulative Lakhpati Didi**: A woman who has ever crossed ₹1,00,000 annual income (may have since fallen below).
- **SHG**: Self Help Group — a community savings and credit group of rural women.
- **Dashboard**: The Lakhpati Didi Dashboard React application.
- **Filter_Bar**: The global filter component that applies geography, time period, enterprise type, income band, and other filters across all pages.
- **KPI_Card**: A visual card component displaying a key performance indicator with value, trend, target, and RAG status.
- **RAG_Status**: Red-Amber-Green status indicator (green = achievement, amber = caution, red = risk).
- **India_Map**: An interactive SVG/choropleth map of India showing state-level performance.
- **Funnel_Chart**: A chart showing the conversion pipeline from target PLDs to Lakhpati achievement.
- **Insight_Card**: An auto-generated recommendation card containing problem, evidence, intervention, and priority.
- **Mela_App**: The digital commerce platform used by SHG women to sell products online.
- **LokOS**: Source system for SHG and PLD identification records.
- **DAR_App**: Source system for enterprise and income data.
- **Bank_Loan_App**: Source system for credit and loan data.
- **FY**: Financial Year — April to March (e.g., FY 2025-26 = April 2025 to March 2026).
- **NPA**: Non-Performing Asset — a loan where repayment is overdue.
- **AOV**: Average Order Value — total digital sales divided by number of orders.
- **Income_Diversification_Index**: A score calculated as 1 minus the sum of squared income source shares; higher values indicate more diversified income.
- **Scale_Up_Potential_Score**: A weighted composite score combining income, growth, credit access, market linkage, and productivity.
- **Vulnerability_Index**: A composite score identifying households requiring priority support (widows, disabled, elderly, single women, tribal).

---

## Requirements

### Requirement 1: Executive Overview Page

**User Story:** As a Ministry Official, I want a national-level snapshot of Lakhpati Didi progress, so that I can assess program health and make high-level policy decisions in a single view.

#### Acceptance Criteria

1. THE Dashboard SHALL display the following KPI_Cards on the Executive Overview page: Total PLDs Identified, Target PLDs, PLD Identification Progress %, Current Lakhpati Didis, % Women Achieving Lakhpati Status, Cumulative Lakhpati Achievement, New Lakhpati Didis (for selected period), Non-Lakhpati Gap, Average Annual Income, Median Annual Income, Total Credit Mobilized, % HHs Accessing Credit, % Enterprises with Market Linkage, Total Digital Sales, and Digital App Adoption Rate.
2. WHEN a KPI_Card value crosses a defined threshold, THE Dashboard SHALL display a RAG_Status indicator (green for achievement, amber for caution, red for risk).
3. THE Dashboard SHALL display an India_Map showing state-wise Lakhpati achievement rates with color-coded performance.
4. THE Dashboard SHALL display a Funnel_Chart showing the pipeline: Target PLDs → Identified PLDs → Active → Income Growing → Lakhpati.
5. THE Dashboard SHALL display a cumulative Lakhpati achievement trend line chart over the selected time period.
6. THE Dashboard SHALL display auto-generated Insight_Cards highlighting key findings and alerts.
7. THE Dashboard SHALL display a ranking table showing top and bottom performing states and districts.
8. WHEN the Executive Overview page is loading, THE Dashboard SHALL display skeleton loading placeholders for all KPI_Cards and charts.
9. IF the data source is unavailable, THEN THE Dashboard SHALL display an error state with a descriptive message and last known data timestamp.

---

### Requirement 2: Lakhpati Progress Tracking Page

**User Story:** As a State Mission Team member, I want to track the journey from PLD identification to Lakhpati achievement, so that I can identify conversion bottlenecks and prioritize support.

#### Acceptance Criteria

1. THE Dashboard SHALL clearly separate and display Current Lakhpati Didis (women with current annual income ≥ ₹1,00,000) and Cumulative Lakhpati Didis (women who have ever crossed ₹1,00,000) as distinct metrics.
2. THE Dashboard SHALL display a conversion Funnel_Chart showing movement from Target PLDs through Identified → Active → Income Growing → Lakhpati stages.
3. THE Dashboard SHALL display a cohort chart showing the distribution of time (in quarters) taken by women to achieve Lakhpati status.
4. THE Dashboard SHALL display a bar chart of New Lakhpati Didis by month and by quarter.
5. THE Dashboard SHALL display a cumulative progress line chart over the selected time period.
6. THE Dashboard SHALL display a geographic map showing Lakhpati achievement rate by state, district, and block.
7. THE Dashboard SHALL display a drilldown table supporting navigation from State → District → Block → Village → SHG → Household level.
8. WHEN a user clicks on a state or district in the drilldown table, THE Dashboard SHALL filter all charts and KPIs on the page to that geography.
9. THE Dashboard SHALL display the Non-Lakhpati Gap (remaining PLDs yet to achieve Lakhpati status) as a KPI_Card with RAG_Status.

---

### Requirement 3: Income Insights Page

**User Story:** As a Data Analyst, I want to analyze income levels, distribution, sources, and growth trends, so that I can identify income patterns and recommend targeted interventions.

#### Acceptance Criteria

1. THE Dashboard SHALL display KPI_Cards for Average Annual Income, Median Annual Income, Annual Income Growth Rate, and Income_Diversification_Index.
2. THE Dashboard SHALL display a histogram showing the distribution of women across the following income bands: Below ₹50,000 / ₹50,000–₹75,000 / ₹75,000–₹1,00,000 / ₹1,00,000–₹1,50,000 / ₹1,50,000+.
3. THE Dashboard SHALL display a stacked bar or pie chart showing income source contribution (farm enterprises, non-farm enterprises, livestock & dairy, other sources).
4. THE Dashboard SHALL display a line chart showing average income trend over the selected month, quarter, or financial year.
5. THE Dashboard SHALL display a bar chart showing the Seasonal Performance Index — month-wise income variation across the financial year.
6. WHEN displaying any income value, THE Dashboard SHALL format it using Indian currency notation (e.g., ₹1 lakh, ₹1.25 lakh, ₹98,000).
7. THE Dashboard SHALL display a table showing count, percentage share, and RAG_Status for each income band.
8. WHEN the ₹75,000–₹1,00,000 income band contains a significant cohort, THE Dashboard SHALL display an Insight_Card highlighting the near-target conversion opportunity.

---

### Requirement 4: Enterprise Insights Page

**User Story:** As a District Program Manager, I want to understand which enterprise types and sectors are generating income and scaling well, so that I can direct training and support resources effectively.

#### Acceptance Criteria

1. THE Dashboard SHALL display KPI_Cards for % HHs with Farm Enterprises, % HHs with Non-Farm Enterprises, Top Performing Sector (by income and growth), and overall Enterprise Growth Rate.
2. THE Dashboard SHALL display a treemap showing enterprise categories sized by total income generated.
3. THE Dashboard SHALL display a bar chart showing average income by enterprise type across all categories (Agriculture, Livestock, Dairy, Poultry, Fisheries, Handicrafts, Food Processing, Retail, Services, Other).
4. THE Dashboard SHALL display a scatter plot showing income vs growth rate vs enterprise count (bubble size) for each enterprise category.
5. THE Dashboard SHALL display a horizontal bar chart showing year-over-year growth rates by enterprise category.
6. THE Dashboard SHALL display a ranked performance table showing enterprise categories sorted by average income, with count, growth %, and status.
7. WHEN an enterprise category shows growth rate ≥ 20%, THE Dashboard SHALL display a "High Potential" status badge in green.
8. WHEN an enterprise category shows growth rate below 10%, THE Dashboard SHALL display a status badge in amber indicating "Moderate" performance.
9. THE Dashboard SHALL display Insight_Cards for the top 3 enterprise opportunities or risks identified from the data.

---

### Requirement 5: Credit and Financial Inclusion Page

**User Story:** As a State Mission Team member, I want to assess whether credit access is improving enterprise growth and income outcomes, so that I can identify credit gaps and overdue risks.

#### Acceptance Criteria

1. THE Dashboard SHALL display KPI_Cards for % HHs Accessing Credit, Total Credit Mobilized, Loan Utilization Rate, NPA/Overdue Ratio, and Credit-to-Income Ratio.
2. THE Dashboard SHALL display a credit access funnel chart showing: Eligible → Applied → Approved → Disbursed → Utilized stages with counts at each stage.
3. THE Dashboard SHALL display a time series chart showing loan disbursement trend over the selected period.
4. THE Dashboard SHALL display a comparison bar chart showing average income and income growth rate for credit-linked vs non-credit-linked households.
5. THE Dashboard SHALL display a district-level risk chart showing credit access % vs overdue ratio for each district.
6. THE Dashboard SHALL display a ranked table of districts by credit access and overdue risk with RAG_Status.
7. WHEN a district's overdue ratio exceeds 8%, THE Dashboard SHALL display a red risk flag for that district.
8. WHEN a district has low credit access (below 60%) despite high PLD count, THE Dashboard SHALL display an amber alert flag.
9. IF a loan is disbursed but loan utilization rate is below 70%, THEN THE Dashboard SHALL flag it as a low utilization risk.
10. THE Dashboard SHALL display Insight_Cards for the top credit risks and opportunities identified.

---

### Requirement 6: Market Linkage and Mela App Analytics Page

**User Story:** As a Ministry Official, I want to measure market access, digital commerce, and Mela App usage outcomes, so that I can assess the impact of digital market linkage on income.

#### Acceptance Criteria

1. THE Dashboard SHALL display KPI_Cards for % Enterprises with Market Linkage, Total Digital Sales, Average Order Value (AOV), Digital App Adoption Rate, and Total Orders for the selected period.
2. THE Dashboard SHALL display a line chart showing digital sales trend by month and quarter.
3. THE Dashboard SHALL display a digital adoption funnel chart showing: Registered → Active Users → Sellers → Repeat Sellers with counts and conversion rates.
4. THE Dashboard SHALL display a comparison bar chart showing average income and monthly sales for market-linked vs non-market-linked enterprises.
5. THE Dashboard SHALL display a line chart showing AOV trend over the selected time period.
6. THE Dashboard SHALL display a bar chart showing top product/enterprise categories by total digital sales.
7. WHEN market linkage penetration is below 50%, THE Dashboard SHALL display an amber warning on the Market Linkage KPI_Card.
8. THE Dashboard SHALL display Insight_Cards highlighting market linkage impact, adoption gaps, and growth opportunities.

---

### Requirement 7: Demographic and Inclusion Insights Page

**User Story:** As a District Program Manager, I want to ensure inclusive participation and identify vulnerable groups needing priority support, so that no woman is left behind in the program.

#### Acceptance Criteria

1. THE Dashboard SHALL display KPI_Cards for SC Participation %, ST Participation %, total Vulnerable Groups Covered count, and % Women with Secondary or Higher Education.
2. THE Dashboard SHALL display a donut or pie chart showing participation distribution across SC, ST, OBC, and General social categories.
3. THE Dashboard SHALL display a bar chart showing Lakhpati achievement rates by social category (SC, ST, OBC, General).
4. THE Dashboard SHALL display a bar chart showing participant count by education level (Illiterate, Primary, Secondary, Higher Secondary, Graduate+).
5. THE Dashboard SHALL display a grouped bar chart showing participant count and enterprise uptake by age group (18-25, 26-35, 36-45, 46-55, 56+).
6. THE Dashboard SHALL display a table listing vulnerable group categories (Widows, Single Women, Disabled, Tribal, Elderly) with count, % of total, and support priority.
7. THE Dashboard SHALL display a social category performance summary table showing count, % share, Lakhpati rate, and status for each category.
8. WHEN a social category's Lakhpati achievement rate is more than 5 percentage points below the national average, THE Dashboard SHALL display an amber status badge for that category.

---

### Requirement 8: Time-Based Trends Page

**User Story:** As a Data Analyst, I want to track program movement over months, quarters, and financial years, so that I can identify seasonal patterns and year-over-year progress.

#### Acceptance Criteria

1. THE Dashboard SHALL display KPI_Cards for Monthly Income Growth %, Monthly Lakhpati Growth %, New Enterprises Created (current month), and Year-over-Year Growth Rate.
2. THE Dashboard SHALL display a line chart showing average income trend by month for the selected financial year.
3. THE Dashboard SHALL display an area chart showing cumulative Lakhpati Didis growth over the selected period.
4. THE Dashboard SHALL display an area chart showing total credit mobilization trend over the selected period.
5. THE Dashboard SHALL display a bar chart showing new enterprises created each month.
6. THE Dashboard SHALL display a dual-axis line chart showing the Seasonal Performance Index — monthly income and active enterprise count across the financial year.
7. THE Dashboard SHALL display a line chart showing Mela App registered users vs active users trend over time.
8. THE Dashboard SHALL display a quarterly summary table showing Lakhpati Didi counts for Q1 (Apr-Jun), Q2 (Jul-Sep), Q3 (Oct-Dec), and Q4 (Jan-Mar).
9. WHEN the time period filter is set, THE Dashboard SHALL apply Indian Financial Year logic (April to March) for all quarterly and annual aggregations.
10. THE Dashboard SHALL support comparison of current FY vs previous FY for all trend charts.

---

### Requirement 9: Geographic Performance Page

**User Story:** As a Ministry Official, I want a map-first drilldown from national to SHG level, so that I can identify lagging geographies and direct field interventions precisely.

#### Acceptance Criteria

1. THE Dashboard SHALL display an interactive India_Map showing state-wise performance with color-coded RAG_Status for Lakhpati achievement rate.
2. THE Dashboard SHALL support geographic drilldown from India → State → District → Block → Village → SHG → Household → Individual Woman.
3. WHEN a user clicks on a state in the India_Map, THE Dashboard SHALL filter all tables and charts to that state's data.
4. THE Dashboard SHALL display a state-wise performance ranking table with columns: Rank, State, PLDs Identified, Identification %, Lakhpati Didis, Achievement %, Avg Income, Credit Access %, and a drilldown action.
5. THE Dashboard SHALL display geographic performance metrics for each level: PLD identification progress, Lakhpati achievement rate, income growth rate, credit access, market linkage, enterprise growth, overdue risk, digital adoption, and data completeness.
6. THE Dashboard SHALL display a "Best vs Worst" comparison table showing national average, top performer, and bottom performer for each key metric.
7. THE Dashboard SHALL display a national coverage summary showing total States, Districts, Blocks, Villages, and SHGs under monitoring.
8. WHEN a state's PLD identification rate is below 80%, THE Dashboard SHALL display a red alert badge for that state in the ranking table.
9. THE Dashboard SHALL support breadcrumb navigation showing the current geographic level (e.g., India > Uttar Pradesh > District A).

---

### Requirement 10: Intervention and Decision Support Page

**User Story:** As a Ministry Official, I want actionable recommendations prioritized by impact and geography, so that I can direct resources to the highest-need areas efficiently.

#### Acceptance Criteria

1. THE Dashboard SHALL classify geographies, SHGs, households, and enterprises into the following categories: High Performing, On Track, Needs Credit Support, Needs Market Linkage, Needs Enterprise Training, High Overdue Risk, High Scale-Up Potential, High Vulnerability, Data Quality Issue.
2. THE Dashboard SHALL display KPI_Cards for: count of High Priority Actions, total People Affected by high-priority issues, count of Districts Needing Support, and count of High Scale-Up Potential areas.
3. THE Dashboard SHALL display a district classification summary showing count of districts in each classification category.
4. WHEN generating an Insight_Card, THE Dashboard SHALL include: Problem Detected, Evidence (KPI or trend), Suggested Intervention, Priority (High/Medium/Low), Responsible Level (Ministry/State/District/Block), and Expected Impact area.
5. THE Dashboard SHALL display High Priority interventions in a dedicated section with red visual indicators.
6. THE Dashboard SHALL display Medium Priority interventions in a separate section with amber visual indicators.
7. THE Dashboard SHALL display Growth Opportunities (low priority) in a separate section with green visual indicators.
8. THE Dashboard SHALL display a sortable and searchable recommendations table with columns: Issue, Level, Impact Area, Affected Count, and Priority.
9. WHEN a district has high PLD count but low Lakhpati conversion, THE Dashboard SHALL generate a High Priority Insight_Card recommending enterprise support and credit linkage review.
10. WHEN a large cohort of women is in the ₹75,000–₹1,00,000 income band, THE Dashboard SHALL generate a High Priority Insight_Card recommending market linkage and working capital support.

---

### Requirement 11: Data Quality and Governance Page

**User Story:** As a Data Analyst, I want to monitor data completeness, freshness, duplicates, and source sync status, so that I can ensure dashboard decisions are based on reliable data.

#### Acceptance Criteria

1. THE Dashboard SHALL display KPI_Cards for Overall Data Completeness %, Data Freshness % (records updated within 7 days), Duplicate Records %, and count of Source Systems Online.
2. THE Dashboard SHALL display a data quality metrics panel showing current value, threshold, and pass/fail status for: Data Completeness, Data Freshness, Duplicate Records, Missing Income Data, Missing Enterprise Type, and Invalid Geography Mapping.
3. THE Dashboard SHALL display a source system sync status table for LokOS App, DAR App, Bank Loan App, Mela App, and SHG Records, showing: Last Sync timestamp, Record Count, Error Count, Uptime %, and Status (Synced/Delayed).
4. THE Dashboard SHALL display a data quality issues table showing: Issue Type, Affected Record Count, Severity (High/Medium/Low), and Recommended Action.
5. THE Dashboard SHALL display a field-level completeness table showing completeness % and mandatory/optional status for all key fields (Name/ID, Age, Education, Social Category, SHG Mapping, Annual Income, Enterprise Type, Enterprise Category, Credit Amount, Loan Utilization, Market Linkage Status, Digital App ID).
6. WHEN a mandatory field's completeness falls below 95%, THE Dashboard SHALL display a "Needs Improvement" warning for that field.
7. WHEN a source system's last sync is more than 24 hours ago, THE Dashboard SHALL display a "Delayed" status badge in amber for that source.
8. WHEN duplicate records exceed 5% of total records, THE Dashboard SHALL display a red alert on the Duplicate Records KPI_Card.
9. IF data completeness falls below 90%, THEN THE Dashboard SHALL display a data quality warning banner on all dashboard pages.

---

### Requirement 12: Global Filters

**User Story:** As a user at any level, I want to filter all dashboard data by geography, time period, enterprise type, income band, and other dimensions, so that I can focus on the data relevant to my role and area of responsibility.

#### Acceptance Criteria

1. THE Filter_Bar SHALL support the following filter dimensions: Geography (State, District, Block, Village, SHG), Time Period (Month, Quarter, Financial Year, Custom Date Range), Enterprise Type (Farm, Non-Farm, Allied, Services, Retail), Enterprise Category (Dairy, Poultry, Food Processing, Handicrafts, etc.), Income Band (Below ₹50k, ₹50k–₹75k, ₹75k–₹1L, ₹1L–₹1.5L, ₹1.5L+), Lakhpati Status (Current, Cumulative, Non-Lakhpati), Credit Status (No loan, Applied, Approved, Disbursed, Utilized, Overdue), Market Linkage Status (Linked, Not Linked), Digital App Status (Registered, Active, Seller, Repeat Seller), Demographic Group (Age, Education, Social Category, Vulnerability), and Data Quality Status (Complete, Incomplete, Stale, Duplicate, Outlier).
2. WHEN a filter is applied, THE Dashboard SHALL update all KPI_Cards, charts, and tables on the current page to reflect the filtered data.
3. THE Filter_Bar SHALL persist the selected filter state in the URL so that filtered views can be bookmarked and shared.
4. THE Filter_Bar SHALL provide a "Reset Filters" option that clears all active filters and returns to the default national view.
5. WHEN a user's role restricts geography access, THE Filter_Bar SHALL only display geography options within the user's permitted scope.
6. THE Dashboard SHALL display a breadcrumb navigation trail reflecting the current geographic filter selection.

---

### Requirement 13: User Roles and Access Control

**User Story:** As a system administrator, I want role-based access control, so that each user sees only the data relevant to their administrative scope.

#### Acceptance Criteria

1. THE Dashboard SHALL support the following user roles: National Ministry User, State User, District User, Block User, and Analyst.
2. WHILE a user is logged in as a National Ministry User, THE Dashboard SHALL provide full India view with all states and national comparison.
3. WHILE a user is logged in as a State User, THE Dashboard SHALL restrict data visibility to the assigned state, its districts, blocks, and villages.
4. WHILE a user is logged in as a District User, THE Dashboard SHALL restrict data visibility to the assigned district, its blocks, villages, SHGs, and households.
5. WHILE a user is logged in as a Block User, THE Dashboard SHALL restrict data visibility to the assigned block, its villages, SHGs, and households.
6. WHILE a user is logged in as an Analyst, THE Dashboard SHALL provide access to detailed data exploration, comparison views, and data export.
7. IF a user attempts to access data outside their permitted geography scope, THEN THE Dashboard SHALL display an "Access Restricted" message and redirect to their permitted scope.

---

### Requirement 14: Dashboard Interactions and Usability

**User Story:** As any user, I want interactive and navigable dashboard features, so that I can explore data efficiently and export findings for reporting.

#### Acceptance Criteria

1. THE Dashboard SHALL support KPI click-to-drilldown, navigating to the relevant detail page or filtered view.
2. THE Dashboard SHALL support map-based filtering — clicking a state or district on the India_Map SHALL apply that geography as a filter.
3. THE Dashboard SHALL support toggling between absolute numbers and percentage views for all applicable KPIs and charts.
4. THE Dashboard SHALL display sortable and searchable tables on all pages with tabular data.
5. THE Dashboard SHALL support export to PDF, Excel, and image formats for all pages and charts.
6. THE Dashboard SHALL display a tooltip for every KPI showing the formula, numerator, denominator, data source, and last updated date.
7. THE Dashboard SHALL display a data source label and last updated timestamp on every page.
8. THE Dashboard SHALL display alert badges on navigation items and KPI_Cards for lagging performance areas.
9. THE Dashboard SHALL support a "Save View / Bookmark" feature to persist the current filter state.
10. WHEN the user is offline, THE Dashboard SHALL display an offline banner and serve the last cached data.
11. THE Dashboard SHALL display clear error and empty-state messages when data is unavailable or a filter returns no results.

---

### Requirement 15: Design System and Accessibility

**User Story:** As a senior government official, I want a professional, accessible, and visually consistent dashboard, so that I can trust the data and use it confidently in review meetings.

#### Acceptance Criteria

1. THE Dashboard SHALL use the following color semantics consistently: green for achievement/growth/positive performance, amber for caution/moderate concern, red for risk/overdue/underperformance, blue for neutral information, purple for digital platform/market linkage, and grey for missing/unavailable/inactive data.
2. THE Dashboard SHALL use color-blind safe indicators — all status information conveyed by color SHALL also be conveyed by an icon, label, or pattern.
3. THE Dashboard SHALL support high contrast design with clear, readable typography at all zoom levels.
4. THE Dashboard SHALL display tooltip labels for all visual chart elements.
5. THE Dashboard SHALL support keyboard navigation for all interactive elements.
6. THE Dashboard SHALL be responsive and usable on desktop, tablet, and large screen displays.
7. THE Dashboard SHALL display skeleton loading states for all KPI_Cards and charts while data is loading.
8. THE Dashboard SHALL display a data confidence indicator wherever source data is incomplete or stale.
9. THE Dashboard SHALL use Indian currency formatting for all monetary values: ₹1,00,000 displayed as "₹1 lakh", ₹1,25,000 as "₹1.25 lakh", ₹10,40,00,000 as "₹10.4 crore".

---

### Requirement 16: Non-Functional Requirements

**User Story:** As a system owner, I want the dashboard to be performant, secure, and maintainable, so that it can be reliably used at national scale.

#### Acceptance Criteria

1. THE Dashboard SHALL load the Executive Overview page within 3 seconds on a standard broadband connection for national-level data.
2. THE Dashboard SHALL support data at national, state, district, block, and village levels without degradation in UI responsiveness.
3. THE Dashboard SHALL implement role-based access control to prevent unauthorized data access.
4. THE Dashboard SHALL display the KPI formula, source system, and last refresh date for every KPI to ensure auditability.
5. THE Dashboard SHALL display the last data refresh date and source sync status on every page.
6. THE Dashboard SHALL support PDF, Excel, and image export for all pages.
7. IF the target PLDs denominator is zero or missing for a KPI calculation, THEN THE Dashboard SHALL display "Not Available" instead of a calculated value.
8. THE Dashboard SHALL handle division-by-zero conditions gracefully for all KPI calculations and display "N/A" with a tooltip explaining the missing denominator.
