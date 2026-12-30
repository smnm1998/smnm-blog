import { database, defineRailway, github, project, service } from "railway/iac";

const SINGAPORE = "asia-southeast1-eqsg3a";

export default defineRailway(() => {
  // postgres()는 기본이 18이라 로컬, CI와 같은 17을 직접 지정
  const db = database("Postgres", "postgres", {
    image: "ghcr.io/railwayapp-templates/postgres-ssl:17",
    defaultMountPath: "/var/lib/postgresql/data",
    region: SINGAPORE,
  });

  const api = service("api", {
    // checkSuites: main의 CI가 성공해야 배포 (Wait for CI)
    source: github("smnm1998/smnm-dev", { branch: "main", checkSuites: true }),
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "apps/api/Dockerfile",
      // 문서나 web만 바뀐 커밋은 배포하지 않음
      watchPatterns: [
        "apps/api/**",
        "packages/**",
        "package.json",
        "pnpm-lock.yaml",
        "pnpm-workspace.yaml",
        "turbo.json",
        ".dockerignore",
      ],
    },
    // 요청이 DB를 기다리는 최대 시간(접속 5초 + 쿼리 12초)보다 길게
    deploy: { drainingSeconds: 20 },
    healthcheck: "/health",
    healthcheckTimeout: 60,
    replicas: { [SINGAPORE]: 1 },
    env: {
      DATABASE_URL: db.env.DATABASE_URL,
      CORS_ORIGINS: "http://localhost:3000",
    },
  });

  return project("smnm-blog", { resources: [db, api] });
});
