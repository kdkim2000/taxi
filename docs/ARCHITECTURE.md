# 아키텍처: 경남 택시운전자격 시험 대비 앱

요구사항은 [PRD.md](PRD.md)를 따른다. 이 문서는 그것을 어떤 구조로 만들었는지 적는다 (2026-12-25 구현 기준).

## 1. 한눈에 보기

서버 없는 정적 웹앱이다. `public/` 폴더를 Vercel이 그대로 서비스한다. 휴대폰에 설치해 오프라인으로 쓸 수 있고, 개발할 때는 `public/index.html`을 더블클릭해 실행한다.

```text
data/     (이론, 문제, 암기표)
    │
js/core/   (출제, 채점, 진도: 화면과 저장소를 모르는 순수 함수)
    │
js/ui/     (화면)  ───  js/store.js  (localStorage)
    │
js/app.js  (시작, 화면 전환, 서비스 워커 등록)
```

의존 방향은 `app → ui → core, store → data`이다. 반대 방향으로 부르지 않는다.

## 2. 의사결정

| # | 결정 | 이유 | 감수하는 것 |
| --- | --- | --- | --- |
| 1 | Vercel 정적 배포 + PWA | 주소로 접속하고, 휴대폰에 설치해 오프라인으로 푼다 | 파일이 늘고 공개 URL이 생긴다. 첫 접속에는 인터넷이 필요하다 |
| 2 | JS를 역할별 파일로 분리 | 파일이 작아지고 출제·채점을 따로 검사할 수 있다 | `<script>` 순서를 직접 관리한다 |
| 3 | 개발용 Node 검사 스크립트 | 이론 15장 125절과 문제 665개는 눈으로 검사하기 어렵다 | 개발할 때 Node가 필요하다 (앱 실행에는 불필요) |
| 4 | ES 모듈 대신 일반 스크립트 | `file://` 더블클릭 실행을 유지한다 | 전역 이름공간 `window.App`을 쓴다 |
| 5 | 주소의 `#` 뒤로 화면 전환 | `file://`에서 동작하고, 서버 경로 설정 없이 뒤로가기와 새로고침이 된다 | 주소가 `#/quiz` 형태가 된다 |
| 6 | 배포 파일을 `public/`에 모은다 | `docs/`, `scripts/`, `CLAUDE.md`가 웹에 노출되지 않는다 | 경로가 한 단계 깊어진다 |
| 7 | 이론을 HTML이 아닌 블록 데이터로 둔다 | `innerHTML` 없이 그리고, 절 ID와 출처를 검사할 수 있다 | 쓸 수 있는 모양이 문단·목록·표·주의로 제한된다 |
| 8 | 이론과 문제를 장 ID로 묶는다 | 이론 ↔ 문제 이동, 장별 진도, 취약 장이 같은 기준을 쓴다 | 장 구성을 바꾸면 데이터를 함께 고쳐야 한다 |
| 9 | 풀이 순서와 시험 상태는 메모리에, 결과만 `localStorage`에 | 저장 형식이 작고 단순하다 | 새로고침하면 풀던 순서와 시험이 사라진다 |
| 10 | 글꼴·아이콘·스타일에 외부 자원을 쓰지 않는다 (기기 글꼴, 인라인 SVG, CSS 한 파일) | 오프라인에서 같게 보이고 받을 것이 없다 | 기기마다 글꼴이 달라 보인다 |

## 3. 파일 구조

