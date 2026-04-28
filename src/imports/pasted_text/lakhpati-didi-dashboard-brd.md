Business Requirements Document
Lakhpati Didi Dashboard Design BRD
Project Name: Lakhpati Didi Dashboard
Department: Ministry of Rural Development / NRLM
Document Type: Dashboard Design BRD
Version: 1.0
Prepared For: Product, Data, Design, Engineering, Policy and Program Teams
 
1. Purpose of the Document
This document defines the business, design, functional, data, and user experience requirements for the Lakhpati Didi Dashboard.
The dashboard will act as a national-level decision intelligence platform to monitor the progress of SHG women toward achieving ₹1,00,000+ annual income. It will help officials track program progress, identify gaps, compare geographies, monitor enterprise and income performance, assess credit and market linkage outcomes, and prioritize interventions.
 
2. Dashboard Vision
The Lakhpati Didi Dashboard should not be a basic MIS reporting system. It should be designed as a premium government mission-control dashboard for senior decision-makers and field teams.
The dashboard must help users answer:
1.	How many women have achieved Lakhpati status?
2.	How many Potential Lakhpati Didis have been identified against target?
3.	Which states, districts, blocks, villages and SHGs are leading or lagging?
4.	Which enterprise categories are generating higher income?
5.	Is income improving over time?
6.	Is credit linkage contributing to income growth?
7.	Are market linkages and digital platforms improving sales?
8.	Which households or geographies need urgent support?
9.	Which sectors have high scale-up potential?
10.	What action should officials take next?
 
3. Business Objectives
The dashboard must support the following business objectives:
Objective	Description
Monitor program progress	Track identification, income growth and Lakhpati achievement across geographies.
Improve policy decisions	Provide actionable insights for ministry and state-level planning.
Identify lagging areas	Highlight geographies, SHGs and enterprise categories requiring intervention.
Track income upliftment	Monitor average income, median income, income bands and income growth.
Strengthen enterprise support	Identify high-performing and underperforming enterprise categories.
Improve credit effectiveness	Monitor loan access, utilization, overdue risk and income impact.
Improve market linkage	Track digital sales, Mela App adoption and enterprise market access.
Enable targeted interventions	Recommend support for credit, training, market linkage and vulnerable groups.
Improve data governance	Flag missing, stale, duplicate and inconsistent records.
 
4. Target Users
User Group	Primary Need
Ministry Officials / NRLM Leadership	National-level progress, state ranking, policy decisions, intervention priorities.
State Mission Teams	State, district and block-level monitoring.
District Program Managers	Field-level follow-up, SHG and village-level gaps.
Block Officials	Household, SHG and enterprise-level action tracking.
Data and Policy Analysts	Deep analysis, comparison, export and trend studies.
 
5. Scope
5.1 In Scope
The dashboard will include:
1.	Executive Overview
2.	Lakhpati Progress Tracking
3.	Income Insights
4.	Enterprise Insights
5.	Credit and Financial Inclusion
6.	Market Linkage and Mela App Analytics
7.	Demographic and Inclusion Insights
8.	Time-Based Trends
9.	Geographic Performance
10.	Intervention and Decision Support
11.	Data Quality and Governance
5.2 Out of Scope for Phase 1
The following may be considered in later phases:
Item	Reason
Predictive AI income forecasting	Requires historical clean data and model validation.
Field-level task assignment workflow	May require integration with field staff systems.
Mobile-first data entry	Dashboard is primarily analytics-focused.
Real-time transaction processing	Depends on source system refresh frequency.
Automated SMS/WhatsApp nudges	Requires communication gateway integration.
 
6. Dashboard Information Architecture
The dashboard should be organized into the following navigation structure:
Lakhpati Didi Dashboard
│
├── 1. Executive Overview
├── 2. Lakhpati Progress
├── 3. Income Insights
├── 4. Enterprise Insights
├── 5. Credit & Financial Inclusion
├── 6. Market Linkage & Mela App
├── 7. Demographic Insights
├── 8. Time Trends
├── 9. Geographic Performance
├── 10. Intervention Recommendations
└── 11. Data Quality & Governance
 
