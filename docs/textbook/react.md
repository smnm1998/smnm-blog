# React와 Next

[차례](README.md)

## 1. 서버 컴포넌트와 클라이언트 컴포넌트의 경계 (`01-6`)

**코드**: [layout.tsx](../../apps/web/src/app/layout.tsx), [page.tsx](../../apps/web/src/app/page.tsx), [theme-switcher.tsx](../../apps/web/src/features/theme/theme-switcher.tsx)

App Router의 컴포넌트는 기본이 **서버 컴포넌트**다. 서버에서만 실행되고, 그 코드는 브라우저로 가지 않는다. 파일 맨 위에 `"use client"`를 쓰면 그 파일과 거기서 import한 것들이 브라우저로 간다.

| | 서버 컴포넌트 | 클라이언트 컴포넌트 |
|---|---|---|
| 실행되는 곳 | 서버 | **서버(첫 HTML)와 브라우저 둘 다** |
| 할 수 있는 것 | DB나 비밀값 사용, `async` | `useState`, `onClick`, `localStorage` |
| 브라우저가 받는 JS | 없음 | 있음 |

**이름 때문에 오해하기 쉽다.** 클라이언트 컴포넌트도 첫 HTML을 만들 때 서버에서 한 번 실행된다. 그래서 렌더링 중에 `localStorage`를 읽으면 서버에서 문제가 된다.

`"use client"`는 되도록 **아래쪽 작은 컴포넌트**에 단다. 페이지 전체가 아니라 테마 버튼에만 달면, 나머지 화면은 JS 없이 HTML로만 간다. 클라이언트 컴포넌트 안에 서버 컴포넌트를 넣고 싶으면 import하지 않고 `children`으로 받는다. `layout.tsx`의 `ThemeProvider`가 그 예다.

<details><summary>Q. `"use client"`를 단 컴포넌트는 서버에서 실행되지 않나?</summary>

첫 요청에서는 HTML을 만들기 위해 서버에서도 실행된다. `"use client"`는 "브라우저에서만 실행"이 아니라 "브라우저에도 코드를 보낸다"는 경계 표시다.
</details>

---

## 2. hydration: 두 번의 첫 렌더링은 같아야 한다 (`01-6`, `01-7`)

**코드**: [theme-switcher.tsx](../../apps/web/src/features/theme/theme-switcher.tsx) (`useHydrated`), [layout.tsx](../../apps/web/src/app/layout.tsx)

1. 서버가 컴포넌트를 실행해 HTML을 만든다. 화면은 바로 보이지만 버튼은 아직 동작하지 않는다.
2. 브라우저가 **같은 컴포넌트를 한 번 더** 실행해서, 이미 있는 HTML에 이벤트를 연결한다. 이것이 **hydration**이다.

두 결과가 다르면 React는 어디에 연결할지 알 수 없어 경고를 내고, 그 부분을 브라우저에서 다시 그린다. `localStorage`, `window` 크기, 현재 시각, `Math.random()`이 흔한 원인이다.

**해결**: 첫 렌더링은 서버와 똑같이 하고, 연결이 끝난 뒤에 브라우저 값을 반영한다.

```ts
useSyncExternalStore(
  subscribe,
  () => true, // 브라우저의 값
  () => false, // 서버와 hydration 때의 값
);
```

테마 버튼은 이 값이 `true`가 된 뒤에 선택 표시를 한다. 서버 쪽 값을 `true`로 바꾸면 "서버 HTML에서는 아무것도 선택하지 않는다" 테스트가 실패한다.

`suppressHydrationWarning`은 **그 요소 하나의 속성 차이**만 눈감아 준다. `<html>`에 단 이유는 다음 절의 스크립트가 hydration 전에 클래스를 바꾸기 때문이다. 다른 불일치를 숨기는 데 쓰지 않는다.

