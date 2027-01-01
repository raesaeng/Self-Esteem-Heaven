# Self-Esteem-Heaven

아무것도 증명하지 않아도 되는 곳.

칭찬, 기립박수, 시상식, 환영을 체험하는 웹 서비스의 기획 및 AI 하네스 엔지니어링 실습 저장소입니다. 저장소 이름은 식별자이며 제품의 최종 브랜드명은 승인 대기 상태입니다.

## 시작하기
빌드 과정이 없는 정적 HTML/CSS/JavaScript입니다.

```bash
npm start
```

http://localhost:8000 에서 엽니다. 테스트는 처음 한 번만 브라우저를 설치합니다.

```bash
npm ci && npx playwright install chromium
```

```bash
npm test
```

`SHOTS=1 npm test`로 실행하면 `tests/shots/`에 화면이 저장됩니다.

| 파일 | 역할 |
| --- | --- |
| `index.html` | 홈과 네 방의 화면, 스타일 |
| `js/common.js` | 소리, AI 호출, 기념 카드 |
| `js/safety.js` | 위기·사별·위협 표현의 로컬 판단 |
| `js/rules.js` | AI가 없을 때 쓰는 입력별 칭찬·상·외침 |
| `js/prison.js` `ovation.js` `award.js` `triumph.js` | 네 체험 |
| `js/main.js` | 화면 이동, 소리 버튼 |

AI 칭찬은 claude.ai 아티팩트에서만 작동합니다. 그 밖에서는 `js/rules.js`의 문구를 씁니다.

| 문서 | 역할 |
| --- | --- |
| [AGENTS.md](AGENTS.md) | 공통 에이전트 작업 규칙 |
| [CLAUDE.md](CLAUDE.md) | Claude Code 진입 지침 |
| [PRODUCT.md](PRODUCT.md) | 요구사항 및 미확정 결정 |
| [STATE.md](STATE.md) | 구현 및 진행 기록 |
| [EVALS.md](EVALS.md) | 평가 기준과 검증 절차 |

## 작업 흐름
요구사항 확인 → 작은 작업 선택 → 실행 → 검증 → 독립 검토 → 상태 기록. 제품 방향과 실제 출시 승인은 기획자에게 있습니다.

현재 다음 단계는 STATE.md 맨 위를 봅니다.
