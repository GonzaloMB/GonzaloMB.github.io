---
title: "claude-multi | Pro와 Max 사이의 요금제"
summary: "리팩터링 도중 Pro 한도가 끝나고, Max는 다섯 배 가격입니다. Pro 계정 두 개 이상을 하나의 Claude Code 세션처럼 쓰는 방법: 폴더로 나눈 계정, 런처 루프, 컨텍스트를 유지하는 전환."
---

저녁 7시. 리팩터링에 푹 빠져 있고, 테스트는 드디어 초록불, Claude는 절정인데 갑자기: *You've hit your 5-hour limit · resets 11pm.*

네 시간. 산책을 갈 수도 있고, 밖에 나가 잔디를 만질 수도 있습니다. 아니면 엔지니어링으로 빠져나갈 수도 있죠. 제가 뭘 골랐는지는 아실 겁니다: [claude-multi](https://github.com/GonzaloMB/claude-multi).

## 요금표의 빈칸

이 글을 쓰는 시점에 Pro는 월 20달러, 그다음 요금제인 Max는 다섯 배 사용량에 100달러입니다. 그 사이엔 아무것도 없습니다. Pro 계정을 하나 더 두면 딱 그 자리가 생깁니다.

| 요금제 | 월 요금 | 사용량 (Pro = 1×) |
| --- | --- | --- |
| Pro | $20 | 1× |
| Pro × 2 | $40 | 2× |
| Max | $100 | 5× |

저에게는 2배가 적당합니다. 하루 여덟 시간 정도 코딩 에이전트와 일해도 벽에 부딪히지 않습니다. 계정 두 개의 문제는 돈이 아니었습니다. 저글링이었죠. 로그아웃, 다시 로그인, 대화 잃어버리기, 작업 다시 설명하기, 어느 계정에 여유가 있는지 찍기. 사람이 손으로, 그것도 서툴게 하는 로드 밸런싱입니다.

## 계정은 폴더다

Claude Code는 모든 것을 설정 폴더에 저장하고, `CLAUDE_CONFIG_DIR`로 다른 폴더를 가리킬 수 있습니다. 그래서 계정 A는 `~/.claude`, 계정 B는 `~/.claude-b`입니다. 동기화 단계에서 공유할 수 있는 모든 것, 즉 세션, 히스토리, 메모리, `CLAUDE.md`, 설정, 스킬, 플러그인을 A의 폴더로 심볼릭 링크합니다. 로그인과 캐시는 절대 공유하지 않습니다. 같은 두뇌, 다른 지갑.

```bash
account add b   # ~/.claude-b 생성, 로그인 빼고 전부 공유
claude-b        # 두 번째 계정으로 한 번 로그인
account add c   # c, d…도 같은 방식
```

세션을 공유하기 때문에 `claude --resume <id>`는 어느 계정에서든 같은 대화를 찾습니다. 이 한 가지가 나머지를 모두 가능하게 합니다.

## 컨텍스트를 지키는 페일오버

런처는 `claude`를 루프로 감쌉니다. 계정이 한도에 닿으면 업그레이드 메뉴 대신 질문이 나옵니다. `1`을 누르면 Claude가 종료되고, 런처가 여유 있는 다음 계정에서 **같은 세션 ID**를 다시 엽니다. Claude는 멈춘 곳에서 이어 갑니다.

```blueprint title="한도에 닿았을 때"
group 2,0 1x2 "계정"
node me     0,0 "나" "claude" actor
node launch 1,0 "런처" "zsh 루프" service
node a      2,0 "계정 A" "~/.claude" agent
node usage  0,1 "사용량" "60초 캐시" service
node pick   1,1 "다음 계정" "여유 있는 계정" service
node b      2,1 "계정 B" "~/.claude-b" agent
node api    0,2 "Anthropic" "/usage 수치" ext
node shared 1,2 "공유 상태" "세션 · 메모리" db
edge me -> launch
edge launch -> a "실행"
edge launch -> pick "한도 도달"
edge usage -> pick "5시간 · 주간"
edge pick -> b "resume"
edge api -> usage
edge shared -> pick "세션 ID"
```

## 지루한 부분의 엔지니어링

- **API에 예의 바르게.** 사용량은 `/usage`가 읽는 것과 같은 엔드포인트에서 가져오고 1분 동안 캐시합니다. 세션 다섯 개를 열어 둬도 계정당 1분에 요청 한 번 정도입니다.
- **우아한 성능 저하.** 그 엔드포인트는 공개 API가 아닙니다. 바뀌면 수치는 비지만 계정 전환은 계속 동작합니다. 있으면 좋은 기능은 실패해도 되고, 꼭 필요한 기능은 안 됩니다.
- **비밀 정보는 지루하게.** 각 계정의 OAuth 토큰은 macOS 키체인에서 읽어 stdin으로 `curl`에 넘기므로 프로세스 목록에도, 디스크에도 남지 않습니다. 가는 곳은 `api.anthropic.com` 한 곳뿐입니다.
- **컨텍스트 주의.** 20만 토큰을 넘으면 다음 계정으로 넘어가는 길에 대화를 압축합니다.

## 균형 찾기

제 규칙은 이렇습니다. 기본 계정을 먼저 써서 두 번째 계정은 저녁 막판 스퍼트를 위해 아껴 둡니다. 작업 중이면 전환하고, 어차피 멈추려던 참이면 *기다리기*를 골라 한도가 풀리면 세션이 알아서 이어지게 합니다. 동작은 `CC_AT_LIMIT`로 정합니다: `ask`, `switch`, `stop`.

두 계정을 자주 바닥낸다면 Max가 맞는 요금제라고 데이터가 말해 주는 겁니다. 좋습니다. claude-multi는 숫자를 보여 주는 것으로 제 몫을 다했습니다.

제가 정한 게 아닌 규칙도 하나 있습니다. 모든 계정은 본인이 직접 결제하고 본인이 쓰는 구독이어야 합니다. 계정을 공유하지 말고, Anthropic의 [Consumer Terms](https://www.anthropic.com/legal/consumer-terms)와 [Usage Policy](https://www.anthropic.com/legal/aup)를 읽어 보세요. claude-multi는 Anthropic과 관계없는 독립 프로젝트입니다.

과한 엔지니어링일까요? zsh 루프 하나, 심볼릭 링크 몇 개, 캐시 하나입니다. 매일 부딪히는 벽이라면 딱 적당한 양이라고 생각합니다.