7. Page-Wise Dashboard Requirements
7.1 Page 1: Executive Overview
Purpose
To give senior officials a national-level snapshot of Lakhpati Didi progress, income upliftment, credit access, enterprise performance and market linkage.
Key KPIs
KPI	Description
Total Potential Lakhpati Didis Identified	Total women identified as potential candidates.
Target Potential Lakhpati Didis	Target number for identification.
PLD Identification Progress %	Identified PLDs divided by target PLDs.
Current Lakhpati Didis	Women currently earning ₹1,00,000+ annually.
% Women Achieving Lakhpati Status	Share of women achieving Lakhpati status.
Cumulative Lakhpati Achievement	Women who have ever crossed ₹1,00,000 annual income.
New Lakhpati Didis	New achievers in selected month/quarter/year.
Non-Lakhpati Gap	Remaining PLDs yet to reach ₹1,00,000.
Average Annual Income	Mean annual income of participants.
Median Annual Income	Median income to reduce outlier impact.
Total Credit Mobilized	Sum of all loans mobilized.
% HHs Accessing Credit	Share of households with loan access.
% Enterprises with Market Linkage	Enterprises connected to markets.
Total Digital Sales	Sales through Mela App or other digital platforms.
Digital App Adoption Rate	Active users divided by registered users.
Visual Components
Component	Requirement
KPI Cards	Large cards with value, trend, target and RAG status.
India Map	State-wise Lakhpati achievement and lagging regions.
Progress Funnel	Target PLDs → Identified PLDs → Active → Income Growing → Lakhpati.
Trend Line	Cumulative Lakhpati achievement over time.
Insight Cards	Auto-generated key findings and alerts.
Ranking Table	Top and bottom states/districts.
 
7.2 Page 2: Lakhpati Progress Tracking
Purpose
To track the journey from identification to actual Lakhpati achievement.
KPIs
KPI	Formula / Logic
PLD Identification Progress	PLDs Identified / Target PLDs
Current Lakhpati Didis	Count of women with current annual income ≥ ₹1,00,000
% Women Achieving Lakhpati Status	Women with income ≥ ₹1,00,000 / Total eligible women
Cumulative Lakhpati Achievement	Total women who ever crossed ₹1,00,000
New Lakhpati Didis	Count of new achievers in selected period
Lakhpati Achievement Time	Quarters taken to reach ₹1,00,000
Non-Lakhpati Gap	Remaining PLDs yet to achieve Lakhpati status
Design Requirements
Visual	Requirement
Conversion Funnel	Show movement from target to achievement.
Cohort Chart	Show time taken by cohorts to become Lakhpati.
Bar Chart	New Lakhpati Didis by month/quarter.
Line Chart	Cumulative progress over time.
Map	Achievement rate by geography.
Drilldown Table	State → District → Block → Village → SHG → Household.
Important Business Rule
The dashboard must clearly separate:
Metric	Definition
Current Lakhpati Didis	Women whose current annual income is ₹1,00,000 or above.
Cumulative Lakhpati Didis	Women who have ever crossed ₹1,00,000 annual income.
 
7.3 Page 3: Income Insights
Purpose
To analyze income level, income distribution, income quality, income source mix and income growth.
KPIs
KPI	Formula / Logic
Average Annual Income	Total income / total participants
Median Income	Median of income distribution
Annual Income Growth Rate	Current income minus previous income divided by previous income
Income Distribution	Women grouped by income bands
Income Diversification Index	1 - sum of squared income source shares
Monthly / Quarterly Income Trend	Income movement over selected period
Seasonal Performance Index	Seasonal income / annual income
Income Bands
Band
Below ₹50,000
₹50,000–₹75,000
₹75,000–₹1,00,000
₹1,00,000–₹1,50,000
₹1,50,000+
Visual Requirements
Visual	Requirement
Histogram	Income distribution across women/households.
Waterfall Chart	Movement across income bands.
Line Chart	Income trend over month/quarter/year.
Stacked Bar	Income source contribution.
Heatmap	Seasonal income variation.
Box Plot / Percentile View	Income spread and outliers.
Formatting Rule
All income values must use Indian currency formatting:
Raw Value	Display
100000	₹1 lakh
125000	₹1.25 lakh
104000000	₹10.4 crore
98000	₹98,000
 
