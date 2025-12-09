#!/bin/sh

set -e

echo "Waiting for database..."

sleep 2

echo "Running Alembic Migrations..."

alembic upgrade head

echo "Starting Uvicorn Server..."

exec uvicorn app.main:app --host 0.0.0.0 --port 8000