#!/bin/bash
# Mở Tâm Linh Studio: ./start.sh  → http://127.0.0.1:3960
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
mkdir -p projects out
PORT=${PORT:-$(python3 -c "import json;print(json.load(open('studio/settings.json')).get('port',3960))")}
if ! curl -s -m 2 127.0.0.1:$PORT/api/meta >/dev/null; then
  PORT=$PORT nohup python3 studio/server.py > projects/server.log 2>&1 &
  sleep 1.5
fi
URL="http://127.0.0.1:$PORT"
command -v open >/dev/null && open "$URL" || echo "Mở trình duyệt: $URL"
