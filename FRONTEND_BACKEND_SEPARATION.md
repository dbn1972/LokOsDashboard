# Frontend/Backend Separation - Lakhpati Didi Dashboard

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     USER'S BROWSER                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           FRONTEND (React App)                        │  │
│  │  - UI/UX Components                                   │  │
│  │  - State Management (React Query)                     │  │
│  │  - Client-side Routing (React Router)                │  │
│  │  - Data Visualization (Recharts)                      │  │
│  │  - Authentication (JWT Token Storage)                 │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            │ REST API Calls
                            │ (JWT Bearer Token)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND SERVER                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           API SERVER (Node.js/Python/Java)            │  │
│  │  - REST API Endpoints (20 endpoints)                  │  │
│  │  - JWT Authentication & Refresh                       │  │
│  │  - Business Logic                                     │  │
│  │  - Data Aggregation & Processing                      │  │
│  │  - Authorization & Access Control                     │  │
│  └───────────────────────────────────────────────────────┘  │
│                            │                                 │
│                            ▼                                 │
│  ┌───────────────────────────────────────────────────────┐  │
│  │      AZURE BLOB STORAGE (JSON Cache)                  │  │
│  │  - Cached JSON responses                              │  │
│  │  - Daily refresh (2:00 AM IST)                        │  │
│  │  - Fast read access                                   │  │
│  └───────────────────────────────────────────────────────┘  │
│                            │                                 │
│                            ▼                                 │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           DATABASE (PostgreSQL/MySQL/MongoDB)         │  │
│  │  - PLD data                                           │  │
│  │  - Lakhpati Didi records                              │  │
│  │  - State/District/Block data                          │  │
│  │  - Transaction history                                │  │
│  │  - User accounts & permissions                        │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 FRONTEND (What You Have)

### **Status**: ✅ 10/10 UI/UX Complete | ⚠️ Needs API Integration

### Technology Stack
- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **UI Components**: Custom premium components
- **Charts**: Recharts
- **Animations**: Motion (Framer Motion)
- **Routing**: React Router v6
- **State Management**: React Query (TanStack Query) - **NOT YET IMPLEMENTED**
- **HTTP Client**: Axios - **NOT YET IMPLEMENTED**

### Directory Structure
```
src/
├── app/
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── PremiumKPICard.tsx          ✅ Complete
│   │   │   ├── PremiumChartWrapper.tsx     ✅ Complete
│   │   │   ├── AIInsightCard.tsx           ✅ Complete
│   │   │   ├── FilterBar.tsx               ✅ UI Only (No Logic)
│   │   │   ├── SkeletonCard.tsx            ✅ Complete (Now Integrated)
│   │   │   ├── SkeletonChart.tsx           ✅ Complete (Now Integrated)
│   │   │   ├── SkeletonTable.tsx           ✅ Complete (Now Integrated)
│   │   │   ├── IndiaMap.tsx                ✅ Complete
│   │   │   ├── ProgressRing.tsx            ✅ Complete
│   │   │   └── QuickActions.tsx            ✅ Complete
│   │   └── ui/
│   │       ├── button.tsx                  ✅ Complete
│   │       ├── card.tsx                    ✅ Complete
│   │       └── ...                         ✅ Complete
│   ├── pages/
│   │   ├── ExecutiveOverview.tsx           ✅ UI Complete | ✅ Loading Added
│   │   ├── LakhpatiProgress.tsx            ✅ UI Complete | ✅ Loading Added
│   │   ├── IncomeInsights.tsx              ✅ UI Complete | ⚠️ Needs Loading
│   │   ├── EnterpriseInsights.tsx          ✅ UI Complete | ⚠️ Needs Loading
│   │   ├── CreditFinance.tsx               ✅ UI Complete | ⚠️ Needs Loading
│   │   ├── MarketLinkage.tsx               ✅ UI Complete | ⚠️ Needs Loading
│   │   ├── Demographics.tsx                ✅ UI Complete | ⚠️ Needs Loading
│   │   ├── TimeTrends.tsx                  ✅ UI Complete | ⚠️ Needs Loading
│   │   ├── GeographicPerformance.tsx       ✅ UI Complete | ⚠️ Needs Loading
│   │   ├── Interventions.tsx               ✅ UI Complete | ⚠️ Needs Loading
│   │   └── DataQuality.tsx                 ✅ UI Complete | ⚠️ Needs Loading
│   ├── App.tsx                             ✅ Complete
│   └── Layout.tsx                          ✅ Complete
├── lib/
│   ├── mockData.ts                         ✅ Complete (Will be deprecated)
│   ├── utils.ts                            ✅ Complete
│   ├── hooks/
│   │   └── useSimulatedLoading.ts          ✅ Just Added
│   ├── api/                                ❌ NOT YET CREATED
│   │   ├── client.ts                       ❌ To be created
│   │   ├── types.ts                        ❌ To be created
│   │   ├── endpoints.ts                    ❌ To be created
│   │   └── services/                       ❌ To be created
│   ├── hooks/ (API hooks)                  ❌ NOT YET CREATED
│   │   ├── useDashboardSummary.ts          ❌ To be created
│   │   ├── useMonthlyTrends.ts             ❌ To be created
│   │   └── ... (18 more)                   ❌ To be created
│   ├── query/                              ❌ NOT YET CREATED
│   │   ├── queryClient.ts                  ❌ To be created
│   │   └── queryKeys.ts                    ❌ To be created
│   └── context/                            ❌ NOT YET CREATED
│       └── FilterContext.tsx               ❌ To be created
└── styles/
    ├── theme.css                           ✅ Complete
    └── fonts.css                           ✅ Complete
```

