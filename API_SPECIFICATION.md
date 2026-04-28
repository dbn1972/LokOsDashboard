# Lakhpati Didi Dashboard - API Specification

## Base Configuration

- **Base URL**: Environment variable `VITE_API_BASE_URL`
- **Authentication**: Bearer Token (JWT)
  - Token stored in localStorage or secure cookie
  - Auto-refresh on 401 responses
  - Token expiry: 24 hours
- **Response Format**: JSON
- **Date Format**: ISO 8601 (YYYY-MM-DD)
- **Number Format**: Numbers without formatting (client-side formatting)
- **Financial Year**: April to March (FY 2025-26 = Apr 2025 to Mar 2026)

## Common Request Headers

```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
```

## Common Query Parameters

All endpoints support optional filtering:

- `state` (string): Filter by state name
- `district` (string): Filter by district name
- `block` (string): Filter by block name (requires district)
- `startDate` (string): Start date (YYYY-MM-DD)
- `endDate` (string): End date (YYYY-MM-DD)
- `fy` (string): Financial year (e.g., "2025-26")
- `quarter` (string): Quarter filter - Q1, Q2, Q3, Q4 (requires fy)

## API Endpoints

### 1. National Summary Dashboard

#### GET `/dashboard/national-summary`

**Description**: Returns national-level KPI metrics for Executive Overview

**Response**:
```json
{
  "status": "success",
  "data": {
    "totalPLDsIdentified": 3200000,
    "targetPLDs": 3500000,
    "currentLakhpatiDidis": 945000,
    "avgIncome": 94000,
    "medianIncome": 82000,
    "totalCredit": 36200000000,
    "creditAccessPercent": 65,
    "marketLinkagePercent": 42,
    "digitalSales": 120000000,
    "digitalAdoptionRate": 68,
    "lastUpdated": "2026-04-27T10:30:00Z"
  }
}
```

---

### 2. Monthly Trends

#### GET `/dashboard/monthly-trends`

**Description**: Returns time-series data for charts

**Query Parameters**:
- `months` (number): Number of months to return (default: 12, max: 36)

**Response**:
```json
{
  "status": "success",
  "data": {
    "trends": [
      {
        "month": "Apr 2025",
        "lakhpatiDidis": 825000,
        "income": 88000,
        "credit": 32500000000,
        "date": "2025-04-01"
      },
      {
        "month": "May 2025",
        "lakhpatiDidis": 842000,
        "income": 89500,
        "credit": 33100000000,
        "date": "2025-05-01"
      }
      // ... more months
    ]
  }
}
```

---

### 3. State Performance

#### GET `/dashboard/states`

**Description**: Returns state-wise performance data

**Query Parameters**:
- `sortBy` (string): Field to sort by (default: "name")
- `order` (string): "asc" or "desc" (default: "asc")

**Response**:
```json
{
  "status": "success",
  "data": {
    "states": [
      {
        "name": "Uttar Pradesh",
        "pldsIdentified": 425000,
        "targetPLDs": 472000,
        "lakhpatiDidis": 125000,
        "income": 92000,
        "creditAccess": 68,
        "achievementRate": 29.4
      },
      {
        "name": "Maharashtra",
        "pldsIdentified": 385000,
        "targetPLDs": 397000,
        "lakhpatiDidis": 142000,
        "income": 98000,
        "creditAccess": 72,
        "achievementRate": 36.9
      }
      // ... more states
    ]
  }
}
```

---

### 4. Lakhpati Conversion Funnel

#### GET `/dashboard/funnel`

**Description**: Returns funnel stage data

**Response**:
```json
{
  "status": "success",
  "data": {
    "funnel": [
      {
        "stage": "Target PLDs",
        "value": 3500000,
        "percentage": 100
      },
      {
        "stage": "PLDs Identified",
        "value": 3200000,
        "percentage": 91.4
      },
      {
        "stage": "SHG Members",
        "value": 2850000,
        "percentage": 89.1
      },
      {
        "stage": "Earning ₹50K-₹1L",
        "value": 1520000,
        "percentage": 53.3
      },
      {
        "stage": "Current Lakhpati Didis",
        "value": 945000,
        "percentage": 62.2
      }
    ]
  }
}
```

