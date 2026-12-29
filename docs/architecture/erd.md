# ERD 초안

> 2026-12-29 작성 (`01-8`). 앞으로 만들 테이블의 관계를 미리 정리한 문서다. 실제 테이블은 기능을 만드는 주차의 명세에서 확정하고 마이그레이션으로 추가한다. 바뀌면 이 문서도 함께 고친다.
>
> 삭제 규칙, 유니크 제약, 실행 계획은 임시 PostgreSQL 17.12에 같은 구조를 만들어 확인했다.

## 1. 전체 관계

```mermaid
erDiagram
    users ||--o{ refresh_tokens : "로그인"
    users ||--o{ comments : "작성"
    users ||--o{ likes : "누름"
    posts ||--o{ comments : "달림"
    posts ||--o{ likes : "받음"
    posts ||--o{ post_views : "조회"
    posts ||--o{ post_tags : "붙음"
    tags ||--o{ post_tags : "분류"
    series |o--o{ posts : "묶음"
    comments |o--o{ comments : "답글"

    users {
        int id PK
        bigint github_id UK
        text username
        text avatar_url "없을 수 있음"
        enum role "USER, ADMIN"
        timestamptz created_at
        timestamptz updated_at
    }
    refresh_tokens {
        int id PK
        int user_id FK
        text token_hash UK "원문은 저장하지 않음"
        uuid family_id "한 번의 로그인에서 이어진 토큰 묶음"
        timestamptz expires_at
        timestamptz used_at "없으면 아직 안 씀"
        timestamptz created_at
    }
    posts {
        int id PK
        text slug UK
        text title
        text summary "없을 수 있음"
        text content "마크다운 원문"
        enum category "frontend, backend, cs, etc, daily"
        enum status "DRAFT, PUBLISHED"
        timestamptz published_at "없으면 발행한 적 없음"
        int series_id FK "없을 수 있음"
        int series_order "없을 수 있음"
        int view_count
        timestamptz created_at
        timestamptz updated_at
    }
    series {
        int id PK
        text slug UK
        text title
        text description "없을 수 있음"
        timestamptz created_at
        timestamptz updated_at
    }
    tags {
        int id PK
        text name UK "소문자"
    }
    post_tags {
        int post_id PK, FK
        int tag_id PK, FK
    }
    comments {
        int id PK
        int post_id FK
        int user_id FK
        int parent_id FK "없으면 댓글, 있으면 답글"
        text content
        timestamptz created_at
        timestamptz updated_at
    }
    likes {
        int post_id PK, FK
        int user_id PK, FK
        timestamptz created_at
    }
    post_views {
        int post_id PK, FK
        date viewed_on PK
        text visitor_hash PK
    }
```

포트폴리오(`projects`)는 정적 파일로 둘지 테이블로 둘지 W7에 정하므로 그리지 않았다.

## 2. 공통 규칙

| 항목 | 규칙 | 이유 |
|---|---|---|
| 기본 키 | 자동 증가 정수 | 작고, 눈으로 읽기 쉽고, 만든 순서와 같아 댓글 cursor로 쓸 수 있다. 공개 글 주소는 `slug`라 글 번호가 드러나지 않는다 |
| 이름 | 테이블은 복수형, 컬럼은 snake_case. Prisma 모델에서는 camelCase로 쓰고 `@map`으로 연결 | PostgreSQL은 따옴표 없는 이름을 소문자로 바꾼다. raw SQL을 쓸 때 따옴표가 필요 없다 |
| 시각 | `timestamptz`, UTC로 저장 | 시간대가 없는 `timestamp`는 어느 나라 시각인지 알 수 없다 |
| 빈 값 | 꼭 필요한 곳에만 `NULL` 허용 | `NULL`이 뜻하는 바가 분명해야 한다 (`published_at`이 없으면 한 번도 발행하지 않음) |

## 3. 삭제 정책

부모 행을 지울 때 자식 행을 어떻게 할지 외래 키마다 정한다.