### What Frontend Does
1. ✅ **Renders beautiful UI** (10/10 premium design)
2. ✅ **Displays data** (currently from mockData.ts)
3. ✅ **Shows skeleton loaders** (NOW IMPLEMENTED)
4. ✅ **Handles client-side routing** (React Router)
5. ✅ **Animates components** (Motion)
6. ❌ **Fetches data from API** (NOT YET - will use React Query)
7. ❌ **Manages authentication** (NOT YET - will store JWT)
8. ❌ **Handles errors** (NOT YET - will show user-friendly messages)
9. ❌ **Applies filters** (NOT YET - FilterBar is UI only)
10. ❌ **Caches data** (NOT YET - will use React Query)

### Frontend Build & Deploy
```bash
# Development
pnpm dev

# Production Build
pnpm build

# Preview Production Build
pnpm preview

# Deploy (after build)
# Upload dist/ folder to:
# - Netlify / Vercel / AWS S3 + CloudFront
# - Azure Static Web Apps
# - Any static hosting service
```

### Frontend Environment Variables
```env
# .env.local (Frontend)
VITE_API_BASE_URL=https://api.lakhpatididi.gov.in/v1
VITE_API_TIMEOUT=30000
VITE_JWT_TOKEN_KEY=lakhpati_auth_token
VITE_ENABLE_CACHE=true
VITE_CACHE_DURATION=14400000
VITE_ENABLE_MOCK_DATA=false
```

---

## 🔧 BACKEND (What You Need to Build)

### **Status**: ❌ NOT BUILT YET

### Technology Stack (Recommended)
**Option 1: Node.js + Express**
```
- Node.js 18+
- Express.js (REST API framework)
- TypeScript
- Prisma / TypeORM (Database ORM)
- jsonwebtoken (JWT authentication)
- Azure SDK (Blob Storage)
- PostgreSQL / MySQL
```

**Option 2: Python + FastAPI**
```
- Python 3.10+
- FastAPI (REST API framework)
- SQLAlchemy (ORM)
- PyJWT (JWT authentication)
- Azure SDK (Blob Storage)
- PostgreSQL / MySQL
```

**Option 3: Java + Spring Boot**
```
- Java 17+
- Spring Boot
- Spring Security (JWT)
- JPA/Hibernate (ORM)
- Azure SDK (Blob Storage)
- PostgreSQL / MySQL
```

### What Backend Must Do

#### 1. **Authentication & Authorization**
```typescript
POST /auth/login
- Input: { email, password }
- Output: { token, refreshToken, user }

POST /auth/refresh
- Input: { refreshToken }
- Output: { token }

POST /auth/logout
- Input: { token }
- Output: { success: true }
```

#### 2. **Provide 20 REST API Endpoints**
See `API_SPECIFICATION.md` for complete details:

```
GET /dashboard/national-summary
GET /dashboard/monthly-trends
GET /dashboard/quarterly-trends
GET /dashboard/states
GET /dashboard/funnel
GET /dashboard/income-bands
GET /dashboard/income-sources
GET /dashboard/enterprises
GET /dashboard/credit-summary
GET /dashboard/credit-funnel
GET /dashboard/district-risk
GET /dashboard/market-linkage
GET /dashboard/digital-funnel
GET /dashboard/demographics
GET /dashboard/ai-insights
GET /dashboard/district-classifications
GET /dashboard/data-quality
GET /dashboard/geographic-performance
GET /dashboard/achievement-cohort
GET /dashboard/seasonal-performance
```

