# syntax=docker/dockerfile:1

# 저장소 루트에서 실행: docker build -f apps/api/Dockerfile -t smnm-api .

FROM node:26.15.0-slim AS base
WORKDIR /repo
# package.json의 packageManager와 같은 버전
RUN npm install -g pnpm@12.29.0

# 1. api에 필요한 파일만 골라냄
FROM base AS prune
# package.json의 turbo와 같은 버전
RUN npm install -g turbo@2.11.14
COPY . .
RUN turbo prune api --docker

# 2. 빌드 (개발용 의존성 포함)
FROM base AS build
COPY --from=prune /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ .
RUN pnpm turbo run build --filter=api

# 3. 운영에 필요한 의존성만 설치
FROM base AS prod-deps
COPY --from=prune /repo/out/json/ .
# --filter api...는 devDependencies로 연결된 packages/config까지 설치함
RUN pnpm install --prod --frozen-lockfile --ignore-scripts --filter-prod api...

# 4. 실행 이미지. 여기 담은 것만 배포됨
FROM node:26.15.0-slim AS runner
ENV NODE_ENV=production
WORKDIR /repo
COPY --from=prod-deps /repo/ ./
COPY --from=build /repo/packages/shared/dist ./packages/shared/dist
COPY --from=build /repo/apps/api/dist ./apps/api/dist
WORKDIR /repo/apps/api
USER node
# npm이나 셸로 띄우면 SIGTERM이 node까지 가지 않음
CMD ["node", "dist/main.js"]