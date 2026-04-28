# Security Guide

## Current Security Model

### Authentication

| Component | Current | Production Target |
|---|---|---|
| Auth method | Local demo users (env var) | Azure Active Directory |
| Token type | JWT HMAC-SHA256 | JWT RS256 |
| Token storage | localStorage | httpOnly cookie |
| Token expiry | 8 hours | 8 hours |
| MFA | TOTP endpoints exist, not enforced | Enforced for admin/national roles |
| Brute-force | 5 attempts / 15 min / IP (in-memory) | Redis-backed |

### Authorization

| Endpoint | Auth Required | Scope Enforcement |
|---|---|---|
| `GET /health` | No | None |
| `GET /metrics` | No | None |
| `POST /auth/login` | No | None |
| `GET /api/v1/lakhpati/*` | Optional (optional_auth) | State scope on /members |
| `POST /auth/mfa/*` | Required for setup | User's own MFA only |

**Note:** Most dashboard endpoints use `optional_auth` — they work without a token in dev/dummy mode. In production, change to `require_auth` after implementing real authentication.

### Security Headers (all responses)

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
Strict-Transport-Security: max-age=31536000; includeSubDomains  (prod only)
```

### Rate Limiting

- 120 requests per minute per IP (sliding window)
- Applied globally to all routes via HTTP middleware
- Returns HTTP 429 with `RATE_LIMITED` error code
- **Current limitation:** In-memory per worker — not shared across multiple workers

### Input Validation

- All query parameters validated by Pydantic models
- Request body size limited to 1MB (HTTP 413 on exceed)
- SQL injection not applicable (no database queries — JSON file serving only)
- Path traversal not applicable (blob paths are constructed deterministically)

---

## Known Security Gaps

These are tracked in `KNOWN_ISSUES.md`. Summary:

| # | Gap | Severity | Fix |
|---|---|---|---|
| SEC-001 | Most endpoints use `optional_auth` — no token required | High | Switch to `require_auth` after real auth is implemented |
| SEC-002 | JWT token in localStorage — XSS risk | High | Enable `USE_COOKIE_AUTH=true` |
| SEC-003 | Demo users in env var — no real identity provider | Critical | Integrate Azure AD |
| SEC-004 | JWT uses HMAC-SHA256 shared secret | High | Upgrade to RS256 with Azure Key Vault |
| SEC-005 | MFA not enforced | High | Enforce for admin/national roles |
| SEC-006 | Rate limiter in-memory — resets on restart | Medium | Use Redis-backed rate limiting |
| SEC-007 | Brute-force protection in-memory | Medium | Use Redis-backed storage |
| SEC-008 | No audit log persistence | Medium | Route to Azure Table Storage |
| SEC-009 | CORS allows localhost origins | Low | Remove localhost from prod CORS_ORIGINS |

---

## Security Hardening Checklist

### Before Any External Access

- [ ] Replace demo auth with Azure AD
- [ ] Set strong `JWT_SECRET_KEY` in Azure Key Vault
- [ ] Set `APP_ENV=prod` (disables debug error messages)
- [ ] Set `CORS_ORIGINS` to production domain only
- [ ] Enable HTTPS on all endpoints
- [ ] Set `ENABLE_RAW_REPORT_ENDPOINT=false` (default — verify)
- [ ] Remove localhost from `CORS_ORIGINS`

### Before Beta/Pilot

- [ ] Enable `USE_COOKIE_AUTH=true`
- [ ] Enforce MFA for admin/national roles
- [ ] Switch dashboard endpoints from `optional_auth` to `require_auth`
- [ ] Replace in-memory rate limiter with Redis
- [ ] Replace in-memory brute-force protection with Redis
- [ ] Add audit log persistence to Azure Table Storage

### Before Production

- [ ] Upgrade JWT to RS256
- [ ] Conduct security penetration test
- [ ] Review all OWASP Top 10 items
- [ ] Enable Azure Defender for App Service
- [ ] Set up Azure Security Center alerts
- [ ] Review and restrict IAM permissions (least privilege)

---

## Sensitive Files — Never Commit

These files must never be committed to source control:

| File | Contains |
|---|---|
| `.env` | `VITE_API_BASE_URL` |
| `backend/.env` | `JWT_SECRET_KEY`, `AZURE_STORAGE_CONNECTION_STRING`, `SYNAPSE_PASSWORD` |
| `lakhpati_json_generator/.env` | `SYNAPSE_PASSWORD`, `AZURE_STORAGE_CONNECTION_STRING` |

All three are in `.gitignore`. Verify with:
```bash
git status --short | grep "\.env"
# Should show nothing
```

---

## Incident Response

If a security incident occurs:

1. **Rotate JWT secret immediately:**
   ```bash
   python -c "import secrets; print(secrets.token_hex(32))"
   # Update JWT_SECRET_KEY in Azure Key Vault
   # Restart backend — all existing tokens are invalidated
   ```

2. **Rotate Azure Storage connection string:**
   - Azure Portal → Storage Account → Access Keys → Rotate key1
   - Update `AZURE_STORAGE_CONNECTION_STRING` in Key Vault
   - Restart backend and batch job

3. **Block a specific IP:**
   - Add IP to Azure App Service IP restrictions
   - Or add to the `_lockouts` dict in `core/brute_force.py` (temporary)

4. **Audit recent access:**
   - Check `audit` logger output for `login_failure` and `login_success` events
   - Check Azure App Service access logs

---

## Security Contact

For security vulnerabilities, contact the engineering lead directly. Do not open a public GitHub issue for security findings.