#### 3. **Handle Filters**
All endpoints must support query parameters:
- `state` (string)
- `district` (string)
- `block` (string)
- `startDate` (YYYY-MM-DD)
- `endDate` (YYYY-MM-DD)
- `fy` (string, e.g., "2025-26")
- `quarter` (string, Q1/Q2/Q3/Q4)

#### 4. **Implement JWT Authentication**
```javascript
// Example: Node.js Express Middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ 
      status: 'error', 
      error: { code: 'AUTH_REQUIRED', message: 'Authentication required' } 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ 
      status: 'error', 
      error: { code: 'AUTH_INVALID', message: 'Invalid token' } 
    });
  }
};
```

#### 5. **Azure Blob Caching**
```javascript
// Example: Daily cache refresh job
const refreshCache = async () => {
  // 1. Query database
  const data = await database.query('SELECT ...');
  
  // 2. Transform data to JSON
  const jsonData = JSON.stringify({
    status: 'success',
    data: data
  });
  
  // 3. Upload to Azure Blob
  const blobClient = containerClient.getBlockBlobClient('national-summary.json');
  await blobClient.upload(jsonData, jsonData.length);
  
  console.log('Cache refreshed at:', new Date());
};

// Schedule daily at 2:00 AM IST
cron.schedule('0 2 * * *', refreshCache, { timezone: 'Asia/Kolkata' });
```

#### 6. **Database Schema** (Example)
```sql
-- PLDs Table
CREATE TABLE plds (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  state VARCHAR(100),
  district VARCHAR(100),
  block VARCHAR(100),
  identified_date DATE,
  is_lakhpati BOOLEAN,
  lakhpati_achievement_date DATE,
  current_income DECIMAL(12,2),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Income Records Table
CREATE TABLE income_records (
  id UUID PRIMARY KEY,
  pld_id UUID REFERENCES plds(id),
  financial_year VARCHAR(10),
  quarter VARCHAR(5),
  income_amount DECIMAL(12,2),
  income_source VARCHAR(100),
  recorded_date DATE
);

-- Credit Records Table
CREATE TABLE credit_records (
  id UUID PRIMARY KEY,
  pld_id UUID REFERENCES plds(id),
  loan_amount DECIMAL(12,2),
  disbursed_date DATE,
  status VARCHAR(50),
  overdue_amount DECIMAL(12,2)
);

-- More tables for enterprises, market linkage, etc.
```

#### 7. **Rate Limiting**
```javascript
// Example: Express rate limiting
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 1000, // 1000 requests per hour
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      status: 'error',
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Limit: 1000 per hour.'
      }
    });
  }
});

app.use('/dashboard', apiLimiter);
```

#### 8. **Error Handling**
```javascript
// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  res.status(err.status || 500).json({
    status: 'error',
    error: {
      code: err.code || 'SERVER_ERROR',
      message: err.message || 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  });
});
```

### Backend Environment Variables
```env
# .env (Backend)
DATABASE_URL=postgresql://user:password@localhost:5432/lakhpati_db
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;...
AZURE_CONTAINER_NAME=lakhpati-cache

PORT=3000
NODE_ENV=production

CORS_ORIGIN=https://lakhpatididi-dashboard.gov.in
RATE_LIMIT=1000

# Database credentials
DB_HOST=localhost
DB_PORT=5432
DB_USER=lakhpati_user
DB_PASSWORD=secure_password
DB_NAME=lakhpati_db
```

### Backend Deployment
```bash
# Build
npm run build

# Deploy to:
# - Azure App Service
# - AWS EC2 / ECS / Lambda
# - Google Cloud Run
# - Heroku
# - Digital Ocean

# Docker (Recommended)
docker build -t lakhpati-backend .
docker run -p 3000:3000 lakhpati-backend
```

---

## 🔄 DATA FLOW

### 1. **User Opens Dashboard** (Frontend)
```
User Browser → Load React App → Show Skeleton Loaders
```

### 2. **Authentication** (Frontend → Backend)
```
Frontend: Check localStorage for JWT token
  ├─ Token exists & valid → Continue
  └─ No token / expired → Redirect to /login

Frontend: POST /auth/login { email, password }
Backend: Verify credentials → Generate JWT → Return token
Frontend: Store token in localStorage → Redirect to dashboard
```

### 3. **Fetch Dashboard Data** (Frontend → Backend → Cache/DB)
```
Frontend: GET /dashboard/national-summary
         Headers: { Authorization: "Bearer <JWT>" }

Backend: Verify JWT → Check Authorization
        ├─ Invalid token → 401 Unauthorized
        └─ Valid token → Continue

Backend: Check Azure Blob Cache
        ├─ Cache exists & fresh → Return cached JSON
        └─ Cache stale/missing → Query Database

Backend: Query Database → Aggregate data → Return JSON

Frontend: React Query stores in cache
         → Hide skeleton loaders
         → Render charts and KPIs
```

