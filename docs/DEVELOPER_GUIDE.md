# Developer Guide

## Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| Node.js | 20+ | Frontend runtime |
| pnpm | 10+ | Frontend package manager |
| Python | 3.9+ (3.11 recommended) | Backend + batch job |
| pip | latest | Python package manager |
| Git | any | Version control |

Optional for full stack:
- Docker 24+ and Docker Compose v2
- Azure CLI (for production deployment)

---

## Local Development Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd lakhpati-dashboard

# Frontend
pnpm install

# Backend
cd backend && pip install -r requirements.txt && cd ..

# Batch job
cd lakhpati_json_generator && pip install -r requirements.txt && cd ..
```

### 2. Environment files

```bash
# Frontend
cp .env.example .env
# Edit: VITE_API_BASE_URL=http://localhost:8000

# Backend
cp backend/.env.example backend/.env
# Edit: DATA_MODE=dummy, APP_ENV=dev
```

### 3. Start services

**Option A — Frontend only (MSW mocks everything)**
```bash
pnpm dev
# Open http://localhost:5173
# Login: admin@nrlm.gov.in / demo1234
```

**Option B — Frontend + Backend**
```bash
# Terminal 1
cd backend && DATA_MODE=dummy uvicorn app.main:app --reload --port 8000

# Terminal 2
pnpm dev
```

**Option C — Docker Compose**
```bash
docker-compose up --build
```

---

## Running Tests

```bash
# Frontend unit + property tests
pnpm test

# Frontend type check
pnpm typecheck

# Backend API tests
cd backend && DATA_MODE=dummy APP_ENV=test python -m pytest tests/ -v

# Batch job tests
cd lakhpati_json_generator && python -m pytest tests/ -v

# E2E tests (requires dev server running)
pnpm dev &
pnpm test:e2e

# Accessibility tests
pnpm test:e2e -- e2e/accessibility.spec.ts
```

---

## Project Conventions

### Frontend

**Adding a new page:**
1. Create `src/app/pages/NewPage.tsx` with named export
2. Add lazy import in `src/app/App.tsx`
3. Add `<Route>` inside the `ProtectedRoute` block in `App.tsx`
4. Add nav item in `src/app/components/dashboard/DashboardLayout.tsx`
5. Add React Query hook in `src/lib/api/hooks.ts` if new API data is needed
6. Add MSW handler in `src/mocks/handlers.ts` for the new endpoint

**Page template:**
```tsx
export function NewPage() {
  useUrlFilters();                          // URL ↔ filter sync
  const { data, isLoading } = useMyHook(); // React Query hook

  if (isLoading) return <div><FilterBar /><SkeletonCard /></div>;

  return (
    <div>
      <FilterBar />
      {/* content */}
    </div>
  );
}
```

**Adding a new API hook:**
```ts
// src/lib/api/lakhpati.ts — add typed function
export const getMyData = (params: MyParams) =>
  api.request<ApiEnvelope<MyKpis, MyRow[]>>(`${BASE}/my-endpoint`, params);

// src/lib/api/hooks.ts — add React Query hook
export function useMyData(state_code: string) {
  return useQuery({
    queryKey: ['my-data', state_code],
    queryFn: () => getMyData({ state_code }),
    enabled: !!state_code,
    staleTime: 5 * 60_000,
  });
}

// src/mocks/handlers.ts — add MSW handler
http.get(`${LOCAL_API_URL}/api/v1/lakhpati/my-endpoint`, async () => {
  return HttpResponse.json({ meta: {...}, kpis: {...}, data: [...] });
}),
```

**Styling rules:**
- Use CSS variables from `src/styles/theme.css` for colors: `var(--color-primary)`, `var(--color-success)`, etc.
- Do NOT use `text-*`, `font-*`, or `leading-*` Tailwind classes for typography
- Inline Tailwind utility classes are fine for layout/spacing

### Backend

**Adding a new endpoint:**
```python
# backend/api/v1/lakhpati.py
@router.get("/my-endpoint")
async def get_my_endpoint(
    fy: str = Query(...),
    quarter: str = Query(...),
    state_code: str = Query(...),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
    user: Optional[dict] = Depends(optional_auth),
):
    _enforce_state_scope(user, state_code)  # if state-scoped
    blob_path = resolver.resolve_my_report(fy, quarter, state_code)
    data = await svc.get(blob_path)
    return _wrap(data, "MY_REPORT_NAME", fy, quarter, "state", state_code)
```

**Adding a new blob path:**
```python
# backend/services/path_resolver.py
def resolve_my_report(self, fy: str, quarter: str, state_code: str) -> str:
    return f"{self._base(fy, quarter)}/{state_code}/MY_REPORT.json"