```text
public/                        배포되는 것은 이 폴더뿐
  index.html                   화면 틀(건너뛰기 링크, 위 막대, 메뉴, 본문), 스크립트 로드
  manifest.webmanifest         설치 정보
  sw.js                        오프라인 캐시
  icons/                       icon-192.png, icon-512.png
  css/style.css                디자인 값(CSS 변수), 화면 스타일, 반응형
  js/
    config.js                  과목, 장, 문항 수, 시험 시간, 합격선
    core/quiz.js               섞기, 학습 순서, 모의고사 출제, 채점
    core/progress.js           장별 진도, 정답률, 취약 장
    store.js                   학습 기록과 설정 읽기·쓰기
    ui/dom.js                  요소 생성 도우미
    ui/nav.js                  위 막대(글자 크기, 다크 모드), 아이콘 메뉴
    ui/home.js                 요약, 진도, 취약 장, 최근 결과
    ui/theory.js               이론 목록, 본문
    ui/quiz.js                 문제풀기 목록, 장 풀이, 오답노트, 북마크
    ui/solve.js                문제 풀이 (장·오답·북마크가 함께 사용)
    ui/exam.js                 시험 안내, 모의고사, 결과
    ui/geo.js                  지리 암기
    app.js                     라우터, 시작, 서비스 워커 등록
  data/
    theory/                    law.js  safety.js  service.js  geo.js
    questions/                 law.js  safety.js  service.js  geo.js
    geo.js                     지리 암기표
scripts/
  check.js                     개발용 검사
  serve.js                     로컬 확인용 서버
docs/                          요구사항, 구조, 계획, 배경 자료
  coverage/                    과목별 주제 점검표, 출제범위 판단
  images/                      README의 화면 이미지
data/                          원본 학습 자료 (.gitignore, 저장소에 올리지 않음)
README.md, CLAUDE.md
vercel.json                    배포 설정
```

스크립트 로드 순서(`index.html`): `config → data/geo → data/theory/* → data/questions/* → core/* → store → ui/dom → ui/nav → ui/theory → ui/solve → ui/quiz → ui/home → ui/geo → ui/exam → app`

## 4. 모듈

각 파일은 즉시 실행 함수로 감싸고 `window.App`에 필요한 것만 올린다.

### config.js

시험 기준의 숫자와 장 목록은 여기에만 둔다: `subjects`(과목 ID, 이름 `name`, 짧은 이름 `short`, 문항 수 `examCount`, `chapters`), `examMinutes`(70), `passScore`(42).

### core/quiz.js

`document`, `localStorage`를 쓰지 않는다. 입력을 바꾸지 않고 결과를 돌려준다. 난수 함수는 인자로 바꿔 끼울 수 있게 한다.

| 함수 | 하는 일 |
| --- | --- |
| `shuffle(list, random)` | 새 배열로 섞는다 |
| `shuffleChoices(question, random)` | 섞은 보기와 새 정답 위치 |
| `studyOrder(questions, solved, random)` | 안 푼 문제를 앞에 둔다 |
| `buildExam(questions, subjects, random)` | 과목 순서대로, 과목별 문항 수만큼 무작위로 뽑는다. 모자라면 과목과 부족한 수를 돌려준다 |
| `grade(examQuestions, answers, passScore)` | 총점, 과목별 점수, 합격 여부, 틀린 ID |

### core/progress.js

| 함수 | 하는 일 |
| --- | --- |
| `chapterStats(questions, solved)` | 장별 전체 수, 푼 수, 맞은 수 |
| `weakChapters(stats, minSolved, count)` | `minSolved`개 이상 풀고 틀린 것이 있는 장을 정답률 낮은 순(같으면 많이 푼 순)으로 `count`개. 홈은 5문제, 3개 |
| `percent(correct, solved)` | 반올림한 백분율, 푼 것이 없으면 0 |

### store.js

| 함수 | 하는 일 |
| --- | --- |
| `load()` | 저장된 기록. 없거나 깨졌으면 빈 기록 |
| `recordAnswer(id, correct)` | `solved` 갱신, 틀리면 `wrong`에 추가, 맞히면 제거 |
| `addWrong(id)` | 풀지 않은 문제를 오답노트에만 넣기 |
| `addExam(result)` | 결과 추가, 최근 10개 유지 |
| `toggleBookmark(id)` | 북마크 넣기·빼기 |
| `setFontScale(step)` | 글자 크기 단계 저장 |
| `setTheme(theme)` | 다크 모드 선택 저장 |
| `setLastChapter(id)` | 마지막으로 연 이론 장 저장 |
| `isPersistent()` | 저장할 수 있는지 |
| `reset()` | 학습 기록 초기화 (글자 크기, 다크 모드는 남김) |