**미리 만들어 둔 HTML에서도 어긋난다.** 404 페이지는 빌드할 때 한 번 만들어 모든 없는 주소에 똑같이 보낸다. 메뉴가 `usePathname()`으로 현재 위치를 정하자, `/study/nope`에서 서버 HTML은 "선택 없음", 브라우저는 "공부"가 되어 hydration 에러(#418)가 났다. `/nope`만 확인했을 때는 드러나지 않았다. 주소 글자 대신 실제로 그려진 폴더를 알려 주는 `useSelectedLayoutSegment()`는 양쪽에서 같은 값을 준다.

<details><summary>Q. `typeof window !== "undefined"`로 나눠서 그리면 안 되나?</summary>

서버에서는 거짓, 브라우저의 첫 렌더링에서는 참이라 두 결과가 달라진다. 에러를 피하려다 hydration 불일치를 만드는 대표적인 방법이다.
</details>

---

## 3. `useEffect`는 화면이 그려진 뒤에 실행된다 (`01-6`)

**코드**: [layout.tsx](../../apps/web/src/app/layout.tsx) (`ThemeProvider`)

저장된 다크 테마를 `useEffect`에서 적용했더니 새로고침 3번 중 2번은 **흰 화면이 먼저 보였다**. effect는 JS를 받고 hydration이 끝난 뒤에야 실행되는데, 브라우저는 그 전에 HTML을 이미 그리기 때문이다.

next-themes는 HTML 안에 작은 **인라인 스크립트**를 넣는다. 브라우저는 HTML을 읽다가 이 스크립트를 만나면 실행부터 하고 다음을 그린다. 새로고침하면서 프레임마다 배경색을 기록해 보니 처음부터 끝까지 어두운 색 하나였다.

**`useEffect`가 필요한 곳은 React 바깥과 맞출 때다.**

| 하려는 일 | 쓸 곳 |
|---|---|
| props나 state로 값을 계산 | 렌더링 중에 바로 계산 |
| 클릭했을 때 저장 | 이벤트 핸들러 |
| 스크롤 감시, 타이머, 외부 라이브러리 연결 | `useEffect` (정리 함수와 함께) |

<details><summary>Q. 계산한 값을 `useEffect`에서 `setState`로 저장하면 무엇이 나쁜가?</summary>

옛 값으로 한 번 그린 뒤 다시 그린다. 렌더링이 한 번 늘고, 잠깐 틀린 화면이 보일 수 있다. 렌더링 중에 계산하면 값이 어긋날 일이 없다.
</details>

---

## 4. 레이아웃과 에러 경계 (`01-7`)

**코드**: [layout.tsx](../../apps/web/src/app/layout.tsx), [error.tsx](../../apps/web/src/app/error.tsx), [not-found.tsx](../../apps/web/src/app/not-found.tsx)

레이아웃은 페이지를 감싸고, 페이지를 옮겨도 **다시 만들어지지 않는다**. 그래서 헤더의 상태가 유지되고 메뉴 배경이 이전 자리에서 이어서 움직인다.

React는 그리는 중에 에러가 나면 가장 가까운 **에러 경계**의 대체 화면을 보여 준다. Next에서는 `error.tsx`가 그 화면이고, 같은 폴더의 `layout.tsx` 안쪽에 놓인다.

| 에러가 난 곳 | 결과 |
|---|---|
| 페이지를 그리는 중 | `error.tsx` 표시, 헤더는 그대로 동작 |
| 클릭 함수 안 | 화면 변화 없음. `try/catch`로 직접 처리 |
| 같은 폴더의 레이아웃 | 못 잡음. 헤더까지 사라지고 `global-error`(없으면 Next 기본 화면) 표시 |

**`retry`와 `reset`**: 서버 에러의 원인을 없앤 뒤 눌러 보니 `reset`은 에러 화면 그대로였고 `retry`는 복구됐다. `reset`은 이미 받은 실패한 결과를 다시 그리고, `retry`는 서버에 다시 요청한다.

**서버 에러의 메시지는 브라우저로 가지 않는다.** 운영 빌드에서 `throw new Error("DB 비밀번호 1234")`를 실행하니 서버 로그에는 그대로 남고, 브라우저에는 일반 문구와 `digest` 번호만 갔다. 이 번호로 로그를 찾는다.

<details><summary>Q. `error.tsx`가 있으면 `try/catch`는 필요 없나?</summary>

필요하다. 에러 경계는 그리는 중에 난 에러만 잡는다. 클릭 함수는 그리기가 끝난 뒤에 실행되므로 직접 잡아서 안내해야 한다.
</details>

<details><summary>Q. 없는 페이지에 안내 화면만 보여 주면 되지 않나?</summary>

상태 코드도 404여야 한다. 200이면 검색 엔진이 정상 페이지로 본다(soft 404). Next의 `not-found.tsx`는 404 코드와 `noindex`를 함께 보낸다.
</details>

---

## 5. 이전 값이 필요하면 렌더링 중에 기억한다 (`01-7`)

**코드**: [nav.tsx](../../apps/web/src/app/_components/nav.tsx) (`move`)

메뉴 배경이 어느 쪽으로 움직일지 알려면 **직전 메뉴**가 필요하다. props나 주소에는 지금 값만 있다.

```ts
const [move, setMove] = useState({ from: index, to: index });
if (move.to !== index) setMove({ from: move.to, to: index });
```

렌더링 중에 자기 state를 바꾸면 React는 그리던 결과를 버리고 새 값으로 바로 다시 그린다. 화면에는 새 값만 나타난다. `useEffect`에서 바꾸면 옛 값으로 한 번 그린 뒤 다시 그린다.

**조건이 반드시 있어야 한다.** `if`를 지우면 끝없이 다시 그려서, 메뉴 테스트 3개가 모두 에러로 실패했다.

<details><summary>Q. `useRef`에 이전 값을 저장하면 안 되나?</summary>

React는 렌더링 중에 ref를 읽거나 쓰지 않도록 권한다. 렌더링은 버려지거나 여러 번 실행될 수 있는데, ref는 그때 되돌려지지 않아서 값이 어긋날 수 있다.
</details>
