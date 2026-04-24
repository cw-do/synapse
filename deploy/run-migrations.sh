#!/usr/bin/env sh
set -eu

docker compose run --rm app npm run db:migrate