| 지우는 것 | 영향받는 것 | 정책 | 이유 |
|---|---|---|---|
| 사용자 | `refresh_tokens` | 함께 삭제 | 주인이 없는 로그인 정보는 쓸모가 없고 위험하다 |
| 사용자 | `likes` | 함께 삭제 | 누가 눌렀는지가 곧 데이터다 |
| 사용자 | `comments` | 함께 삭제 | 탈퇴한 사람의 글과 개인정보를 남기지 않는다 |
| 댓글 | 답글(`comments.parent_id`) | 함께 삭제 | 대상이 없는 답글은 뜻이 통하지 않는다 |
| 글 | `comments`, `likes`, `post_views`, `post_tags` | 함께 삭제 | 글이 없으면 모두 의미가 없다. 잠시 숨기려면 `DRAFT`로 되돌린다 |
| 태그 | `post_tags` | 함께 삭제 | 연결만 지우고 글은 남는다 |
| 시리즈 | `posts.series_id` | 비우기 | 묶음을 없애도 글은 남아야 한다 |

- **막기(`RESTRICT`)는 쓰지 않았다.** 관리자가 한 명이고, 지우기 전에 화면에서 한 번 더 묻는 것으로 충분하다.
- **다른 사람의 답글도 사라진다.** A가 탈퇴하면 A의 댓글에 B가 단 답글까지 지워진다(확인함). 댓글 하나를 지울 때도 같다. 답글이 있는 댓글을 "삭제된 댓글입니다"로 남길지는 W5 명세에서 다시 본다.
- 시리즈를 지우면 `series_id`만 비고 `series_order`에는 숫자가 남는다(확인함). `series_id`가 없으면 `series_order`는 무시한다.

## 4. 유니크 제약

애플리케이션에서 먼저 확인해도 두 요청이 동시에 오면 둘 다 통과할 수 있다. 마지막에는 DB가 막아야 한다.

| 제약 | 막는 것 |
|---|---|
| `users.github_id` | 같은 GitHub 계정으로 사용자가 두 번 만들어짐. 사용자 이름은 GitHub에서 바꿀 수 있어서 기준으로 쓰지 않는다 |
| `refresh_tokens.token_hash` | 같은 토큰이 두 행에 존재 |
| `posts.slug`, `series.slug` | 주소 하나에 글이 둘 (`POST_SLUG_CONFLICT`) |
| `posts (series_id, series_order)` | 시리즈 안에서 순서가 겹쳐 이전 글과 다음 글이 애매해짐 |
| `tags.name` | 같은 태그가 둘. `React`와 `react`가 나뉘지 않게 소문자로 바꿔 저장한다 |
| `post_tags (post_id, tag_id)` | 같은 글에 같은 태그가 두 번 |
| `likes (post_id, user_id)` | 좋아요를 두 번 누름 |
| `post_views (post_id, viewed_on, visitor_hash)` | 같은 날 같은 방문자를 두 번 셈 |

- `post_tags`, `likes`, `post_views`는 이 조합을 **기본 키**로 쓴다. 따로 `id`를 둘 이유가 없다.
- 시리즈 순서를 `UPDATE` 한 번으로 맞바꾸면 중간에 값이 겹쳐 실패한다(확인함). 트랜잭션 안에서 음수로 옮겼다가 새 순서를 넣는다.

## 5. 인덱스 후보

기본 키와 유니크 제약에는 인덱스가 자동으로 생긴다. **외래 키에는 자동으로 생기지 않는다.**

| 인덱스 | 쓰는 곳 | 추가 시점 |
|---|---|---|
| `posts (published_at DESC)` | 공부, 일상, 분류별 목록을 최신순으로 조회 | W2 |
| `post_tags (tag_id)` | 태그로 글 찾기. 기본 키는 `post_id`가 앞이라 쓸 수 없다 | W2 |
| `refresh_tokens (user_id)` | 사용자의 모든 로그인 끊기, 사용자 삭제 | W3 |
| `refresh_tokens (family_id)` | 이미 쓴 토큰이 다시 오면 묶음 전체를 무효로 만들기 | W3 |
| `comments (post_id, parent_id, id)` | 글의 댓글을 cursor로 나눠 조회 | W5 |
| `comments (parent_id)` | 답글 조회, 댓글 삭제 | W5 |
| `comments (user_id)`, `likes (user_id)` | 사용자 삭제 | W5 |
| `posts`의 제목과 본문 (`pg_trgm` GIN) | 검색 | W5 |