- `localStorage`는 이 파일에서만 접근한다
- 키는 `gntaxi.v1`. 형식은 PRD 6절을 따르고, 형식이 바뀌면 키의 버전을 올려 옮긴다
- 읽은 값의 모양이 다르면 그 항목만 버린다
- 저장에 실패하면 메모리에만 두고, 기록이 남지 않는다고 화면에 알린다
- `data/`에서 사라진 ID는 통계와 오답노트에서 무시한다

### ui/

- 화면마다 `render(root, params)` 하나를 둔다. 화면을 바꿀 때 `root`를 비우고 다시 그린다. `params`는 주소의 뒷부분이다
- 정리할 것이 있는 화면(풀이의 키 입력)은 정리 함수를 돌려주고, 라우터가 떠날 때 부른다
- 문제 글자는 `textContent`로 넣고 `innerHTML`은 쓰지 않는다. 요소는 `App.ui.el(tag, attrs, children)`로 만든다
- 이론과 문제의 `source`가 주소이면 링크로, 아니면 "학습용 정리 자료"로 보여준다. 위키백과 출처가 있는 절은 그 사실을 적는다

화면끼리 함께 쓰는 것:

| 모듈 | 함께 쓰는 것 |
| --- | --- |
| `ui.nav` | `mount`, `setActive`, `sizes`, `getScale`, `setScale` |
| `ui.theory` | `availableChapters` (홈의 "이어서 공부하기") |
| `ui.quiz` | `questionsOf`, `findChapter`. 같은 파일에서 `ui.wrong`, `ui.bookmarks` 화면도 낸다 |
| `ui.solve` | `render(root, options)`, `sourceNode`, `unverifiedNote`, `has`, `discard` |
| `ui.exam` | `isRunning`, `confirmLeave`, `discard` |

**풀이 상태(`ui/solve.js`):** 묶음(장, 오답 과목, 북마크)마다 섞은 문제 순서와 고른 답을 메모리에 둔다. 그래서 이론을 보고 돌아와도 이어 풀고, 오답노트에서 맞혀 목록에서 빠져도 그 화면은 남는다. 숫자키 1~4와 좌우 화살표를 받는다.

### 화면 스타일 (`css/style.css`)

- 색과 크기는 `:root`의 CSS 변수에 모은다. 값은 PRD 4절
- 다크 모드는 최상위 요소의 `data-theme` 속성으로 정하고, 없으면 `prefers-color-scheme`을 따른다. `theme-color`도 함께 바꾼다
- 글자 크기는 최상위 요소의 `data-scale`(1~3) 하나를 바꾸고, 글자 단위는 `rem`을 쓴다
- 과목 색은 `.subject-{id}`가 정하는 `--sign`으로 점과 진도 막대에만 쓴다
- 폭 768px 미만: 메뉴는 아래, 답안 표기란은 버튼으로 연다. 768px 이상: 메뉴는 위, 이론 목차와 답안 표기란을 옆에 둔다. 960px 이상: 앱 이름, 메뉴, 버튼이 한 줄
- 풀이와 시험의 이전·다음(`.stepper.dock`)은 화면 아래에 붙는다
- `prefers-reduced-motion`이면 전환을 끈다

### app.js

