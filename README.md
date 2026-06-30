# Summer Study Planner

초록색 파스텔 톤과 여름 테마를 적용한 개인 학습 플래너 웹앱입니다. HTML, CSS, JavaScript만 사용해서 만들었으며 별도의 서버 없이 브라우저에서 바로 실행할 수 있습니다.

## 주요 기능

- 포모도로 타이머
  - 집중 시간, 짧은 휴식, 긴 휴식 설정
  - 기본값: 집중 25분, 짧은 휴식 5분, 긴 휴식 15분
  - 4회 집중 후 긴 휴식으로 전환
- 오늘의 학습 목표 저장
- 학습 노트 및 메모
  - 일반 메모
  - 코드 노트
  - 마크다운 노트와 실시간 미리보기
- 이미지 첨부 갤러리
  - 이미지 업로드
  - 이미지 카드 미리보기
  - 이미지 삭제
- 브라우저 localStorage 저장
  - 새로고침 후에도 기록 유지

## 파일 구조

```text
summer-study-planner/
├─ index.html
├─ style.css
├─ script.js
└─ README.md
```

## 실행 방법

1. 프로젝트 폴더를 다운로드합니다.
2. `index.html` 파일을 브라우저로 엽니다.
3. 타이머, 노트, 이미지 갤러리 기능을 사용합니다.

별도의 설치 과정은 필요하지 않습니다.

## GitHub Pages 배포 방법

1. GitHub에서 새 저장소를 생성합니다.
2. `index.html`, `style.css`, `script.js`, `README.md` 파일을 저장소에 업로드합니다.
3. 저장소의 `Settings` 메뉴로 이동합니다.
4. 왼쪽 메뉴에서 `Pages`를 선택합니다.
5. `Build and deployment` 항목에서 다음처럼 설정합니다.
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
6. 저장 후 잠시 기다리면 GitHub Pages 주소가 생성됩니다.

## 사용 기술

- HTML5
- CSS3
- JavaScript
- localStorage
- FileReader API

## 데이터 저장 방식

이 앱은 서버를 사용하지 않고 브라우저의 `localStorage`에 데이터를 저장합니다.

저장되는 데이터는 다음과 같습니다.

- 오늘의 학습 목표
- 일반 메모
- 코드 노트
- 마크다운 노트
- 이미지 갤러리 데이터
- 완료한 포모도로 횟수

주의할 점은 이미지 데이터가 Base64 형태로 저장되기 때문에 이미지가 많거나 용량이 크면 브라우저 저장 공간을 많이 사용할 수 있다는 점입니다.

## 향후 개선 아이디어

- 달력형 학습 기록
- 공부 시간 통계 차트
- 코드 하이라이트 기능
- 마크다운 라이브러리 적용
- 이미지 확대 보기 모달
- 데이터 내보내기 및 가져오기
- IndexedDB를 활용한 이미지 저장 개선
