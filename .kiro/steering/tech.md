# Tech Stack

## Core
- **React 18** — UI framework (hooks, Suspense, lazy loading)
- **TypeScript** — strict mode enabled
- **Vite 6** — build tool (Figma Make environment — see warnings below)
- **Tailwind CSS v4** — utility-first styling with custom theme tokens
- **React Router 7** — client-side routing with URL state sync

## Key Libraries
| Library | Purpose |
|---|---|
| `recharts` | Data visualization / charts |
| `lucide-react` | Icons |
| `msw` | API mocking via Service Worker (dev only) |
| `motion` (Framer Motion) | Animations — import as `motion/react` |
| `react-hook-form@7.55.0` | Forms — use this exact version |
| `vitest` + `fast-check` | Unit testing + property-based testing |
| `sonner` | Toast notifications |
| `@radix-ui/*` | Headless UI primitives (via shadcn/ui) |
| `react-dnd` | Drag and drop |
| `date-fns` | Date utilities |

## Package Manager
Always use **pnpm**:
```bash
pnpm add package-name
```

## Common Commands
```bash
pnpm dev          # Start dev server
pnpm build        # Production build
```

## Testing
```bash
pnpm vitest --run                    # Run all tests once (no watch mode)
pnpm vitest --run src/path/file.ts   # Run specific test file
```
Tests live alongside source in `__tests__/` subdirectories. Uses `vitest` + `fast-check` for property-based tests.

## ⚠️ Figma Make Environment Warnings
- **DO NOT** run `vite build` / `npm run build` — will fail (auto-generated entrypoint)
- **DO NOT** create or modify `index.html`
- **DO NOT** create `__figma__entrypoint__.ts`
- **DO NOT** start the dev server manually — it runs automatically
- **DO NOT** use `konva` — incompatible with this environment
- **DO NOT** use `react-resizable` — use `re-resizable` instead

## Styling Rules
- Use CSS variables from `src/styles/theme.css` for colors: `var(--color-primary)`, `var(--color-success)`, etc.
- **DO NOT** use `text-*`, `font-*`, or `leading-*` Tailwind classes for typography — use theme.css tokens
- Add font imports only to `src/styles/fonts.css`
- Inline Tailwind utility classes are fine for layout/spacing overrides

## MSW Mock API
- Base URL: `https://api.lakhpatididi.gov.in/v1`
- Initialized in `App.tsx` — only active in development + secure context
- 20+ endpoints defined in `src/mocks/handlers.ts`
- Mock JSON data lives in `mock-api-data/`
- Handlers simulate 400–600ms delays for realism

## Backend API

- **Framework**: FastAPI (Python)
- **Base URL**: `https://api.lakhpatididi.gov.in/v1`
- **Language**: Python 3.11+
- **Package Manager**: `pip` / `uv`

### Key Libraries
| Library | Purpose |
|---|---|
| `fastapi` | Web framework |
| `uvicorn` | ASGI server |
| `pydantic v2` | Request/response validation and serialization |
| `sqlalchemy` | ORM (async preferred) |
| `alembic` | Database migrations |
| `pytest` + `httpx` | Testing |

### Conventions
- All endpoints return JSON matching the shapes in `mock-api-data/`
- Use Pydantic models for all request/response schemas
- Async route handlers preferred (`async def`)
- Router files organized by domain (e.g. `routers/credit.py`, `routers/demographics.py`)
- Environment config via `.env` + `pydantic-settings`

### Common Commands
```bash
uvicorn main:app --reload   # Start dev server
pytest                      # Run tests
alembic upgrade head        # Apply migrations
```
