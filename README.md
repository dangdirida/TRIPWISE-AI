# TRIPWISE AI

AI 여행 플래너 - 목적지, 기간, 취향을 입력하면 OpenAI로 맞춤 여행 일정을 생성합니다.

## AI 일정 생성 사용 방법

1. **OpenAI API 키 준비**  
   [OpenAI API Keys](https://platform.openai.com/api-keys)에서 API 키를 발급받습니다.

2. **환경 변수 설정**  
   프로젝트 루트에 `.env` 파일을 만들고 다음 내용을 넣습니다.
   ```bash
   cp .env.example .env
   ```
   `.env`에서 `OPENAI_API_KEY`를 본인 API 키로 수정합니다.

3. **서버 실행**  
   ```bash
   npm start
   ```
   개발 시 크래시 시 자동 재시작 + 파일 변경 시 재시작:
   ```bash
   npm run dev
   ```

4. **브라우저에서 접속**  
   - 메인: http://localhost:3456/index.html  
   - 일정 만들기: http://localhost:3456/create-plan.html  

   일정 만들기 페이지에서 여행지·기간·스타일 등을 입력한 뒤 **「AI로 일정 생성하기」**를 누르면 로딩 후 일별 여행 일정이 표시됩니다.

## 프로젝트 구조

- `index.html` - 메인 랜딩
- `create-plan.html` - 일정 생성 폼 및 결과 표시
- `server.js` - Express 서버, `/api/generate-itinerary`에서 OpenAI 호출
- `.env` - `OPENAI_API_KEY` (git에 포함하지 말 것)

## "429 quota exceeded" / 한도 초과일 때 (실제 AI 일정이 나오게 하려면)

- **원인:** OpenAI 무료 크레딧을 다 썼거나, 결제 수단이 없어서 사용 한도에 걸린 상태입니다.
- **해결:** [OpenAI Billing](https://platform.openai.com/account/billing) 에서 **결제 수단 추가** 후 **크레딧 구매** 또는 **자동 결제**를 설정하세요.
  - **Billing → Payment methods** 에서 카드 등록
  - **Usage limits** 또는 **Add to balance** 에서 사용량 한도/선불 충전 설정
- 한도 초과 시에도, 이 프로젝트에서는 **예시 일정**이 화면에 표시되도록 해 두었습니다. 결제 설정을 마치면 같은 버튼으로 **실제 AI 일정**이 생성됩니다.

## 참고

- API 키는 반드시 서버 쪽 `.env`에만 두고, 프론트엔드 코드에는 넣지 마세요.
- `index.html`만 파일로 열면 AI 일정 생성은 동작하지 않습니다. `npm start` 후 `http://localhost:3456/create-plan.html`로 접속해야 합니다.
