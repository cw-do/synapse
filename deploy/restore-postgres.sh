#!/usr/bin/env sh
set -eu

SOURCE="${1:-}"

if [ -z "$SOURCE" ] || [ ! -f "$SOURCE" ]; then
  printf 'Usage: %s <backup-file.sql>\n' "$0" >&2
  exit 1
fi

cat "$SOURCE" | docker compose exec -T postgres psql -U synapse -d synapse
printf 'Restore completed from %s\n' "$SOURCE"
