#!/bin/sh
set -e
# Создаём/синхронизируем таблицы в БД (ждём пока MySQL начнёт принимать подключения)
i=0
until npx prisma db push --skip-generate; do
  i=$((i+1))
  [ "$i" -ge 20 ] && echo "БД недоступна, выходим" && exit 1
  echo "Ожидание БД ($i/20)..."; sleep 3
done
if [ "$SEED_ON_START" = "true" ]; then node prisma/seed.js; fi
exec node src/server.js