```

**Adding dummy data:**
```bash
# Create backend/app/data/dummy/MY_REPORT.json
# Follow the standard envelope: {"meta": {...}, "kpis": {...}, "data": [...]}
```

### Batch Job

**Adding a new transformer:**
```python
# lakhpati_json_generator/transformers/my_transformer.py
class MyTransformer(BaseTransformer):
    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        data = [...]  # compute from df
        kpis = {...}
        return self.wrap("MY_REPORT_NAME", context, kpis, data)
```

**Adding a new report to the orchestration loop:**
```python
# lakhpati_json_generator/main.py — inside the per-state loop
my_doc = MyTransformer(settings).transform(state_df, state_ctx)
_write(my_doc, pb.my_report(fy, quarter, state_code))
```

---

## Environment Variables Reference

### Frontend (`.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `https://api.lakhpatididi.gov.in/v1` | FastAPI backend URL |

### Backend (`backend/.env`)

| Variable | Default | Required in prod | Description |
|---|---|---|---|
| `APP_ENV` | `dev` | ✅ Set to `prod` | Environment name |
| `DATA_MODE` | `dummy` | ✅ Set to `azure_blob` | `dummy` or `azure_blob` |
| `JWT_SECRET_KEY` | weak default | ✅ Strong random value | JWT signing secret |
| `JWT_EXPIRE_HOURS` | `8` | Optional | Token expiry in hours |
| `AZURE_STORAGE_CONNECTION_STRING` | — | ✅ Required for azure_blob | Blob Storage connection |
| `AZURE_STORAGE_CONTAINER` | `lokos` | Optional | Blob container name |
| `BLOB_BASE_PREFIX` | `prod/lakhpati_dashboard` | Optional | Blob path prefix |
| `CORS_ORIGINS` | `http://localhost:3000,...` | ✅ Set to prod domain | Allowed CORS origins |
| `CACHE_TTL_SECONDS` | `300` | Optional | Report cache TTL |
| `ENABLE_RAW_REPORT_ENDPOINT` | `false` | Keep `false` in prod | Debug endpoint toggle |
| `DEMO_USERS_JSON` | — | ✅ Set or leave empty | JSON user store |
| `USE_COOKIE_AUTH` | `false` | Optional | httpOnly cookie mode |

### Batch Job (`lakhpati_json_generator/.env`)

| Variable | Default | Required in prod | Description |
|---|---|---|---|
| `APP_ENV` | `prod` | ✅ | Environment name |
| `DATA_MODE` | `dummy` | ✅ Set to `azure_blob` | Reader mode |
| `SYNAPSE_SERVER` | — | ✅ | Synapse SQL endpoint |
| `SYNAPSE_DATABASE` | — | ✅ | Database name |
| `SYNAPSE_USERNAME` | — | ✅ | SQL username |
| `SYNAPSE_PASSWORD` | — | ✅ | SQL password (use Key Vault) |
| `AZURE_STORAGE_CONNECTION_STRING` | — | ✅ | Blob Storage connection |
| `DEFAULT_FINANCIAL_YEAR` | `2025-2026` | Optional | Default FY for CLI |
| `DEFAULT_QUARTER` | `Q4` | Optional | Default quarter for CLI |
| `WRITE_TO_BLOB` | `true` | ✅ | Upload to Blob |
| `WRITE_TO_LOCAL` | `false` | Optional | Write local copies |

---

## Git Workflow

```bash
# Feature branch
git checkout -b feature/my-feature

# Commit
git add .
git commit -m "feat: add my feature"

# Before PR — run all tests
pnpm test && pnpm typecheck
cd backend && DATA_MODE=dummy pytest tests/ -v
cd lakhpati_json_generator && pytest tests/ -v

# Push and open PR
git push origin feature/my-feature
```

---

## Debugging Tips

**Frontend API calls not working:**
1. Check browser Network tab — is the request going to the right URL?
2. Check `VITE_API_BASE_URL` in `.env`
3. Check MSW console output — `[MSW] Mock API enabled` should appear
4. Hard refresh (Cmd+Shift+R) to clear service worker cache

**Backend 404 on report endpoints:**
1. Check `DATA_MODE` — should be `dummy` for local dev
2. Check that the dummy JSON file exists in `backend/app/data/dummy/`
3. Check the blob path being requested in the backend logs

**Login not working:**
1. The login uses local demo auth first — no network needed
2. Credentials: `admin@nrlm.gov.in` / `demo1234`
3. If still failing, clear localStorage and try again

**Batch job failing:**
1. Run with `--dummy true --write-blob false` to test without Azure
2. Check `output/prod/lakhpati_dashboard/` for generated files
3. Check `JOB_STATUS.json` for error details