---

### 5. Income Distribution

#### GET `/dashboard/income-bands`

**Description**: Returns income distribution by bands

**Response**:
```json
{
  "status": "success",
  "data": {
    "bands": [
      {
        "band": "Below ₹25,000",
        "count": 285000,
        "percentage": 8.9
      },
      {
        "band": "₹25,000-₹50,000",
        "count": 720000,
        "percentage": 22.5
      },
      {
        "band": "₹50,000-₹75,000",
        "count": 675000,
        "percentage": 21.1
      },
      {
        "band": "₹75,000-₹1,00,000",
        "count": 680000,
        "percentage": 21.3
      },
      {
        "band": "₹1,00,000-₹1,50,000",
        "count": 685000,
        "percentage": 21.4
      },
      {
        "band": "₹1,50,000+",
        "count": 155000,
        "percentage": 4.8
      }
    ]
  }
}
```

---

### 6. Income Sources

#### GET `/dashboard/income-sources`

**Description**: Returns income source breakdown

**Response**:
```json
{
  "status": "success",
  "data": {
    "sources": [
      {
        "source": "Farm Enterprises",
        "value": 42,
        "avgIncome": 95000
      },
      {
        "source": "Non-Farm Enterprises",
        "value": 35,
        "avgIncome": 105000
      },
      {
        "source": "Livestock & Dairy",
        "value": 15,
        "avgIncome": 78000
      },
      {
        "source": "Other Sources",
        "value": 8,
        "avgIncome": 65000
      }
    ]
  }
}
```

---

### 7. Enterprise Performance

#### GET `/dashboard/enterprises`

**Description**: Returns enterprise category data

**Response**:
```json
{
  "status": "success",
  "data": {
    "categories": [
      {
        "category": "Food Processing",
        "count": 285000,
        "avgIncome": 125000,
        "growth": 28
      },
      {
        "category": "Tailoring",
        "count": 425000,
        "avgIncome": 95000,
        "growth": 18
      },
      {
        "category": "Handicrafts",
        "count": 185000,
        "avgIncome": 88000,
        "growth": 15
      },
      {
        "category": "Dairy",
        "count": 345000,
        "avgIncome": 82000,
        "growth": 12
      },
      {
        "category": "Poultry",
        "count": 165000,
        "avgIncome": 78000,
        "growth": 14
      },
      {
        "category": "Agriculture",
        "count": 580000,
        "avgIncome": 92000,
        "growth": 16
      },
      {
        "category": "Handloom",
        "count": 125000,
        "avgIncome": 105000,
        "growth": 24
      },
      {
        "category": "Beauty & Wellness",
        "count": 95000,
        "avgIncome": 98000,
        "growth": 22
      }
    ]
  }
}
```

---

### 8. Credit & Finance Metrics

#### GET `/dashboard/credit-summary`

**Description**: Returns credit and finance KPIs

**Response**:
```json
{
  "status": "success",
  "data": {
    "creditAccessPercent": 65,
    "totalCreditMobilized": 36200000000,
    "utilizationRate": 89,
    "overdueRatio": 5.2,
    "creditToIncomeRatio": 1.8
  }
}
```

---

### 9. Credit Funnel

#### GET `/dashboard/credit-funnel`

**Description**: Returns credit access funnel data

**Response**:
```json
{
  "status": "success",
  "data": {
    "funnel": [
      {
        "stage": "Eligible",
        "value": 3200000
      },
      {
        "stage": "Applied",
        "value": 2650000
      },
      {
        "stage": "Approved",
        "value": 2280000
      },
      {
        "stage": "Disbursed",
        "value": 2080000
      },
      {
        "stage": "Utilized",
        "value": 1852000
      }
    ]
  }
}
```

---

### 10. District Risk Analysis

#### GET `/dashboard/district-risk`

**Description**: Returns credit risk data by district

**Query Parameters**:
- `limit` (number): Number of districts to return (default: 10)

**Response**:
```json
{
  "status": "success",
  "data": {
    "districts": [
      {
        "district": "District A",
        "state": "Uttar Pradesh",
        "creditAccess": 82,
        "overdueRatio": 2.5
      },
      {
        "district": "District B",
        "state": "Maharashtra",
        "creditAccess": 75,
        "overdueRatio": 4.8
      }
      // ... more districts
    ]
  }
}
```

