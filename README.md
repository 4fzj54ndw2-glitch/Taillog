# 테일로그 (TailLog) — 아이폰 홈 화면 설치용 PWA 패키지

공항 전망대 스포팅 시트 **테일로그** 풀버전(20기종 · 도감/비교/로그·통계/설정 4탭 · 비행 로그북 24컬럼 · ‘내가 탄 비행기’ 탑승 기록 · CSV/JSON 백업)을
아이폰 **Safari → 공유 → 홈 화면에 추가**로 진짜 앱처럼 설치해 혼자 쓰도록 만든 독립 배포 패키지입니다.

서버·계정·DB가 필요 없고, 기록은 전부 이 기기의 브라우저 저장소(localStorage)에만 남습니다.

---

## 1. 폴더 구성

```
taillog-pwa/
├── index.html              # 테일로그 본체 (단일 HTML · 모든 기능·데이터 포함)
├── manifest.webmanifest    # 앱 이름·아이콘·테마색·standalone 설정
├── sw.js                   # Service Worker (오프라인 캐시: taillog-pwa-v3)
├── netlify.toml            # Netlify 기본 설정 (publish ".", sw.js no-cache)
├── icons/
│   ├── apple-touch-icon.png  # 180×180 RGB — 아이폰 홈 화면 아이콘
│   ├── icon-192.png          # 192×192 — 매니페스트 아이콘(안드로이드 등)
│   └── icon-512.png          # 512×512 — 매니페스트 아이콘(스플래시·설치용)
└── README.md
```

압축본 `downloads/taillog-pwa.zip` 은 **압축을 풀면 위 파일들이 최상위에 바로 보이도록**
상위 폴더 한 겹 없이 패키징되어 있습니다. 그대로 Netlify Drop에 드래그하면 됩니다.

---

## 2. 아이폰에 설치하기 (Safari → 홈 화면에 추가)

> ⚠️ 설치와 오프라인 캐시는 **HTTPS 주소**에서만 동작합니다. 먼저 아래 3번이나 4번으로
> 이 폴더를 무료 HTTPS 주소에 올린 뒤, **아이폰 기본 Safari**로 그 주소를 여세요.
> (카카오톡·인스타그램 인앱 브라우저나 Chrome iOS의 "홈 화면에 추가"는 standalone으로 뜨지 않을 수 있습니다.)

1. 아이폰 **Safari**에서 배포된 주소(예: `https://taillog.netlify.app/`)를 엽니다.
2. 화면 아래(최신 iOS는 주소창 옆 `···` 또는 공유 아이콘) **공유** 버튼을 누릅니다.
3. 목록을 내려 **「홈 화면에 추가」** 를 누릅니다.
4. 이름이 **테일로그** 로 잡힌 걸 확인하고 오른쪽 위 **「추가」** 를 누릅니다.
5. 홈 화면에 생긴 테일로그 아이콘으로 열면 주소창 없는 전체 화면 앱처럼 실행됩니다.

- 한 번 열어 둔 뒤에는 인터넷이 끊겨도 앱이 열립니다(Service Worker 캐시).
- 아이폰의 다크 모드는 앱의 야간 램프 테마로 자동 전환됩니다.
- 기록은 기기·주소별로 저장됩니다. 주소가 바뀌거나 기기를 바꾸기 전에는
  앱 안 **설정 탭 → 「백업 JSON 복사」** 로 백업해 두고 새 주소에서 **「JSON 복원 붙여넣기 → 불러오기」** 로 옮기세요.

---

## 3. Netlify Drop — 10초 무료 배포 (가장 쉬움)

1. PC 브라우저에서 <https://app.netlify.com/drop> 을 엽니다.
2. 이 폴더(`taillog-pwa` 폴더 통째, 또는 압축을 푼 `taillog-pwa.zip` 내용물)를
   페이지 가운데 점선 상자에 **그대로 드래그 앤 드롭**합니다.
3. 잠시 뒤 `https://<랜덤-이름>.netlify.app` 주소가 나옵니다. (로그인은 선택, 랜덤 이름으로 바로 배포됨)
4. 그 주소를 아이폰 Safari로 열고 위 **2번** 순서대로 홈 화면에 추가하면 끝.
5. 주소를 바꾸고 싶거나 다시 배포할 때는 Netlify 로그인 후 사이트 → **Deploys → 드래그 앤 드롭**으로
   같은 폴더를 다시 올리면 같은 주소에 갱신됩니다. (무료 플랜, 카드 정보 필요 없음)

---

## 4. GitHub Pages — 무료 배포

1. GitHub에 새 저장소를 하나 만듭니다(예: `taillog-pwa`, Public).
2. 이 폴더 안의 **파일들을 저장소 최상위(root)에 그대로** 올립니다.
   (`index.html`, `manifest.webmanifest`, `sw.js`, `netlify.toml`, `icons/`, `README.md` — 폴더 한 겹 없이)
   - 웹 화면: **Add file → Upload files** 로 폴더째 드래그 후 Commit.
   - 또는 터미널:
     ```bash
     cd taillog-pwa
     git init
     git add .
     git commit -m "TailLog PWA"
     git branch -M main
     git remote add origin https://github.com/<아이디>/taillog-pwa.git
     git push -u origin main
     ```
3. 저장소 **Settings → Pages** 에서
   **Source: Deploy from a branch**, **Branch: `main` / `/ (root)`** 로 지정하고 Save.
4. 1~2분 뒤 `https://<아이디>.github.io/taillog-pwa/` 주소가 생성됩니다.
   이 주소는 상대경로(`./`)로 되어 있어 하위 경로여도 그대로 동작합니다.
5. 그 주소를 아이폰 Safari로 열고 **2번** 순서대로 홈 화면에 추가합니다.

---

## 5. 업데이트 · 관리 메모

- **앱 내용을 고칠 때**: `index.html`(또는 매니페스트·아이콘)을 바꾼 뒤 `sw.js`의
  `const CACHE = 'taillog-pwa-v3';` 를 `v4`, `v5`… 으로 올려 다시 배포하면
  기기에 캐시된 옛 버전이 새 버전으로 교체됩니다.
- **오프라인 전략**: `sw.js`는 설치 시 앱 셸(`./`, `index.html`, 매니페스트, 아이콘 3종)을
  캐시하고, 페이지 열기는 네트워크 우선(실패 시 캐시), 정적 파일은 stale-while-revalidate로 응답합니다.
- **파일을 직접 열지 마세요**: `index.html`을 PC에서 더블클릭(`file://`)하면 Service Worker가 등록되지 않습니다.
  반드시 HTTPS 주소(Netlify / GitHub Pages 등)로 여세요.
- **아이콘 원본**: `projects/taillog-app/assets/icon.png` (1024×1024 RGB)를 Pillow LANCZOS로
  180·192·512 크기로 줄여 만들었습니다.