7.4 Page 4: Enterprise Insights
Purpose
To understand which enterprise types and sectors are generating income, scaling well and requiring support.
KPIs
KPI	Formula / Logic
% HHs with Farm Enterprises	HHs with farm enterprises / total HHs
% HHs with Non-Farm Enterprises	HHs with non-farm enterprises / total HHs
Average Income by Enterprise Type	Income per category / number of enterprises
Enterprise Productivity Index	Output per unit
Enterprise Growth Rate	Income current period minus previous period divided by previous period
Top Performing Sectors	Ranking by income and growth
Underperforming Enterprise Ratio	Low-growth enterprises / total enterprises
Scale-Up Potential Score	Weighted composite score
Enterprise Categories
Farm / Allied	Non-Farm
Agriculture	Handicrafts
Livestock	Food processing
Dairy	Retail
Poultry	Services
Fisheries	Other non-farm activities
Visual Requirements
Visual	Requirement
Treemap	Enterprise categories by total income.
Bar Chart	Average income by enterprise type.
Scatter Plot	Income vs growth vs scale-up potential.
Ranking Table	Top and bottom enterprise sectors.
Map	Enterprise performance by geography.
Heatmap	Underperforming enterprise categories.
 
7.5 Page 5: Credit and Financial Inclusion
Purpose
To assess whether credit access is improving enterprise growth and income outcomes.
KPIs
KPI	Formula / Logic
% HHs Accessing Credit	HHs with loans / total HHs
Total Credit Mobilized	Sum of loan amount
Loan Utilization Rate	Utilized amount / disbursed amount
NPA / Overdue Ratio	Overdue amount / total outstanding
Credit-to-Income Ratio	Loan amount / annual income
Loan Disbursement Trend	Loan amount disbursed over time
Visual Requirements
Visual	Requirement
Credit Funnel	Eligible → Applied → Approved → Disbursed → Utilized.
Time Series	Loan disbursement trend.
Risk Heatmap	Overdue/NPA risk by geography.
Scatter Plot	Credit amount vs income growth.
Comparison Chart	Credit-linked vs non-credit-linked income growth.
Ranking Table	Districts by credit access and overdue risk.
Risk Flags
The system must flag:
1.	High credit-to-income ratio
2.	Low loan utilization after disbursement
3.	High overdue ratio
4.	Loan received but no income growth
5.	Low credit access in high-potential areas
 
7.6 Page 6: Market Linkage and Mela App Analytics
Purpose
To measure market access, digital commerce, Mela App usage and sales outcomes.
KPIs
KPI	Formula / Logic
% Enterprises with Market Linkage	Linked enterprises / total enterprises
Total Sales through Digital Platforms	Sum of order values
Average Order Value	Total sales / number of orders
Market Access Growth Rate	Current sales minus previous sales divided by previous sales
Digital App Adoption Rate	Active users / registered users
Digital App Adoption Trend	Active usage over time
Visual Requirements
Visual	Requirement
Sales Trend Chart	Digital sales by month/quarter.
Adoption Funnel	Registered → Active → Seller → Repeat seller.
Comparison Chart	Market-linked vs non-market-linked income.
AOV Trend	Average order value over time.
Product Ranking	Top product/enterprise categories by sales.
Map	Market linkage penetration by geography.
 
