---
title: "Claude Code 모드 | 2분을 아끼려고 5시간"
summary: "2분짜리 일을 자동화하느라 몇 시간을 쓰는 엔지니어의 버릇, 그리고 스스로 만든 문제를 풀려고 만든 Claude Code 모드: 진행률 바, 이미지 미리보기, 붙여넣기 편집."
---

고백할 게 있습니다. 하루 일과 중에는 2분이면 끝나는 일들이 있습니다. 딱 2분. 상식적인 사람이라면 그냥 하고 넘어갑니다. 저는 폴더를 만들고 `git init`을 친 다음 저녁 내내 사라집니다.

엔지니어라면 무슨 말인지 정확히 아실 겁니다. 직업병이고, 치료법은 없습니다.

## 그 버릇

처음에는 손으로 합니다. 두 번째에는 얼굴을 찌푸립니다. 세 번째에는 이미 아키텍처를 고민하고 있습니다.

숫자도 도와주지 않습니다. 하루 한 번 하는 2분짜리 일, 1년에 근무일 약 220일이라면:

| 자동화에 쓴 시간 | 본전을 찾기까지 |
| --- | --- |
| 1시간 | 근무일 30일 |
| 5시간 | 근무일 150일 |
| 20시간 | 거의 3년 |

xkcd는 오래전에 이미 그렸습니다: [Is It Worth the Time?](https://xkcd.com/1205/) 모두가 그 표를 알고, 모두가 무시합니다.

## 아름다운 부분

그래도 괜찮다고 생각합니다. 이게 바로 엔지니어링의 아름다운 점이니까요. **우리가 스스로 만든 문제의 해법을 고안하는 것**. 아무도 저에게 진행률 바를 달라고 하지 않았습니다. `[Image #2]`에 그림이 없다고 불평하는 사람도 저뿐입니다. 그래서 고쳤을 때 더 기분이 좋습니다.

표에는 없는 것도 얻습니다. 도구가 안에서 어떻게 돌아가는지, 한계가 어디인지, 아무도 안 볼 때 무엇을 하는지 배우게 됩니다.

## 내가 자초한 문제들

저는 하루를 [Claude Code](https://claude.com/claude-code)에서 보내는데, 여기에는 **모드**를 붙일 수 있습니다. 패널, 프롬프트 위의 줄, 명령어처럼 인터페이스와 동작 자체를 바꾸는 플러그인입니다. 저 같은 증상이 있는 사람에게는 초대장이나 다름없습니다.

```blueprint title="당신과 Claude Code 사이의 모드"
node me    0,0 "사용자" "prompt" actor
node cc    0,1 "Claude Code" "events" app
node model 0,2 "모델" "모드는 안 씀" model
node mod   1,1 "모드" "hooks" service
node band  1,0 "띠 영역" "프롬프트 위" app
edge me -> cc
edge cc <-> mod
edge cc -> model
edge mod -> band
```

### "아직 멀었나?" → claude-progress

Claude는 일하고, 스피너는 돌고, 저는 커피 마실 시간이 있는지 궁금해하며 쳐다봅니다. [claude-progress](https://github.com/GonzaloMB/claude-progress)는 프롬프트 위에 진행률 바를 그립니다. Claude가 작업 목록을 관리하면 정확하게, 아니면 최근 요청 20개를 바탕으로 `~`를 붙인 추정치를 보여 줍니다. 모르는 것을 아는 척하지 않습니다.

[![Claude Code 프롬프트 위의 claude-progress 진행률 바](/blog/claude-code-mods/progress.png)](/blog/claude-code-mods/progress.png)

### "2번 이미지가 뭐였지?" → claude-thumbnails

스크린샷 세 장을 붙이면 Claude Code는 `[Image #1] [Image #2] [Image #3]`만 보여 줍니다. 제 기억력은 금붕어 수준입니다. [claude-thumbnails](https://github.com/GonzaloMB/claude-thumbnails)는 보내기 전과 후에 이미지마다 카드를 그리고 `Open N` 버튼을 붙입니다.

[![Claude Code에 첨부한 이미지 세 장의 claude-thumbnails 카드](/blog/claude-code-mods/thumbnails.png)](/blog/claude-code-mods/thumbnails.png)

여기서부터는 재귀입니다. 개선을 부탁하는 프롬프트를, 마침표 하나 없이 끝없이 쓰다 보니 미리보기가 점점 잘리다가 사라졌습니다. 프롬프트가 길어질수록 Claude Code가 위쪽 영역에 줄을 덜 주기 때문입니다. 모드를 만든 것과 제 글쓰기 습관, 두 번이나 자초한 문제였습니다. 이제 카드는 잘리는 대신 작아집니다.

[![이미지 미리보기가 한 줄로 줄어든 긴 Claude Code 프롬프트](/blog/claude-code-mods/long-prompt.png)](/blog/claude-code-mods/long-prompt.png)

### "붙여넣은 글에 오타가 있어" → claude-paste

40줄을 붙이면 프롬프트는 `[Pasted text #1 +40 lines]`로 접어 버리고, 바로 그때 실수가 보입니다. [claude-paste](https://github.com/GonzaloMB/claude-paste)는 `Edit` 버튼을 추가해 그 블록을 옆 패널에서 엽니다. 고치고 Enter, 끝입니다.

[![Claude Code에서 붙여넣은 블록을 편집하는 claude-paste 패널](/blog/claude-code-mods/paste.png)](/blog/claude-code-mods/paste.png)

### "리팩터링 도중에 한도가 끝났어" → claude-multi

이건 [따로 쓴 글](/ko/blog/claude-multi-pro-max/)이 있습니다. [claude-multi](https://github.com/GonzaloMB/claude-multi)는 여러 Claude 계정을 하나의 세션처럼 씁니다. 한 계정이 한도에 닿으면 대화가 다음 계정에서 이어집니다.

### "또 새 Mac" → gonnawork

[gonnawork](https://github.com/GonzaloMB/gonnawork)는 [코드로 관리하는 작업 환경](/ko/blog/gonnawork-macos-workspace/)이고, 이제 설치 스크립트가 이 모드들을 추천합니다.

```bash
git clone https://github.com/GonzaloMB/gonnawork.git ~/gonnawork
cd ~/gonnawork && ./install.sh mods
```

## 스스로 정한 규칙

버릇이 선을 넘지 않도록:

- **모델을 호출하지 않는다.** 토큰 0, 크레딧 0. 이미 일어나는 일을 보고 그릴 뿐입니다.
- **문제 하나에 모드 하나.** 각각 따로 설치합니다.
- **조용히 실패한다.** 업데이트로 뭔가 바뀌면 모드는 보이지 않게 되고, Claude Code는 그대로 돌아갑니다.
- **테스트.** 네, 버튼 하나에도요. 판단하지 마세요.

## 설치

Claude Code 안에서 한 줄씩:

```
/plugin install progress --marketplace GonzaloMB/claude-progress
/plugin install thumbnails --marketplace GonzaloMB/claude-thumbnails
/plugin install paste --marketplace GonzaloMB/claude-paste
```

claude-multi는 자체 설치 스크립트가 있습니다.

```bash
curl -fsSL https://raw.githubusercontent.com/GonzaloMB/claude-multi/main/install.sh | zsh
```

새 세션을 열면 끝입니다. Claude Code 2.1.332에서 사용해 봤습니다. claude-thumbnails, claude-paste, claude-multi는 macOS 전용입니다.

## 짧은 질문들

**Claude Code 모드란?** 패널, 프롬프트 위의 줄, 명령어처럼 Claude Code의 인터페이스나 동작을 바꾸는 플러그인입니다. `/plugin install`로 설치합니다.

**이 모드들은 토큰을 쓰나요?** 아니요. 어느 것도 모델을 호출하거나 프롬프트에 무언가를 더하지 않습니다.

**어떻게 지우나요?** `/plugin uninstall <mod>@<marketplace>`로 지웁니다. 예: `/plugin uninstall paste@claude-paste`.

**공식 모드인가요?** 아니요. Anthropic과 무관한 개인 프로젝트입니다. MIT 라이선스이니 읽고, 바꾸고, 더 좋게 만들어 주세요.

## 그럴 가치가 있었나?

xkcd 표에 따르면 아마 아닙니다. 제 생각에는 완전히 그렇습니다. 그럼 이만, 방금 30초 걸리는 일을 하나 발견해서요.
