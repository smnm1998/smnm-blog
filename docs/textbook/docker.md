# 컨테이너와 배포 이미지

[차례](README.md)

이미지, 컨테이너, 볼륨의 뜻은 [데이터베이스](database.md)의 Docker 절에 있다. 여기서는 내 앱을 이미지로 만드는 쪽을 다룬다.

## 1. 레이어와 캐시 (`02-1`)

**코드**: [Dockerfile](../../apps/api/Dockerfile) (`build` 단계)

이미지는 층(레이어)을 쌓은 것이다. `COPY`와 `RUN`은 저마다 파일 변경분을 한 층으로 남긴다. 다시 빌드할 때 명령과 입력 파일이 그대로면 저장해 둔 층을 쓴다. **한 층이 바뀌면 그 아래 줄은 모두 다시 실행된다.**

그래서 **드물게 바뀌는 것을 위에, 자주 바뀌는 것을 아래에** 둔다. 의존성 목록만 먼저 복사해 설치하고, 소스는 그다음에 복사한다.

```dockerfile
COPY --from=prune /repo/out/json/ .   # package.json과 잠금 파일
RUN pnpm install --frozen-lockfile    # 목록이 그대로면 캐시
COPY --from=prune /repo/out/full/ .   # 소스
RUN pnpm turbo run build --filter=api
```

| 바꾼 것 | 다시 빌드한 시간 |
|---|---|
| 처음 (캐시 없음) | 약 29초 |
| 소스 한 줄 | 2.8초 |
| 문서 (`.dockerignore`로 제외) | 1.2초 |

`turbo prune api --docker`는 모노레포에서 `api`에 필요한 패키지만 골라 `out/json`(목록)과 `out/full`(소스)로 나눠 준다. web의 소스를 고쳐도 api의 설치 층이 깨지지 않는다.

<details><summary>Q. Dockerfile에서 `COPY . .`를 맨 위에 두면 무엇이 나빠지나?</summary>

파일 하나만 바뀌어도 그 층이 바뀌고, 아래의 의존성 설치가 매번 다시 실행된다. 의존성 목록을 먼저 복사하면 소스를 고쳤을 때 설치는 캐시를 쓴다.
</details>

---

## 2. 빌드 컨텍스트와 멀티 스테이지 (`02-1`)

**코드**: [Dockerfile](../../apps/api/Dockerfile), [.dockerignore](../../.dockerignore)

`docker build -f apps/api/Dockerfile -t smnm-api .`의 마지막 `.`이 **빌드 컨텍스트**다. `COPY`는 이 폴더 안의 파일만 볼 수 있다. `-f`는 Dockerfile의 위치만 알려 준다. `.`을 빠뜨리면 `requires 1 argument`로 실패한다.

`.dockerignore`에 적은 파일은 컨텍스트에서 빠진다. 비밀값은 여기서 막는다. 층은 쌓이기만 하므로 **나중 줄에서 지워도 앞의 층에는 남기** 때문이다. `RUN rm`으로 지운 파일을 이미지의 앞 층에서 그대로 꺼낼 수 있었다.

**멀티 스테이지**는 `FROM`을 여러 번 써서 빌드 환경과 실행 환경을 나누는 방법이다. 마지막 `FROM`부터의 내용만 배포되고, 앞 단계에서는 `COPY --from`으로 고른 것만 가져온다. 컴파일러, 테스트, 소스가 운영 이미지에 들어가지 않아서 받는 시간이 줄고, 공격에 쓰일 도구도 줄어든다.

운영 의존성만 설치했다고 생각했는데 아니었던 일이 있었다. 에러는 없었고 패키지 수를 세어 보고 알았다.

| pnpm 옵션 (`--prod`와 함께) | 설치된 패키지 | 크기 |
|---|---|---|
| `--filter api...` | 275개 | 233MB |
| `--filter-prod api...` | 147개 | 144MB |

`api...`는 "api와 api가 의존하는 저장소 안 패키지"다. `--filter`는 `devDependencies`로 연결된 설정 패키지까지 따라가고, 그 패키지의 `dependencies`인 ESLint와 Vitest가 운영 의존성으로 설치된다.

<details><summary>Q. Alpine이 더 작은데 Debian slim을 고른 이유는?</summary>

압축한 크기가 slim 124MB, Alpine 103MB로 차이가 21MB였다. Alpine은 C 라이브러리가 glibc가 아니라 musl이라서, 미리 컴파일된 네이티브 패키지가 맞지 않을 수 있다. 지금 코드는 둘 다 동작했고, 크기 차이보다 호환성을 택했다.
</details>