7.7 Page 7: Demographic and Inclusion Insights
Purpose
To ensure inclusive participation and identify vulnerable groups needing priority support.
KPIs
KPI	Formula / Logic
Participation by Demographic Group	Group participation / total
Education-Level Distribution	Count/share by education level
Enterprise Uptake by Age Group	Enterprise participation by age category
Vulnerability Index	Composite vulnerability score
Lakhpati Achievement by Group	Achievement rate by demographic group
Credit Access by Vulnerable Group	Loan access by vulnerability category
Market Linkage by Group	Market linkage by demographic category
Visual Requirements
Visual	Requirement
Donut Chart	Demographic composition.
Bar Chart	Education-level distribution.
Matrix	Age group vs enterprise uptake.
Heatmap	Vulnerability by geography.
Comparison Chart	Achievement by demographic group.
 
7.8 Page 8: Time-Based Trends
Purpose
To track program movement over months, quarters and financial years.
KPIs
KPI
Monthly income trend
Quarterly income trend
Enterprise creation rate
Loan disbursement trend
Seasonal performance index
Digital app adoption trend
New Lakhpati Didis by period
Time Logic
The dashboard should support Indian financial year logic:
Financial Year = April to March
Example: FY 2025-26 = April 2025 to March 2026
Visual Requirements
Visual	Requirement
Line Chart	Income and achievement trend.
Bar Chart	New Lakhpati Didis by month/quarter.
Area Chart	Credit and sales movement.
Seasonal Heatmap	Month-wise seasonality.
Trend Comparison	Current FY vs previous FY.
 
7.9 Page 9: Geographic Performance
Purpose
To provide a map-first drilldown for national, state, district, block, village and SHG-level performance.
Geography Hierarchy
India
→ State
→ District
→ Block
→ Village
→ SHG
→ Household
→ Individual Woman
Geographic Performance Metrics
Metric
PLD identification progress
Lakhpati achievement rate
Income growth rate
Credit access
Market linkage
Enterprise growth
Overdue risk
Digital adoption
Data completeness
Visual Requirements
Visual	Requirement
India Map	State-wise performance.
Drilldown Map	District/block performance.
Ranking Table	Top and bottom geographies.
Heatmap	Lagging areas.
Comparison View	Compare two states/districts/blocks.
 
7.10 Page 10: Intervention and Decision Support
Purpose
To move the dashboard from passive reporting to actionable decision support.
Classification Categories
The system should classify geographies, SHGs, households and enterprises into:
Category	Meaning
High Performing	Strong achievement and income growth.
On Track	Progressing as expected.
Needs Credit Support	Low credit access despite income potential.
Needs Market Linkage	Enterprise exists but lacks market access.
Needs Enterprise Training	Enterprise income or productivity is low.
High Overdue Risk	Credit repayment risk is high.
High Scale-Up Potential	Strong growth and income opportunity.
High Vulnerability	Household requires priority support.
Data Quality Issue	Decision cannot be made due to poor data.
Recommendation Card Format
Each recommendation should include:
Field	Description
Problem Detected	What issue was identified.
Evidence	KPI or trend supporting the issue.
Suggested Intervention	Recommended action.
Priority	High / Medium / Low.
Responsible Level	Ministry / State / District / Block.
Expected Impact	Likely improvement area.
Example Insight Cards
District A has strong PLD identification but weak Lakhpati conversion.
Suggested action: Review enterprise support and credit linkage gaps.
Priority: High.
Households in the ₹75,000–₹1,00,000 income band are closest to conversion.
Suggested action: Prioritize them for market linkage and working capital support.
Priority: High.
Block B has high loan disbursement but low utilization.
Suggested action: Conduct loan utilization audit and enterprise mentoring.
Priority: Medium.
 
7.11 Page 11: Data Quality and Governance
Purpose
To ensure that dashboard decisions are based on reliable, complete and fresh data.
Data Quality Metrics
Metric	Description
Data Completeness %	Share of mandatory fields populated.
Data Freshness	Time since last update.
Duplicate Records	Duplicate women/household/SHG records.
Missing Income Records	Records without income data.
Missing Enterprise Type	Enterprise exists but category missing.
Missing Loan Utilization	Loan data incomplete.
Inconsistent Geography Mapping	Invalid state/district/block linkage.
Incomplete Mela App Linkage	Enterprise not mapped to digital platform data.
Records without SHG Mapping	Women/households not linked to SHG.
Source Sync Status
Source System	Status Requirement
LokOS App	Last sync, record count, error count.
DAR App	Last sync, record count, error count.
Bank Loan App	Last sync, record count, error count.
Mela App	Last sync, record count, error count.
SHG Records	Last sync, record count, error count.
 
