# Phase 1 verification and operating notes

## Authentication

The Next.js server submits credentials to Supabase Auth through its supported HTTP endpoints. FastAPI never receives passwords. Access and refresh tokens are stored in HTTP-only, SameSite=Lax cookies. A Next.js proxy refreshes the session before protected requests after the access cookie expires. Backend requests carry only the access token. Authenticated requests use no-store. A failed logout clears local cookies and reports when remote revocation could not be confirmed.

FastAPI calls the configured project's Auth user endpoint for signature validation, then checks the token subject against the returned identity, issuer, audience, expiry, role, verification and session ID. A restricted database function checks that the corresponding auth.sessions record remains live. An unavailable identity provider fails closed. A real deployment needs rate limits on authentication and membership lookup as well as verified proxy and origin settings.

## Authorization

The API starts a transaction, switches to the restricted nr_api role and sets the verified subject transaction-locally. SQL parameters bind all request values. Private helper functions have a fixed empty search path. Public tables use RLS. Direct Supabase client roles have no applicable data policies. Members see shared display names through a scoped function. Personal profile details remain private.

| Action | Owner | Admin | Analyst | Viewer |
| --- | --- | --- | --- | --- |
| View a joined workspace and its members | Yes | Yes | Yes | Yes |
| Change settings and non-owner memberships | Yes | Yes | No | No |
| Request workspace deletion | Yes | No | No | No |
| Change the owner through role editing | No | No | No | No |

A trigger creates the owner membership atomically. A unique partial index prevents duplicate owners. Mutations serialize per workspace. Exact name confirmation is required for a deletion request. Pending workspaces immediately disappear from RLS reads. The actor, resource and action are recorded in the same transaction. Later retention processing must use separately authorized operations. No permanent purge, ownership transfer, account erasure or invitation email dispatch is implemented here. Members are added directly by verified email. Dataset permissions become relevant in Phase 2.

## Local integration fixture

Only use disposable test identities. This configuration intentionally auto-confirms email and must never be publicly exposed. The two scripts generate random identities and leave test records behind.

1. Use an isolated PostgreSQL 17 instance on 127.0.0.1 port 55441. Create the auth schema in the empty test database. Run Supabase GoTrue v2.177.0 bound to 127.0.0.1 port 55442. When using Docker on Linux with host networking, pass the following settings through a private environment file. Replace the placeholders locally.

```ini
GOTRUE_API_HOST=127.0.0.1
GOTRUE_API_PORT=55442
API_EXTERNAL_URL=http://127.0.0.1:55442
GOTRUE_SITE_URL=http://127.0.0.1:3000
GOTRUE_DB_DRIVER=postgres
GOTRUE_DB_DATABASE_URL=postgres://TEST_USER:TEST_PASSWORD@127.0.0.1:55441/postgres?sslmode=disable&search_path=auth
GOTRUE_DB_NAMESPACE=auth
GOTRUE_JWT_SECRET=REPLACE_WITH_A_FRESH_RANDOM_SECRET
GOTRUE_JWT_AUD=authenticated
GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated
GOTRUE_JWT_ISSUER=http://127.0.0.1:55442
GOTRUE_EXTERNAL_EMAIL_ENABLED=true
GOTRUE_MAILER_AUTOCONFIRM=true
```

2. Start the Auth server, verify /health, then run the migrations and configure a restricted API login as described in the README. Set SUPABASE_AUTH_URL to http://127.0.0.1:55442. A standalone GoTrue fixture without an API gateway accepts a non-secret placeholder for SUPABASE_PUBLISHABLE_KEY. Set LOCAL_HTTP=1 on the frontend. Start the API on 8100 and Next.js on 3000. Disable sample mode.
3. From the repository root, use the backend virtual environment to run `python scripts/check_identity.py`. Its test-only DATABASE_URL needs permission to SET ROLE nr_api and independently check audit records. Keep this separate from the restricted API process. The script checks isolation under RLS, membership and role changes, owner protection, pending deletion, audit events and revoked sessions.
4. With Python Playwright and /usr/bin/chromium available, run `python scripts/browser_identity.py` from the root. Set SUPABASE_AUTH_URL in both test shells. The browser test covers redirects, registration, cookie refresh, editing, switching, mobile layout, sign-out, login, deletion and sample separation.
5. Test email separately with auto-confirm disabled, an isolated SMTP inbox, and confirmation and recovery templates that display the code. Register, enter the email code, sign out, request recovery, enter the new code, choose a new password, and sign in again.

## Results and limits

Local checks passed with real GoTrue and PostgreSQL, including a restricted runtime login. Email codes were delivered to a loopback-only test inbox. The final Phase 1 application was run directly with Next.js and Uvicorn. Docker Compose configuration was validated. The complete Phase 1 application images have not been rebuilt or tested together. Hosted Supabase permissions, provider email delivery, hosted CI, production hosting, full WCAG review and licensed fonts remain unverified.
