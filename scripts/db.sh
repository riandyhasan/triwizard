#!/usr/bin/env bash
# Local Postgres 16 + MinIO via plain `docker run`
# (the `docker compose` v2 plugin is not installed on this machine).
#
#   scripts/db.sh up      start containers
#   scripts/db.sh down    stop & remove containers (keeps volumes)
#   scripts/db.sh nuke     stop & remove containers AND volumes (data loss)
#   scripts/db.sh status   show container status
set -euo pipefail

DB_NAME=jat-db
MINIO_NAME=jat-minio

up() {
  if [ -z "$(docker ps -aq -f name=^/${DB_NAME}$)" ]; then
    docker run -d --name "${DB_NAME}" \
      -e POSTGRES_USER=jat -e POSTGRES_PASSWORD=jat -e POSTGRES_DB=jat \
      -p 5433:5432 -v jat-pgdata:/var/lib/postgresql/data \
      --health-cmd='pg_isready -U jat -d jat' --health-interval=5s \
      postgres:16
  else
    docker start "${DB_NAME}" >/dev/null
  fi

  if [ -z "$(docker ps -aq -f name=^/${MINIO_NAME}$)" ]; then
    docker run -d --name "${MINIO_NAME}" \
      -e MINIO_ROOT_USER=minio -e MINIO_ROOT_PASSWORD=minio12345 \
      -p 9000:9000 -p 9001:9001 -v jat-miniodata:/data \
      minio/minio server /data --console-address ":9001"
  else
    docker start "${MINIO_NAME}" >/dev/null
  fi

  echo "Waiting for Postgres to be ready..."
  for _ in $(seq 1 30); do
    if docker exec "${DB_NAME}" pg_isready -U jat -d jat >/dev/null 2>&1; then
      echo "Postgres ready on localhost:5433 (jat/jat, db=jat)"
      echo "MinIO console: http://localhost:9001 (minio/minio12345)"
      return 0
    fi
    sleep 1
  done
  echo "Postgres did not become ready in time" >&2
  exit 1
}

down() {
  docker rm -f "${DB_NAME}" "${MINIO_NAME}" 2>/dev/null || true
  echo "Stopped & removed containers (volumes kept)."
}

nuke() {
  down
  docker volume rm jat-pgdata jat-miniodata 2>/dev/null || true
  echo "Removed volumes (all local data deleted)."
}

status() {
  docker ps -a --filter "name=${DB_NAME}" --filter "name=${MINIO_NAME}" \
    --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
}

case "${1:-up}" in
  up) up ;;
  down) down ;;
  nuke) nuke ;;
  status) status ;;
  *) echo "usage: scripts/db.sh {up|down|nuke|status}" >&2; exit 1 ;;
esac