---

## 3. PID 1과 신호, 종료 코드 (`02-1`)

**코드**: [Dockerfile](../../apps/api/Dockerfile) (`CMD`), [main.ts](../../apps/api/src/main.ts) (`enableShutdownHooks`)

`docker stop`은 컨테이너의 **1번 프로세스(PID 1)에만** `SIGTERM`을 보낸다. 기본 10초 안에 끝나지 않으면 `SIGKILL`로 강제 종료한다. 앱이 신호를 잘 처리해도 1번이 앱이 아니면 소용이 없다.

| 시작 명령 | 1번 프로세스 | 종료 코드 |
|---|---|---|
| `node dist/main.js` | node | **0** |
| `sh -c 'node dist/main.js'` | sh | 137 |
| `sh -c '…; exec node dist/main.js'` | node | **0** |
| `npm start` | npm | 1 |

- 셸은 받은 신호를 자식에게 전달하지 않는다. node는 신호가 온 줄도 모르고 강제로 꺼진다.
- `exec`는 새 프로세스를 만들지 않고 **지금 프로세스를 바꿔 끼운다**. 시작 전에 할 일이 있어 셸이 꼭 필요하면 마지막 명령에 `exec`를 붙인다.
- `CMD node dist/main.js`처럼 배열 없이 쓰면 Docker가 `sh -c`로 감싼다. 그래서 `CMD ["node", "dist/main.js"]`로 쓴다.

**종료 코드 읽는 법**: 신호로 죽으면 `128 + 신호 번호`다.

| 코드 | 뜻 |
|---|---|
| 0 | 스스로 정상 종료 |
| 1 | 앱의 에러 |
| 137 | 128 + 9 `SIGKILL`. 시간 초과나 메모리 부족으로 강제 종료 |
| 143 | 128 + 15 `SIGTERM`. 신호를 처리하지 않고 그대로 종료 |

1번 프로세스에는 예외가 있다. 리눅스는 1번에게 **처리 함수가 없는 신호를 전달하지 않는다**. `SIGTERM`을 처리하지 않는 node를 1번으로 띄우면 143이 아니라 137이 나왔고, `docker run --init`으로 작은 프로세스를 1번에 두니 143이 나왔다.

<details><summary>Q. 배포할 때마다 요청 몇 개가 끊긴다. 무엇부터 확인하나?</summary>

옛 컨테이너의 종료 코드를 본다. 137이면 신호가 앱에 닿지 않았거나 기다리는 시간이 짧은 것이다. 1번 프로세스가 앱인지, 앱이 `SIGTERM`을 처리하는지, 플랫폼의 대기 시간이 가장 긴 요청보다 긴지 차례로 확인한다.
</details>

---

## 4. 띄워 보는 검사(smoke test) (`02-1`)

**코드**: [smoke-image.sh](../../apps/api/scripts/smoke-image.sh), [ci.yml](../../.github/workflows/ci.yml) (`image`)

빌드 성공은 이미지가 **만들어졌다**는 뜻일 뿐이다. 운영 의존성이 빠졌거나 시작 명령이 틀린 것은 띄워야 드러난다. 핵심 기능 몇 개만 빠르게 확인하는 검사를 smoke test라고 한다.

- **정해진 시간을 자지 않고 될 때까지 물어본다**(polling). `sleep 10`은 빠를 때는 낭비이고 느릴 때는 부족하다. 대신 상한을 둔다.
- **`curl -f`**: 없으면 500 응답에도 curl은 0으로 끝난다.
- **CPU 종류가 다를 수 있다**: Apple Silicon은 arm64, GitHub의 `ubuntu-latest`는 amd64다. 내 PC에서 만든 이미지가 돈다고 서버에서도 돈다는 보장은 없다.

일부러 망가뜨린 이미지로 검사가 정말 잡는지 확인했다.

| 망가뜨린 것 | 결과 |
|---|---|
| root로 실행 | `실패: root로 실행됨` |
| 셸로 감싼 시작 명령 | `실패: 종료 코드 137` |
| 없는 파일 실행 | `실패: 컨테이너가 바로 꺼짐` |
| 서버가 뜨지 않음 | `실패: /health가 200이 아님` |

<details><summary>Q. 단위 테스트와 E2E가 있는데 왜 또 검사하나?</summary>

테스트는 소스와 개발용 의존성이 모두 있는 환경에서 돈다. 배포되는 것은 이미지이므로, 이미지에만 있는 문제는 이미지를 띄워야 찾는다.
</details>
