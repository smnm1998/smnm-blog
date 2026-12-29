# 접근성

[차례](README.md)

## 1. 랜드마크와 본문 바로가기 (`01-7`)

**코드**: [layout.tsx](../../apps/web/src/app/layout.tsx), [nav.tsx](../../apps/web/src/app/_components/nav.tsx)

`<header>`, `<nav>`, `<main>`, `<footer>`는 모양이 같은 `<div>`와 달리 **구역의 역할**을 알려 준다. 스크린 리더 사용자는 이 구역(랜드마크) 단위로 건너뛰며 이동한다. `<nav>`가 여러 개가 될 수 있으면 `aria-label`로 구분한다.

키보드 사용자는 페이지를 열 때마다 헤더의 링크를 모두 지나야 본문에 닿는다. **본문 바로가기** 링크는 첫 번째 Tab에서 나타나 `#content`로 보내 준다. 404 페이지에서 눌러 보니 다음 Tab이 헤더를 건너뛰고 본문의 "홈으로 가기"로 갔다.

**고정 헤더가 있으면 도착한 곳이 가려진다.** 브라우저는 목표를 화면 맨 위에 맞추는데 그 자리를 헤더가 덮고 있기 때문이다. `<html>`에 `scroll-padding-top`을 주면 그만큼 아래에 멈춘다. 80px을 주자 제목이 80px에서 멈췄고, 헤더는 65px에서 끝난다.

<details><summary>Q. 본문 바로가기 링크를 `display: none`으로 숨기면?</summary>

Tab으로도 갈 수 없어서 쓸모가 없어진다. 화면 밖으로 옮겨 두고 `:focus`일 때 안으로 가져온다.
</details>

---

## 2. 현재 위치와 숨기기: 보이는 것과 들리는 것 (`01-7`)

**코드**: [nav.tsx](../../apps/web/src/app/_components/nav.tsx), [logo.tsx](../../apps/web/src/app/_components/logo.tsx)

배경색으로 현재 메뉴를 표시해도 스크린 리더는 알 수 없다. `aria-current`가 그 정보를 전한다.

| 값 | 뜻 | 쓴 곳 |
|---|---|---|
| `page` | 링크가 **바로 이 페이지**를 가리킴 | 홈에서 로고 |
| `true` | 묶음 가운데 **현재 항목** | 메뉴. `/study/frontend`에서도 "공부"가 현재 |

**숨기는 방법마다 숨겨지는 대상이 다르다.**

| 방법 | 화면 | 스크린 리더 |
|---|---|---|
| `display: none` | 숨김 | 숨김 |
| `opacity: 0` | 숨김 | **읽음** |
| `sr-only` | 숨김 | 읽음 |
| `aria-hidden` | 보임 | 숨김 |

메뉴의 접힌 글자는 `opacity: 0`과 폭 0으로 숨겨서, 아이콘만 보일 때도 링크의 이름은 "공부"다. 말풍선은 같은 글자를 한 번 더 보여 주는 것이라 `aria-hidden`을 달았다. 없으면 "일상 일상"으로 읽힌다.

<details><summary>Q. 아이콘만 있는 링크의 이름은 어떻게 정하나?</summary>

안에 글자를 넣고 눈에만 안 보이게 숨긴다. 아이콘은 `aria-hidden`으로 뺀다. `title` 속성은 키보드나 터치로는 볼 수 없어서 이름을 맡기기 어렵다.
</details>