| 주소 | 화면 |
| --- | --- |
| `#/` | 홈 |
| `#/theory` | 이론 목록 |
| `#/theory/{장}` | 이론 본문 |
| `#/theory/{장}/{절}` | 이론 본문의 해당 절 (열고 그 위치로 스크롤) |
| `#/quiz` | 문제풀기 목록 |
| `#/quiz/{장}` | 장별 문제 풀이 |
| `#/wrong` | 오답노트 (과목별 오답 수) |
| `#/wrong/{과목}` | 오답 다시 풀기 |
| `#/bookmarks` | 북마크 |
| `#/bookmarks/solve` | 북마크 문제 풀기 |
| `#/exam` | 모의고사 |
| `#/geo` | 지리 암기 |

모르는 주소는 홈으로 보낸다. 없는 장이나 과목이면 그 목록을 보여준다. 결과 화면은 `#/exam` 안에서 보여준다. "본문으로 건너뛰기"는 `#`을 화면 전환에 쓰므로 주소를 바꾸지 않고 초점만 옮긴다.

## 5. 모의고사 상태

```text
시험 안내 ──(시험 시작, 출제 성공)──▶ 진행 중 ──(제출 또는 시간 종료)──▶ 결과
    ▲                                   │
    └───────────(나가기 확인)───────────┘
```

- 시험 상태는 메모리에만 둔다: `{ items, answers, index, endsAt, timer, sheetOpen }`. `items`는 보기를 섞은 문제의 사본이다. 새로고침하면 사라진다
- 남은 시간은 `끝나는 시각 - 현재 시각`으로 계산하고 0.25초마다, 그리고 화면이 다시 보일 때 갱신한다. 5분 이하면 빨간색이다
- 시간이 끝난 뒤의 답 고르기, 제출, 나가기는 모두 자동 제출이 된다
- 진행 중 다른 화면으로 가면 확인을 받고, 취소하면 주소를 `#/exam`으로 되돌린다. 새로고침과 창 닫기는 `beforeunload`로 경고한다 (일부 휴대폰 브라우저는 경고를 띄우지 않는다)
- 기록과 오답은 제출할 때 한 번 저장한다. 안 푼 문제는 `addWrong`, 푼 문제는 `recordAnswer`
- 시험 화면에는 위 막대와 메뉴를 숨기고 "나가기"만 둔다

### 시험 화면 배치

```text
휴대폰                                넓은 화면
┌ 과목명          [글자] [나가기] ┐    ┌ 과목명  남은 시간  안 푼 문항       [글자][나가기] ┐
│ 남은 시간          안 푼 문항   │    │ ━━━ 진행 막대                                     │
│ ━━━ 진행 막대                   │    │ 문제                        │ 답안 표기란         │
│ 문제                            │    │ 1 2 3 4                     │ 범례, 1~70, 제출    │
│ 1 2 3 4                         │    │ 이전 · 다음 · 제출          │                     │
│ 이전 · 다음 / 답안 표기란 · 제출│    └─────────────────────────────┴─────────────────────┘
└─────────────────────────────────┘
```

- 휴대폰에서 답안 표기란을 열면 문제 자리에 보이고, 아래에 "문제로 돌아가기"와 "제출"이 붙는다
- 실제 시험 화면을 확인하지 못한 가정이므로(PRD 2절), 배치 변경이 `ui/exam.js`와 CSS 안에서 끝나게 한다

## 6. 오프라인과 배포

### 서비스 워커 (`sw.js`)

- 설치할 때 `FILES` 목록의 앱 파일 전부를 HTTP 캐시를 거치지 않고 받아 담고, 바로 활성화한다
- 요청은 **네트워크를 먼저** 쓰고 실패하면 캐시를 쓴다 (주소의 `?` 뒤는 무시하고 찾는다). 고친 정답이 옛 캐시에 가려지지 않게 하기 위해서다
- 같은 출처의 `GET` 성공 응답만 캐시한다
- 캐시 이름은 `gntaxi-v1`이고, 접두어 `gntaxi-`의 옛 캐시만 지운다
- `public/`에 파일을 더하거나 빼면 `FILES`를 고친다 (`check.js`가 확인한다)

### `file://`와 웹의 차이