8. Global Filters
The dashboard must support the following filters:
Filter	Values
Geography	State, District, Block, Village, SHG
Time Period	Month, Quarter, Financial Year, Custom Date Range
Enterprise Type	Farm, Non-Farm, Allied, Services, Retail, etc.
Enterprise Category	Dairy, Poultry, Food Processing, Handicrafts, etc.
Income Band	Below ₹50k, ₹50k–₹75k, ₹75k–₹1L, ₹1L–₹1.5L, ₹1.5L+
Lakhpati Status	Current Lakhpati, Cumulative Lakhpati, Non-Lakhpati
Credit Status	No loan, Applied, Approved, Disbursed, Utilized, Overdue
Market Linkage Status	Linked, Not Linked
Digital App Status	Registered, Active, Seller, Repeat Seller
Demographic Group	Age, education, social category, vulnerability category
Data Quality Status	Complete, incomplete, stale, duplicate, outlier
 
9. User Roles and Access
Role	Access
National Ministry User	Full India view with all states and national comparison.
State User	State, district, block and village-level data for assigned state.
District User	District, block, village, SHG and household-level data for assigned district.
Block User	Block, village, SHG and household-level view.
Analyst	Detailed data exploration, comparison and exports.
 
10. Dashboard Interactions
The dashboard must support:
1.	KPI click-to-drilldown
2.	Map-based filtering
3.	State/district/block comparison
4.	Absolute number and percentage toggle
5.	Sortable and searchable tables
6.	Export to PDF, Excel and image
7.	Tooltip for every KPI formula
8.	Data source and last updated label
9.	Alert badges for lagging performance
10.	Breadcrumb navigation for drilldowns
11.	Reset filters option
12.	Save view / bookmark filter state
 
11. Data Model Requirements
The dashboard should be built around the following core entities:
Entity	Key Attributes
Woman	ID, name/code, age, education, demographic group, SHG ID, household ID
Household	Household ID, village, income, vulnerability category
SHG	SHG ID, SHG name, village, block, district, state
Geography	State, district, block, village codes
Enterprise	Enterprise ID, type, category, start date, productivity, income
Income Source	Source type, amount, period, enterprise mapping
Loan	Loan ID, amount, date, utilization, outstanding, overdue
Market Order	Order ID, amount, platform, product category, date
Digital User	User ID, registration status, active status, app usage
Time Period	Month, quarter, financial year
 
12. KPI Calculation Rules
For every KPI, the dashboard must define:
Rule
Numerator
Denominator
Source system
Refresh frequency
Calculation period
Missing value treatment
Duplicate handling
Division-by-zero handling
Data confidence indicator
Last updated date
Example KPI Rule
Field	Value
KPI	PLD Identification Progress
Numerator	Number of PLDs identified
Denominator	Target PLDs
Formula	PLDs Identified / Target PLDs
Display	Percentage
Drilldown	State → District → Block → Village
Data Source	LokOS / SHG records
Edge Case	If target is zero or missing, show “Not Available”
 
