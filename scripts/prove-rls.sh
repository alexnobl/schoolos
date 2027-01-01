#!/usr/bin/env bash
# Starts a throwaway PostgreSQL in a temp folder, runs prove-rls.sql, tries two backups, and removes everything again.
set -u; here="$(cd "$(dirname "$0")" && pwd)"; d="$(mktemp -d)"; port=55439
initdb -D "$d/pg" -U postgres -A trust -E UTF8 --no-sync >/dev/null || exit 1
pg_ctl -D "$d/pg" -o "-p $port -c listen_addresses=127.0.0.1 -c fsync=off" -l "$d/log" -w start >/dev/null || { cat "$d/log"; exit 1; }
trap 'pg_ctl -D "$d/pg" -m immediate stop >/dev/null; rm -rf "$d"' EXIT
export PGHOST=127.0.0.1 PGPORT=$port PGUSER=postgres PGDATABASE=postgres
psql -Xq -c 'select version()' -t; psql -Xq -f "$here/prove-rls.sql" 2>&1 | sed 's/^psql:[^ ]*: //'
echo "12 backup as owner:"; pg_dump -U schoolos_owner -t students >/dev/null 2>"$d/e" && echo "worked" || head -1 "$d/e"
echo "13 backup with a BYPASSRLS role:"; pg_dump -U schoolos_backup -t students 2>&1 | grep -cE '^[12]\s' | sed 's/$/ rows saved/'