- 서비스 워커 등록과 manifest 연결은 `http(s)`에서만 `app.js`가 한다. `file://`에서는 하지 않아 콘솔 오류가 나지 않는다
- 학습 기록은 주소별로 따로 저장된다. 파일 실행, Vercel 미리보기 주소, 운영 주소의 기록은 서로 합쳐지지 않는다. 공부는 운영 주소에서 한다

### Vercel 배포

GitHub 저장소 `kdkim2000/taxi`가 Vercel에 연결되어 있다. 운영 주소는 https://taxi-five-flame.vercel.app 이다.

`vercel.json`:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "outputDirectory": "public",
  "headers": [
    {
      "source": "/sw.js",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }]
    }
  ]
}
```

- 빌드 명령과 환경 변수는 없다 ([설정 문서](https://vercel.com/docs/project-configuration/vercel-json))
- [push할 때마다 배포된다](https://vercel.com/docs/git/vercel-for-github). 운영 브랜치는 [`main`, 없으면 `master`](https://vercel.com/docs/git)다. 현재 저장소는 `main`을 쓴다
- push가 곧 배포이므로 push 전에 `node scripts/check.js`를 통과시킨다
- 운영 주소는 누구나 접속할 수 있다고 보고, 개인 정보를 넣지 않는다. 접근 제한은 없다 (2026-12-25 확인)
- 무료 요금제(Hobby)는 개인의 비상업 용도에 한한다
- Vercel CLI는 쓰지 않는다. 쓰게 되면 생기는 `.vercel/`을 `.gitignore`에 넣는다

## 7. 검사 (`scripts/check.js`)

`node scripts/check.js`로 실행한다. 외부 패키지 없이 `node:fs`, `node:assert`만 쓴다. `public/`의 `js/config.js`, `data/` 아래 모든 파일, `js/core/`를 가짜 `window`로 읽어 검사하고, 실패하면 0이 아닌 코드로 끝난다.

| 대상 | 검사 |
| --- | --- |
| 시험 기준 | 70문항, 70분, 42문항 합격 |
| 지리 암기표 | 18개 시·군, 빈 값과 중복 없음 |
| 장 | 15개이고 과목 ID로 시작. 모든 문제와 이론의 장 ID가 `config`에 있음 |
| 이론 | 절 ID 중복과 형식, 블록 종류, 표의 열 수 일치, `source` 있음 |
| 문제 | `id` 중복과 형식, 과목·장 일치, `section`이 실제 이론 절, 보기 4개(서로 다름), `answer` 0~3, 해설과 `source` 있음, 미확인 절의 문제는 `unverified` |
| 섞기와 순서 | 섞은 뒤 정답 유지, 안 푼 문제 먼저, 원본 유지 |
| 출제·채점 | 과목 순서와 문항 수, 중복 없음, 문제 부족 처리, 안 푼 문제 오답, 41문항 불합격·42문항 합격 |
| 기록과 진도 | 모의고사 결과 최근 10개, 장별 집계와 취약 장 |
| 배포 파일 | `index.html`이 부르는 파일이 있음, `sw.js`의 캐시 목록과 `public/`의 실제 파일이 같음, manifest 아이콘, `vercel.json`이 `public`만 배포 |

장별 문제 수와 목표(PRD 2절)는 알려주기만 하고 실패로 치지 않는다.

이론과 정답이 사실과 맞는지는 이 스크립트가 검사할 수 없다. `source`를 직접 대조해야 한다.

## 8. 로컬 확인 (`scripts/serve.js`)

`node scripts/serve.js`는 `public/`만 `localhost:8080`으로 연다. `--lan`은 같은 네트워크의 다른 기기에도 열고, `--port=`로 포트를 바꾼다. 캐시하지 않는 응답을 보낸다.

화면 동작과 배치는 자동 검사가 없다. 브라우저에서 직접 눌러 보고 360px 폭을 확인한다 (CLAUDE.md).