---

### 11. Market Linkage Metrics

#### GET `/dashboard/market-linkage`

**Description**: Returns market linkage and digital adoption data

**Response**:
```json
{
  "status": "success",
  "data": {
    "marketLinkedPercent": 42,
    "digitalSales": 120000000,
    "appAdoptionRate": 68,
    "registeredUsers": 2850000,
    "activeUsers": 1938000,
    "totalTransactions": 485000,
    "avgTransactionValue": 2475
  }
}
```

---

### 12. Digital Adoption Funnel

#### GET `/dashboard/digital-funnel`

**Description**: Returns digital platform adoption funnel

**Response**:
```json
{
  "status": "success",
  "data": {
    "funnel": [
      {
        "stage": "Registered",
        "value": 2850000
      },
      {
        "stage": "Verified",
        "value": 2565000
      },
      {
        "stage": "Active (30 days)",
        "value": 1938000
      },
      {
        "stage": "Listed Products",
        "value": 1197000
      },
      {
        "stage": "Made Sales",
        "value": 768000
      }
    ]
  }
}
```

---

### 13. Demographics Data

#### GET `/dashboard/demographics`

**Description**: Returns demographic distribution data

**Response**:
```json
{
  "status": "success",
  "data": {
    "socialCategories": [
      {
        "category": "SC",
        "count": 768000,
        "percentage": 24,
        "lakhpatiDidis": 198000
      },
      {
        "category": "ST",
        "count": 544000,
        "percentage": 17,
        "lakhpatiDidis": 125000
      },
      {
        "category": "OBC",
        "count": 1280000,
        "percentage": 40,
        "lakhpatiDidis": 395000
      },
      {
        "category": "General",
        "count": 608000,
        "percentage": 19,
        "lakhpatiDidis": 227000
      }
    ],
    "educationLevels": [
      {
        "level": "Illiterate",
        "percentage": 18
      },
      {
        "level": "Primary",
        "percentage": 32
      },
      {
        "level": "Secondary",
        "percentage": 28
      },
      {
        "level": "Higher Secondary",
        "percentage": 15
      },
      {
        "level": "Graduate+",
        "percentage": 7
      }
    ],
    "ageGroups": [
      {
        "group": "18-25",
        "percentage": 15
      },
      {
        "group": "26-35",
        "percentage": 35
      },
      {
        "group": "36-45",
        "percentage": 32
      },
      {
        "group": "46-55",
        "percentage": 14
      },
      {
        "group": "55+",
        "percentage": 4
      }
    ],
    "vulnerableGroups": {
      "widows": 256000,
      "pwdWomen": 96000,
      "singleWomen": 128000
    }
  }
}
```

---

### 14. Quarterly Performance

#### GET `/dashboard/quarterly-trends`

**Description**: Returns quarterly aggregated data

**Query Parameters**:
- `fy` (string): Financial year (e.g., "2025-26")

**Response**:
```json
{
  "status": "success",
  "data": {
    "quarters": [
      {
        "quarter": "Q1 FY 2025-26",
        "lakhpatiDidis": 842000,
        "avgIncome": 89000,
        "credit": 33100000000,
        "newEnterprises": 85000
      },
      {
        "quarter": "Q2 FY 2025-26",
        "lakhpatiDidis": 895000,
        "avgIncome": 91500,
        "credit": 34800000000,
        "newEnterprises": 92000
      },
      {
        "quarter": "Q3 FY 2025-26",
        "lakhpatiDidis": 920000,
        "avgIncome": 92500,
        "credit": 35600000000,
        "newEnterprises": 78000
      },
      {
        "quarter": "Q4 FY 2025-26",
        "lakhpatiDidis": 945000,
        "avgIncome": 94000,
        "credit": 36200000000,
        "newEnterprises": 68000
      }
    ]
  }
}
```

---

### 15. AI Insights & Interventions

#### GET `/dashboard/ai-insights`

**Description**: Returns AI-generated insights and recommendations

**Query Parameters**:
- `priority` (string): Filter by priority ("high", "medium", "low")
- `limit` (number): Number of insights to return (default: 10)

