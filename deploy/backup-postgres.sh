#!/usr/bin/env sh
set -eu

STAMP="$(date +%Y%m%d-%H%M%S)"
TARGET="${1:-deploy/backups/synapse-${STAMP}.sql}"

mkdir -p "$(dirname "$TARGET")"
docker compose exec -T postgres pg_dump -U synapse -d synapse > "$TARGET"
printf 'Backup written to %s\n' "$TARGET"
