#!/usr/bin/env bash
# 이미지를 실제로 띄워 확인: /health 응답, 실행 사용자, 종료 코드
# 저장소 루트에서 실행: bash apps/api/scripts/smoke-image.sh smnm-api
set -euo pipefail

image=${1:?이미지 이름을 넘겨야 함}
name="smoke-$$"

fail() {
  docker logs "$name" >&2
  echo "실패: $1" >&2
  exit 1
}

# 성공하든 실패하든 컨테이너를 지움
trap 'docker rm -f "$name" >/dev/null 2>&1' EXIT

# /health는 DB에 가지 않으므로 DB 주소는 형식만 맞춤
docker run -d --name "$name" -p 127.0.0.1::4000 \
  -e DATABASE_URL=postgresql://smoke:smoke@localhost:5432/smoke \
  -e CORS_ORIGINS=http://localhost:3000 \
  "$image" >/dev/null

# 서버가 뜰 때까지 최대 30초 기다림
for _ in {1..30}; do
  # 컨테이너의 4000번에 연결된 바깥 주소 (예: 127.0.0.1:55001)
  address=$(docker port "$name" 4000/tcp) || fail "컨테이너가 바로 꺼짐"
  curl -fs --max-time 2 "http://$address/health" && break
  sleep 1
done
curl -fs --max-time 2 -o /dev/null "http://$address/health" || fail "/health가 200이 아님"
echo " /health 200"

uid=$(docker exec "$name" id -u)
[ "$uid" -ne 0 ] || fail "root로 실행됨"
echo "실행 사용자 uid $uid"

docker stop "$name" >/dev/null
code=$(docker inspect --format '{{.State.ExitCode}}' "$name")
[ "$code" -eq 0 ] || fail "종료 코드 $code (137이면 강제 종료)"
echo "종료 코드 0"