**Response**:
```json
{
  "status": "success",
  "data": {
    "insights": [
      {
        "id": "insight-001",
        "title": "High Conversion Opportunity",
        "description": "680,000 women earning ₹75K-₹1L are closest to Lakhpati status. Targeted support could convert 45% within 6 months.",
        "impact": "high",
        "type": "opportunity",
        "metric": "680K potential converters",
        "recommendedActions": [
          "Provide skill upgrade training",
          "Facilitate credit access",
          "Connect to better markets"
        ],
        "estimatedBenefit": 306000,
        "priority": "high"
      },
      {
        "id": "insight-002",
        "title": "Food Processing Momentum",
        "description": "Food processing shows 28% growth with ₹1.25L average income. Scale-up potential identified in 12 high-performing districts.",
        "impact": "medium",
        "type": "trend",
        "metric": "+28% growth rate",
        "recommendedActions": [
          "Establish processing units",
          "Provide machinery support",
          "Create market linkages"
        ],
        "districts": ["District X", "District Y"],
        "priority": "medium"
      }
    ]
  }
}
```

---

### 16. District Classifications

#### GET `/dashboard/district-classifications`

**Description**: Returns district performance classifications

**Response**:
```json
{
  "status": "success",
  "data": {
    "classifications": {
      "topPerformers": 85,
      "onTrack": 142,
      "needsSupport": 98,
      "critical": 47
    },
    "districts": [
      {
        "district": "District Name",
        "state": "State Name",
        "classification": "topPerformers",
        "achievementRate": 45.2,
        "score": 87.5
      }
      // ... more districts
    ]
  }
}
```

---

### 17. Data Quality Metrics

#### GET `/dashboard/data-quality`

**Description**: Returns data source sync status and quality metrics

**Response**:
```json
{
  "status": "success",
  "data": {
    "sources": [
      {
        "name": "NRLM MIS",
        "lastSync": "2026-04-27T09:30:00Z",
        "status": "success",
        "recordsProcessed": 3245678,
        "syncFrequency": "daily"
      },
      {
        "name": "Banking Partner APIs",
        "lastSync": "2026-04-27T10:15:00Z",
        "status": "success",
        "recordsProcessed": 2080450,
        "syncFrequency": "hourly"
      },
      {
        "name": "Mela App Database",
        "lastSync": "2026-04-27T10:25:00Z",
        "status": "success",
        "recordsProcessed": 1938245,
        "syncFrequency": "real-time"
      },
      {
        "name": "State Government Portals",
        "lastSync": "2026-04-27T08:45:00Z",
        "status": "warning",
        "recordsProcessed": 850120,
        "syncFrequency": "daily",
        "message": "2 states pending update"
      },
      {
        "name": "Field Survey Data",
        "lastSync": "2026-04-26T18:30:00Z",
        "status": "error",
        "recordsProcessed": 0,
        "syncFrequency": "weekly",
        "message": "Connection timeout - retry scheduled"
      }
    ],
    "qualityMetrics": {
      "completeness": 94.5,
      "accuracy": 98.2,
      "timeliness": 91.8,
      "consistency": 96.5
    },
    "fieldCompleteness": {
      "pldId": 100,
      "name": 99.8,
      "aadhaar": 98.5,
      "income": 94.2,
      "bankAccount": 96.8,
      "enterprise": 89.5,
      "mobileNumber": 97.2
    }
  }
}
```

---

### 18. Geographic Performance (Map Data)

#### GET `/dashboard/geographic-performance`

**Description**: Returns geographic performance data for India map

**Response**:
```json
{
  "status": "success",
  "data": {
    "states": [
      {
        "name": "Uttar Pradesh",
        "code": "UP",
        "achievementRate": 90,
        "lakhpatiDidis": 125000,
        "coordinates": {
          "latitude": 26.8467,
          "longitude": 80.9462
        }
      },
      {
        "name": "Maharashtra",
        "code": "MH",
        "achievementRate": 97,
        "lakhpatiDidis": 142000,
        "coordinates": {
          "latitude": 19.7515,
          "longitude": 75.7139
        }
      }
      // ... more states
    ]
  }
}
```

---