**넣지 않은 것**: `posts (category, published_at)`. 글 2,000개로 확인하니 PostgreSQL이 이 인덱스를 두고도 `published_at` 인덱스를 골랐다. 최신 글부터 훑으면 50개만 보고도 10개를 채울 수 있었다. 인덱스는 쓸 때마다 함께 고쳐야 하므로 쓰이지 않는 것은 만들지 않는다.

**외래 키 인덱스의 효과**: 댓글과 답글 25만 개에서 사용자 한 명을 지웠다.

| `comments`의 `user_id`, `parent_id` 인덱스 | 걸린 시간 |
|---|---|
| 있음 | 약 0.5ms |
| 없음 | 약 900ms |

함께 지울 댓글과 답글을 찾으려고 매번 테이블 전체를 읽기 때문이다.

## 6. 테이블별 메모

### users, refresh_tokens (W3)
- `role`은 로그인할 때 GitHub 번호를 `ADMIN_GITHUB_ID`와 비교해 정한다.
- 토큰을 갱신하면 새 행을 만들고 옛 행에 `used_at`을 적는다. `used_at`이 있는 토큰이 다시 오면 훔친 토큰일 수 있으므로 같은 `family_id`를 모두 지운다. 자세한 흐름은 W3 명세에서 정한다.

### posts, series, tags (W2)
- 분류는 값 하나만 저장한다. `daily`가 아니면 공부 글이다. 종류가 고정되어 있어 테이블이 아니라 `enum`으로 둔다.
- 글 하나는 시리즈 하나에만 속한다.
- 글과 태그는 N:M이다. 한 컬럼에 `"react,next"`처럼 넣으면 태그로 찾기 어렵고 오타를 막을 수 없어서 `post_tags`로 푼다.

### comments, likes (W5)
- 답글은 한 단계만 허용한다. "답글의 답글"과 "다른 글의 댓글에 단 답글"은 외래 키로 막지 못하므로 서비스에서 검사하고 테스트한다.
- 좋아요 수는 저장하지 않고 센다. 기본 키가 `post_id`로 시작해서 그 글의 행만 읽는다.

### post_views (W5)
- 기록이 새로 추가됐을 때만 같은 트랜잭션에서 `posts.view_count`를 1 올린다. 같은 날 두 번, 다음 날 한 번 조회하니 2가 됐다(확인함).
- `view_count`는 `post_views`로 계산할 수 있는 값을 한 번 더 저장한 것이다(반정규화). 목록에서 매번 세지 않으려고 둔다. 합계가 따로 있으니 오래된 기록은 지워도 된다.
- IP는 저장하지 않고 해시만 저장한다. 해시에 넣을 값과 날짜 기준(한국 시간)은 W5 명세에서 정한다.

## 7. 나중에 정할 것

| 시점 | 내용 |
|---|---|
| W2 | 발행 시각이 같은 글의 순서. `published_at`만으로 정렬하면 쪽을 넘길 때 같은 글이 두 번 나오거나 빠질 수 있어 `id`를 두 번째 기준으로 넣을지 본다 |
| W4 | 발행한 글을 `DRAFT`로 되돌릴 때 `published_at`을 남길지. 공개 여부는 `status`로만 판단한다 |
| W4 | 업로드한 이미지를 테이블로 관리할지. 관리하지 않으면 글에서 빠진 이미지가 R2에 남는다 |
| W5 | 답글이 있는 댓글을 지울 때 자리를 남길지 |
| W7 | 포트폴리오 데이터를 정적 파일로 둘지 테이블로 둘지 |
