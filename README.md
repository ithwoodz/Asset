# UI 디자인 생성

This is a code bundle for UI 디자인 생성. The original project is available at [Figma](https://www.figma.com/design/lK6coVUAUA6MoYvT0oKxLX/UI-%EB%94%94%EC%9E%90%EC%9D%B8-%EC%83%9D%EC%84%B1).

## 사전 요구사항

- **Node.js** (v18 이상 권장)  
  설치되어 있지 않다면 [nodejs.org](https://nodejs.org/)에서 LTS 버전을 다운로드해 설치한 뒤, 터미널을 다시 열어주세요.

## 로컬에서 실행하기

1. **의존성 설치**
   ```bash
   npm install
   ```

2. **개발 서버 실행**
   ```bash
   npm run dev
   ```

3. 브라우저에서 표시되는 주소(예: `http://localhost:5173`)로 접속해 앱을 확인할 수 있습니다.

## Supabase 연동

- 이 프로젝트는 **Supabase**를 백엔드 DB로 사용합니다.
- `.env.local`에 다음 변수가 설정되어 있어야 합니다 (이미 예시 데이터용 값이 들어 있습니다).
  - `VITE_SUPABASE_URL` — Supabase 프로젝트 URL
  - `VITE_SUPABASE_ANON_KEY` — Supabase anon(public) 키
- 테이블: `companies`, `profiles`, `assets`, `tickets`, `ticket_activities`, `asset_assignments`

## 로그인 / 회원가입 / 회사별 데이터

- **회원가입**: `/signup` — 이메일, 비밀번호, 이름, **회사 이름** 입력. 같은 회사 이름으로 가입한 사용자만 같은 데이터를 봅니다.
- **로그인**: `/login` — 이메일·비밀번호로 로그인. 로그인 후에는 본인 회사의 대시보드·자산·티켓·사용자만 보입니다.
- **예시**: 회사 이름에 **ACME**를 입력하고 가입하면, 기존에 넣어 둔 예시 자산·티켓이 보입니다. 다른 회사 이름으로 가입하면 빈 대시보드가 보입니다.
- Supabase 대시보드에서 **Authentication → Providers → Email** 에서 "Confirm email"을 끄면, 가입 후 바로 로그인된 상태로 사용할 수 있습니다.

## 기타 명령어

- `npm run build` — 프로덕션용 빌드 생성
  