### 19. Time to Achievement Cohort

#### GET `/dashboard/achievement-cohort`

**Description**: Returns time-to-achievement distribution

**Response**:
```json
{
  "status": "success",
  "data": {
    "cohorts": [
      {
        "quarters": "< 2 Quarters",
        "count": 125000,
        "percentage": 13.2
      },
      {
        "quarters": "2-4 Quarters",
        "count": 285000,
        "percentage": 30.2
      },
      {
        "quarters": "4-6 Quarters",
        "count": 320000,
        "percentage": 33.9
      },
      {
        "quarters": "6-8 Quarters",
        "count": 165000,
        "percentage": 17.5
      },
      {
        "quarters": "> 8 Quarters",
        "count": 50000,
        "percentage": 5.3
      }
    ]
  }
}
```

---

### 20. Seasonal Performance

#### GET `/dashboard/seasonal-performance`

**Description**: Returns month-wise seasonal income patterns

**Response**:
```json
{
  "status": "success",
  "data": {
    "months": [
      {
        "month": "Apr",
        "income": 72000,
        "seasonalIndex": 76.6
      },
      {
        "month": "May",
        "income": 68000,
        "seasonalIndex": 72.3
      },
      {
        "month": "Jun",
        "income": 75000,
        "seasonalIndex": 79.8
      },
      {
        "month": "Jul",
        "income": 82000,
        "seasonalIndex": 87.2
      },
      {
        "month": "Aug",
        "income": 88000,
        "seasonalIndex": 93.6
      },
      {
        "month": "Sep",
        "income": 95000,
        "seasonalIndex": 101.1
      },
      {
        "month": "Oct",
        "income": 105000,
        "seasonalIndex": 111.7
      },
      {
        "month": "Nov",
        "income": 98000,
        "seasonalIndex": 104.3
      },
      {
        "month": "Dec",
        "income": 92000,
        "seasonalIndex": 97.9
      },
      {
        "month": "Jan",
        "income": 85000,
        "seasonalIndex": 90.4
      },
      {
        "month": "Feb",
        "income": 88000,
        "seasonalIndex": 93.6
      },
      {
        "month": "Mar",
        "income": 94000,
        "seasonalIndex": 100.0
      }
    ]
  }
}
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "status": "error",
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": "Additional context (optional)"
  }
}
```

### Common Error Codes:

- `AUTH_REQUIRED` - Authentication required (401)
- `AUTH_INVALID` - Invalid authentication token (401)
- `FORBIDDEN` - Insufficient permissions (403)
- `NOT_FOUND` - Resource not found (404)
- `VALIDATION_ERROR` - Invalid request parameters (400)
- `SERVER_ERROR` - Internal server error (500)
- `SERVICE_UNAVAILABLE` - Service temporarily unavailable (503)

### Error Handling Strategy:

- **Client Behavior**: Display user-friendly error message
- **No Fallback**: Do not fallback to cached or mock data on errors
- **Retry Logic**: Automatic retry with exponential backoff (max 3 attempts)
- **401 Errors**: Attempt token refresh, redirect to login if refresh fails
- **Network Errors**: Show "Network error. Please check your connection." message

---

## Rate Limiting

- Rate limit: 1000 requests per hour per API key
- Rate limit headers included in response:
  - `X-RateLimit-Limit`: Total requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: UTC timestamp when limit resets

---

## Data Update Frequency

- **Update Schedule**: Daily (automated overnight processing)
- **Server-side Cache**: JSON data cached in Azure Blob Storage
- **Cache Refresh**: Daily at 2:00 AM IST
- **Client-side Caching**: Recommended cache durations below

## Caching Recommendations

Client-side cache durations (data updates daily):

- National summary: Cache for 4 hours
- Monthly trends: Cache for 6 hours
- Quarterly trends: Cache for 12 hours
- State/district/block data: Cache for 4 hours
- AI insights: Cache for 12 hours
- Data quality: Cache for 1 hour

---

## WebSocket Support (Optional)

For real-time updates:

```
wss://api.lakhpatididi.gov.in/v1/ws
```

Subscribe to topics:
- `national-summary` - Real-time national metrics
- `state-updates` - State-level updates
- `alerts` - System alerts and notifications
