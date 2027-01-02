# StockPilot AI — Testing Plan (Stage 11)

| Test ID | Module | Description | Expected Result | Status | Severity |
|---|---|---|---|---|---|
| T-01 | Health | `GET /` and `GET /health` | 200 OK, `database: connected` | PASS | CRITICAL |
| T-02 | Auth | Unauthenticated access to `/api/auth/me`, `/api/products`, `/api/inventory`, `/api/sales`, `/api/predictions`, `/api/reports/overview` | 401 Unauthorized | PASS | CRITICAL |
| T-03 | Auth | Register, login, duplicate email (409), disallowed Origin (403), logout | HttpOnly cookie set & cleared | PASS | CRITICAL |
| T-04 | Products | Create product (stock=0), archive, restore (`is_active` toggle) | 201/200, stock=0 enforced | PASS | HIGH |
| T-05 | Inventory | Stock-in, archive with nonzero stock rejected (409) | Atomic stock update | PASS | CRITICAL |
| T-06 | Sales | Sale `5 * 599 - 100 = 2895`, COGS `1750`, GP `1145`, Margin `39.55%` | Exact Decimal reconciliation | PASS | CRITICAL |
| T-07 | Sales | Cancel sale restores stock to 10 & excludes from active totals | 200 OK, stock restored | PASS | CRITICAL |
| T-08 | Gemini AI | Mocked structured forecast + Stage 9 live `gemini-flash-lite-latest` | Valid 7-day forecast | PASS | HIGH |
| T-09 | Reports | Overview, CSV export, ReportLab PDF export (`%PDF`) | Totals match, safe CSV/PDF | PASS | HIGH |
| T-10 | Security | Cross-user isolation (User B accessing User A's product/sale/report) | 404 / 0.0 totals | PASS | CRITICAL |
| T-11 | Frontend | `npm run build` production bundle | Exit code 0 | PASS | HIGH |
| T-12 | Browser E2E | Live browser UI, print layout, responsive `375px`–`1440px` | Visual verification | BLOCKED | MEDIUM |
