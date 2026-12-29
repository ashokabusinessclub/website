# CMS security configuration

Uploads are restricted to raster images and PDFs and stored outside Next's public directory. Production defaults to `/opt/abc/cms/shared/media`; `CMS_MEDIA_DIR` may select another absolute directory outside `public`. Local commands default to `cms/media`. Move existing local `cms/public/media` contents into `cms/media` before starting an upgraded local installation. Production deployment retains the existing shared directory and removes the old public symlink. Existing `/api/media/file/...` URLs stay unchanged; `/media/...` rewrites to the protected handler for legacy links. Never expose the storage directory directly through a reverse proxy. Existing SVGs are served by the handler under script-blocking response headers; new SVG uploads are rejected.

Production sessions use Secure, HttpOnly, SameSite=Lax cookies. `CMS_SERVER_URL` defaults to `https://cms.ashokabusinessclub.com` in production and `http://localhost:3000` locally. Set the exact origin if hosted elsewhere. Optional `CSRF_ORIGINS` adds exact trusted administrative origins; blank/unset values retain CMS origin checks. Production values require HTTPS. Public frontend CORS trust does not grant administrative CSRF trust.

Anonymous REST reads are capped at 100 documents per page and depth 2, including requests with `limit=0` or `pagination=false`. Consumers must paginate. Trusted local exports retain explicit pagination. Account unlocking is administrator-only.

The admin UI receives a fresh CSP nonce per request; Next applies it to bootstrap/hydration scripts. Production scripts allow neither unsafe-inline nor unsafe-eval. Inline styles remain allowed for Payload's admin UI. Headers deny framing, MIME sniffing and device permissions and enable production HSTS. Media receives a separate sandbox policy. Verify actual reverse-proxy responses after deployment, particularly admin HTML and both media URL forms.

## Deployment and upgrade

The production deploy waits for the reusable Quality workflow (lint, typecheck, tests, builds, and full dependency audits). Configure the GitHub Actions secret `VPS_SSH_FINGERPRINT` before deploying; obtain the server's SHA256 host-key fingerprint through a trusted VPS console, not an unauthenticated network scan. The workflow compares scanned public keys to that trusted fingerprint and uses OpenSSH strict host verification. Missing or mismatched fingerprints fail before a remote command runs.

The deployment creates a dedicated `abc-cms` service account. Only shared media and the release cache are writable at runtime; source code and deployment configuration remain outside runtime ownership. systemd drops capabilities, prevents new privileges, protects the filesystem, and binds the Node server to loopback behind Caddy. Release activation verifies the actual service user and rolls back the prior unit/release on failure. Existing uploads remain in shared storage.

Payload 3.90 requires the additive `20260920_120000` migration for password-reset throttling. It adds a nullable timestamp and preserves the column on rollback, so the previous release can still run. Run migrations before starting the upgraded build. The DOMPurify and undici overrides and the scoped `@esbuild-kit/core-utils` esbuild override remove known transitive advisories; retain their migration/build regression coverage when updating Payload or Drizzle.
