#!/usr/bin/env bash
# Runs on the VPS through a fingerprint-verified SSH connection.
set -Eeuo pipefail
umask 022
RELEASE_SHA=${1:?A reviewed commit SHA is required}
[[ "$RELEASE_SHA" =~ ^[0-9a-f]{40}$ ]] || exit 1
CMS_ROOT=/opt/abc/cms
RELEASE_ROOT="$CMS_ROOT/releases/$RELEASE_SHA"
SHARED_MEDIA="$CMS_ROOT/shared/media"
CMS_ENV="$CMS_ROOT/cms/.env"
CURRENT_LINK="$CMS_ROOT/current"
SERVICE_FILE=/etc/systemd/system/abc-cms.service
DEPLOY_USER=$(id -un)

test -f "$CMS_ENV"
sudo mkdir -p "$CMS_ROOT/releases" "$SHARED_MEDIA"
sudo chown "$DEPLOY_USER" "$CMS_ROOT/releases"
if ! id abc-cms >/dev/null 2>&1; then
  sudo useradd --system --home-dir /nonexistent --shell /usr/sbin/nologin abc-cms
fi
# Runtime owns only mutable media, never source code or deployment credentials.
sudo chown -R abc-cms:abc-cms "$SHARED_MEDIA"
sudo chmod 0750 "$SHARED_MEDIA"
sudo chmod o+x /opt/abc "$CMS_ROOT" "$CMS_ROOT/releases" "$CMS_ROOT/shared"

if [ ! -d "$RELEASE_ROOT/.git" ]; then
  git clone --filter=blob:none --no-checkout \
    https://github.com/ashokabusinessclub/website.git "$RELEASE_ROOT"
fi
cd "$RELEASE_ROOT"
git fetch --depth=1 origin "$RELEASE_SHA"
git checkout --detach "$RELEASE_SHA"
# Never publish originals through Next's public directory. Old URLs are rewritten
# to Payload's restricted file handler by next.config.mjs.
if [ -L cms/public/media ]; then
  rm cms/public/media
elif [ -e cms/public/media ]; then
  echo "Unexpected public media directory; refusing to expose or delete uploads." >&2
  exit 1
fi
cd cms
# Install before making production configuration available to build commands.
npm ci
if [ -L .env ]; then
  test "$(readlink .env)" = "$CMS_ENV"
else
  test ! -e .env
  ln -s "$CMS_ENV" .env
fi
trap 'rm -f "$RELEASE_ROOT/cms/.env"' EXIT
npm run migrate:mark-dev-schema
printf 'y\n' | npm run migrate
npm run build
rm -f .env
trap - EXIT
mkdir -p .next/standalone/.next .next/standalone/public
cp -a .next/static .next/standalone/.next/
if [ -d public ]; then
  cp -a public/. .next/standalone/public/
fi
# Next needs a writable cache, but the runtime must not modify release code.
mkdir -p .next/standalone/.next/cache
sudo chown -R abc-cms:abc-cms .next/standalone/.next/cache
sudo chmod 0750 .next/standalone/.next/cache
sudo -u abc-cms test -r "$RELEASE_ROOT/cms/.next/standalone/server.js"

PREVIOUS_RELEASE=$(readlink -f "$CURRENT_LINK" || true)
UNIT_BACKUP=$(mktemp)
HAD_UNIT=false
if sudo test -f "$SERVICE_FILE"; then
  sudo cp "$SERVICE_FILE" "$UNIT_BACKUP"
  HAD_UNIT=true
fi
rollback() {
  local status=$?
  trap - ERR
  if [ -n "$PREVIOUS_RELEASE" ] && [ -d "$PREVIOUS_RELEASE" ]; then
    ln -sfn "$PREVIOUS_RELEASE" "$CMS_ROOT/current.next"
    mv -Tf "$CMS_ROOT/current.next" "$CURRENT_LINK"
    if [ "$HAD_UNIT" = true ]; then
      sudo cp "$UNIT_BACKUP" "$SERVICE_FILE"
    fi
    sudo systemctl daemon-reload
    sudo systemctl restart abc-cms || true
  fi
  rm -f "$UNIT_BACKUP"
  echo "CMS release activation failed; previous release restored when available." >&2
  exit "$status"
}
trap rollback ERR
sudo mkdir -p /etc/systemd/system
sudo tee "$SERVICE_FILE" > /dev/null <<'UNIT'
[Unit]
Description=ABC CMS (Payload/Next standalone)
After=network.target postgresql.service
[Service]
Type=simple
User=abc-cms
Group=abc-cms
WorkingDirectory=/opt/abc/cms/current/cms/.next/standalone
EnvironmentFile=/opt/abc/cms/cms/.env
ExecStart=/usr/bin/env NODE_ENV=production HOSTNAME=127.0.0.1 PORT=3000 CMS_MEDIA_DIR=/opt/abc/cms/shared/media /usr/bin/node server.js
Restart=always
RestartSec=5
UMask=0027
NoNewPrivileges=true
PrivateTmp=true
PrivateDevices=true
ProtectSystem=strict
ProtectHome=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
RestrictSUIDSGID=true
CapabilityBoundingSet=
AmbientCapabilities=
ReadWritePaths=/opt/abc/cms/shared/media /opt/abc/cms/current/cms/.next/standalone/.next/cache
[Install]
WantedBy=multi-user.target
UNIT
ln -sfn "$RELEASE_ROOT" "$CMS_ROOT/current.next"
mv -Tf "$CMS_ROOT/current.next" "$CURRENT_LINK"
sudo systemctl daemon-reload
sudo systemctl enable abc-cms
sudo systemctl restart abc-cms
HEALTHY=false
for attempt in 1 2 3 4 5 6 7 8 9 10 11 12; do
  if curl --fail --silent --output /dev/null http://127.0.0.1:3000/api/health; then
    HEALTHY=true
    break
  fi
  sleep 5
done
if [ "$HEALTHY" != true ]; then
  echo "CMS health check failed after activation." >&2
  false
fi
# Check the actual process, not just the requested unit configuration.
SERVICE_PID=$(sudo systemctl show --property MainPID --value abc-cms)
SERVICE_USER=$(ps -o user= -p "$SERVICE_PID" | xargs)
test "$SERVICE_USER" = abc-cms
trap - ERR
rm -f "$UNIT_BACKUP"
echo "CMS release healthy and running as abc-cms."
