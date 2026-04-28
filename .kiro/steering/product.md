# Product: Lakhpati Didi Dashboard

A React-based analytics dashboard for tracking India's **Lakhpati Didi** program under the National Rural Livelihoods Mission (NRLM). The program aims to help rural women achieve annual incomes of ₹1,00,000+ (one lakh rupees).

## Purpose
Provides program officers and administrators with data-driven insights across:
- **Lakhpati Progress** — women crossing the ₹1L income threshold
- **Income Insights** — income distribution and sources
- **Enterprise Insights** — rural enterprise categories and growth
- **Credit & Finance** — credit mobilization and access
- **Market Linkage** — digital and physical market connections
- **Demographics** — beneficiary profiles
- **Geographic Performance** — state/district/block level drill-down
- **Time Trends** — monthly and quarterly program trends
- **Interventions** — training and support programs
- **Data Quality** — completeness and reliability scores

## Domain Context
- India's fiscal year runs April–March (Q1: Apr–Jun, Q2: Jul–Sep, Q3: Oct–Dec, Q4: Jan–Mar)
- Currency formatting uses Indian numbering: lakh (1,00,000), crore (1,00,00,000)
- Geographic hierarchy: National → State → District → Block
- Data source: LokOS App (field data collection system)

## Current Status
Production-ready frontend (~90% complete). Backend integration pending — currently uses MSW mock API.
