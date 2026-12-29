# 스타일과 글꼴

[차례](README.md)

## 1. Tailwind는 코드를 실행하지 않고 글자로 읽는다 (`01-6`)

**코드**: [globals.css](../../apps/web/src/app/globals.css), [theme-switcher.tsx](../../apps/web/src/features/theme/theme-switcher.tsx) (`styles`)

Tailwind는 소스 파일을 **글자로만 훑어서** 클래스처럼 생긴 단어를 찾고, 찾은 것만 CSS로 만든다. JS를 실행하지 않으므로 실행해야 알 수 있는 이름은 찾지 못한다.

| 코드 | 결과 |
|---|---|
| `const styles = { box: "bg-muted" }` | 만들어짐 |
| `` `bg-${tone}` `` | **에러 없이 빠짐** |
| 토큰에 없는 `text-red-500` | **에러 없이 빠짐** |

그래서 이름을 이어 붙이지 않고, 완성된 이름들을 객체에 적어 두고 고른다.

**`@theme`과 CSS 변수**: v4는 설정을 CSS에 쓴다. `@theme`에 `--color-primary`를 적으면 `bg-primary`, `text-primary` 같은 클래스가 생긴다. 값을 두 단계로 나누면 다크 모드가 쉬워진다.

```css
:root { --primary: #111111; }
.dark { --primary: #fafafa; }
@theme inline { --color-primary: var(--primary); }
```

`inline`을 쓰면 클래스가 `var(--primary)`를 직접 가리킨다. `<html>`에 `dark` 클래스 하나만 붙이면 모든 색이 바뀌고, 컴포넌트마다 `dark:`를 쓸 필요가 없다.

<details><summary>Q. 색을 토큰으로 쓰면 무엇이 좋은가?</summary>

색 이름이 아니라 역할("보조 글자")로 쓰게 된다. 테마를 추가하거나 색을 바꿀 때 컴포넌트를 고치지 않고 변수 값만 바꾸면 된다.
</details>

---

## 2. 웹 글꼴: 필요한 글자만 받기 (`01-6`)

**코드**: [font.css](../../apps/web/src/app/font.css)

영문 글꼴은 글자가 100여 개지만 한글은 완성형만 11,172자다. 파일 하나로 받으면 1,289KB였다.

`@font-face`의 **`unicode-range`**는 "이 파일은 이 글자들만 맡는다"는 표시다. 글꼴을 92조각으로 나누고 조각마다 범위를 적으면, 브라우저는 **화면에 실제로 있는 글자의 조각만** 받는다. 첫 페이지가 받은 양은 조각 3개, 82KB로 줄었다. 글자가 늘면 조각도 늘어서, 테마 버튼의 이름이 들어간 뒤에는 4개, 102KB가 됐다.

- **범위를 빠뜨리면** 화살표 `→` 하나 때문에 1.7MB짜리 한글 코드 글꼴을 받았다.
- **대가도 있다.** 조각마다 `@font-face`가 필요해서 CSS가 gzip 1.9KB에서 15.9KB로 늘었다.
- **`font-display: swap`**은 글꼴이 오기 전에 기본 글꼴로 먼저 보여 준다. 글자는 바로 읽히지만 바뀌는 순간 줄이 밀릴 수 있다.
- **파일 경로 오타는 빌드가 실패하지만, `font-family` 이름 오타는 조용히 기본 글꼴로 나온다.** 브라우저에서 실제로 쓰인 글꼴을 확인해야 한다.

**직접 호스팅하는 이유**: 외부 글꼴 서버에 새로 접속하는 시간이 없고, 방문자의 IP가 다른 회사로 가지 않는다. 파일 이름에 내용의 해시가 들어가서 1년 동안 캐시해도 안전하다. 내용이 바뀌면 이름도 바뀌기 때문이다.

<details><summary>Q. 한글 웹 글꼴이 느리다. 무엇부터 보나?</summary>

실제로 받는 파일의 크기와 개수다. `unicode-range`로 나뉜 조각인지, 쓰지 않는 굵기까지 받는지 확인한다. 그다음 `font-display`와 캐시 헤더를 본다.
</details>

---

## 3. grid의 `fr`: 정중앙에 두기와 펼치기 (`01-7`)

**코드**: [header.tsx](../../apps/web/src/app/_components/header.tsx), [nav.tsx](../../apps/web/src/app/_components/nav.tsx) (`label`)

`fr`은 **남은 공간을 나누는 몫**이다.

**정중앙**: `justify-between`은 요소 사이의 틈을 같게 만든다. 왼쪽 로고와 오른쪽 테마 선택의 폭이 다르면 가운데 메뉴는 화면 중앙에서 밀린다. `grid-cols-[1fr_auto_1fr]`은 양옆 칸을 같은 폭으로 만들어서 메뉴가 항상 정중앙에 온다. 폭 360px부터 1440px까지 재 보니 오차가 0px이었다.

**펼치기**: `width: 0`에서 `width: auto`로는 전환 애니메이션이 되지 않는다. 글자를 grid 칸에 넣고 `0fr`에서 `1fr`로 바꾸면 폭을 몰라도 부드럽게 펼쳐진다.

- 안쪽 요소에 `overflow-hidden`이 있어야 `0fr`에서 완전히 접힌다.
- 안쪽에 `padding`을 주면 접혀도 그만큼 남는다. 간격은 `text-indent`로 줬다.

<details><summary>Q. 가운데 메뉴가 화면 중앙에서 조금 밀려 있다. 왜 그럴 수 있나?</summary>

`justify-between`을 썼고 양옆 요소의 폭이 다를 때다. 틈이 같아질 뿐 가운데가 맞춰지지는 않는다. 양옆 칸을 `1fr`로 같게 만들면 해결된다.
</details>