### 4. **Apply Filters** (Frontend → Backend)
```
User: Selects State="Uttar Pradesh", District="Saharanpur"

Frontend: GET /dashboard/national-summary?state=Uttar Pradesh&district=Saharanpur

Backend: Parse query params → Filter database query
        → Return filtered results

Frontend: Update charts with filtered data
```

### 5. **Token Refresh** (Automatic)
```
Backend: Returns 401 for expired token

Frontend: Intercepts 401 → POST /auth/refresh { refreshToken }

Backend: Verify refresh token → Generate new JWT → Return

Frontend: Store new token → Retry original request
```

---

## 📊 DEPLOYMENT ARCHITECTURE

### Recommended Setup

```
┌─────────────────────────────────────────────────────┐
│  FRONTEND (React SPA)                               │
│  Deployed on: Netlify / Vercel / Azure Static Web  │
│  URL: https://dashboard.lakhpatididi.gov.in        │
└─────────────────────────────────────────────────────┘
                        │
                        │ HTTPS (REST API)
                        ▼
┌─────────────────────────────────────────────────────┐
│  BACKEND (REST API Server)                          │
│  Deployed on: Azure App Service / AWS EC2          │
│  URL: https://api.lakhpatididi.gov.in              │
└─────────────────────────────────────────────────────┘
                        │
                        ├─────────────────┐
                        │                 │
                        ▼                 ▼
┌─────────────────────────────┐  ┌──────────────────┐
│  AZURE BLOB STORAGE         │  │  DATABASE        │
│  (Cached JSON)              │  │  (PostgreSQL)    │
│  Daily refresh: 2 AM IST    │  │  Primary data    │
└─────────────────────────────┘  └──────────────────┘
```

---

## ✅ SUMMARY: WHO DOES WHAT

| Responsibility | Frontend | Backend |
|----------------|----------|---------|
| **UI Rendering** | ✅ Yes | ❌ No |
| **User Interactions** | ✅ Yes | ❌ No |
| **Client-side Routing** | ✅ Yes | ❌ No |
| **Data Visualization** | ✅ Yes | ❌ No |
| **Store JWT Token** | ✅ Yes (localStorage) | ❌ No |
| **Make API Calls** | ✅ Yes (Axios) | ❌ No |
| **Client-side Caching** | ✅ Yes (React Query) | ❌ No |
| **Validate JWT Token** | ❌ No | ✅ Yes |
| **Serve API Endpoints** | ❌ No | ✅ Yes |
| **Query Database** | ❌ No | ✅ Yes |
| **Cache Data (Azure Blob)** | ❌ No | ✅ Yes |
| **Business Logic** | ❌ No | ✅ Yes |
| **Authentication** | 🔄 Partial (UI + Token Storage) | ✅ Yes (Verification) |
| **Authorization** | ❌ No | ✅ Yes |
| **Data Aggregation** | ❌ No | ✅ Yes |
| **Rate Limiting** | ❌ No | ✅ Yes |

---

## 🚀 NEXT STEPS

### For Frontend Developer:
1. ✅ **Loading states implemented** (ExecutiveOverview, LakhpatiProgress)
2. ⏳ **Add loading to remaining pages** (IncomeInsights, EnterpriseInsights, etc.)
3. ⏳ **Implement API integration** (Follow `MASTER_API_INTEGRATION_PROMPT.md`)
4. ⏳ **Connect filters to API calls**
5. ⏳ **Setup MSW for local development**

### For Backend Developer:
1. ❌ **Setup project** (Node.js/Python/Java)
2. ❌ **Create database schema**
3. ❌ **Implement 20 API endpoints** (See `API_SPECIFICATION.md`)
4. ❌ **Add JWT authentication**
5. ❌ **Setup Azure Blob caching**
6. ❌ **Implement rate limiting**
7. ❌ **Test with frontend** (use provided dummy JSON data)

### For DevOps:
1. ❌ **Setup CI/CD pipelines**
2. ❌ **Deploy frontend to static hosting**
3. ❌ **Deploy backend to cloud server**
4. ❌ **Configure Azure Blob Storage**
5. ❌ **Setup database (PostgreSQL/MySQL)**
6. ❌ **Configure CORS**
7. ❌ **Setup SSL certificates**
8. ❌ **Configure monitoring (Sentry, etc.)**

---

**Created**: April 27, 2026  
**Status**: Frontend 70% Complete | Backend 0% Complete  
**Next Action**: Finish frontend loading states + Start backend development
