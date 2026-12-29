# 이세민의 블로그

Next.js + NestJS로 제작 중인 개인 기술 블로그입니다. 세팅 중에 있습니다.

## 시작하기

Node.js 26, pnpm 12, Docker가 필요합니다.

```bash
git clone https://github.com/smnm1998/smnm-dev.git
cd smnm-dev
nvm install
npm install -g pnpm@12.29.0
pnpm install
docker compose up -d --wait
pnpm check
```

`docker compose up`은 개발 DB(5432)와 테스트 DB(5433)를 띄웁니다. `pnpm check`는 린트, 타입 검사, 테스트를 한 번에 실행하며, 테스트 DB가 켜져 있어야 통과합니다.

로컬에서 api를 실행하려면 환경변수 예시 파일을 복사합니다. 변수 설명은 예시 파일의 주석에 있습니다.

```bash
cp apps/api/.env.example apps/api/.env
pnpm dev
```

api를 배포용 이미지로 만들어 확인하려면 저장소 루트에서 실행합니다. 두 번째 명령은 이미지를 띄워 응답과 종료 코드를 확인하고 정리합니다. CI도 같은 명령을 씁니다.

```bash
docker build -f apps/api/Dockerfile -t smnm-api .
bash apps/api/scripts/smoke-image.sh smnm-api
```

## 문서

- [로드맵](docs/roadmap.md)
- [기술 결정 기록](docs/decisions.md)