13. Design System Requirements
13.1 Design Style
The dashboard should feel:
Attribute	Requirement
Professional	Suitable for senior government review.
Clean	Avoid unnecessary clutter.
Data-rich	Support deep analytics.
Executive	Important KPIs must be visible first.
Actionable	Insights and recommendations must be highlighted.
Trustworthy	Data source, freshness and quality indicators must be visible.
13.2 Color Usage
Color	Meaning
Green	Achievement, growth, positive performance
Amber	Caution, moderate concern
Red	Risk, overdue, underperformance
Blue	Neutral information
Purple	Digital platform / market linkage
Grey	Missing, unavailable or inactive data
13.3 Visual Components
Component
KPI cards
India map
Drilldown panels
Insight cards
Ranking tables
Trend charts
Heatmaps
Funnel charts
Cohort charts
Scatter plots
Exportable reports
13.4 Accessibility Requirements
The dashboard must support:
1.	High contrast design
2.	Clear readable typography
3.	Color-blind safe indicators
4.	Tooltip labels for visuals
5.	Keyboard navigation where applicable
6.	Responsive design for desktop, tablet and large screens
7.	Clear error and empty-state messages
 
14. Non-Functional Requirements
Requirement	Description
Performance	Executive dashboard should load within acceptable time for large datasets.
Scalability	Must support national, state, district, block and village-level data.
Security	Role-based access control required.
Auditability	KPI formulas and source systems must be traceable.
Availability	Dashboard should be available to authorized users during business hours and review meetings.
Data Freshness	Last refresh date and source sync status must be visible.
Exportability	PDF, Excel and image export required.
Maintainability	KPI logic should be configurable where possible.
 
15. Alerts and Notifications
The dashboard should show alerts for:
Alert Type	Trigger Example
Low PLD Identification	Identification progress below threshold.
Low Lakhpati Conversion	High PLD count but low achievement.
High Non-Lakhpati Gap	Large number of PLDs below ₹1 lakh.
Low Income Growth	Income growth below expected rate.
High Credit Risk	High overdue or NPA ratio.
Low Loan Utilization	Disbursed loan not used productively.
Low Market Linkage	High enterprise count but low market linkage.
Data Quality Issue	Missing or stale data above threshold.
 
16. Key Assumptions
1.	The dashboard will use the attached KPI definitions as the primary business logic source.
2.	Annual income will be measured consistently across all source systems.
3.	The dashboard will support Indian financial year reporting from April to March.
4.	Data from LokOS, DAR, Bank Loan App, Mela App and SHG records will be integrated.
5.	User roles will determine geography-level access.
6.	Real-time visibility depends on source system refresh frequency.
7.	Current Lakhpati and cumulative Lakhpati will be treated as separate metrics.
8.	Data quality indicators will be shown wherever source data is incomplete or stale.
 
17. Open Questions / Clarifications Required
Area	Clarification Needed
Total Women Denominator	Should Lakhpati % use all SHG women, all registered women or only identified PLDs?
Income Definition	Should income mean gross revenue, net income or household-level annual income?
Previous Income Baseline	Should growth compare with previous year, previous quarter or enrollment baseline?
Scale-Up Potential Score	What weights should be used for income, growth, credit, market linkage and productivity?
Vulnerability Index	What variables and weights should define vulnerability?
Productivity Index	How should productivity be standardized across farm, livestock, retail and service enterprises?
Data Refresh	Should the dashboard refresh daily, weekly, monthly or in near-real time?
Role Access	Should state/district users be restricted to their administrative geography only?
Data Quality Thresholds	What percentage of missing/stale data should trigger red/amber alerts?
Intervention Ownership	Which level owns which recommendation: ministry, state, district or block?
 
18. Success Metrics
The dashboard will be considered successful if it improves:
Success Metric	Description
Dashboard adoption	Number of active users across ministry/state/district levels.
Data-to-decision time	Reduction in time needed to identify lagging areas.
Lakhpati conversion rate	Increase in women crossing ₹1 lakh annual income.
Intervention targeting	Better identification of households/geographies needing support.
Credit effectiveness	Improved relationship between credit access and income growth.
Market linkage impact	Increased sales and income from market-linked enterprises.
Data quality	Reduction in missing, duplicate and stale records.
 
19. Final Recommendation
This BRD should be used as the foundation for:
1.	UI/UX wireframes
2.	Data model design
3.	KPI logic documentation
4.	API and source system integration planning
5.	Dashboard development in Power BI, Tableau, React, Superset or another analytics platform
6.	Stakeholder review with NRLM / Ministry teams

