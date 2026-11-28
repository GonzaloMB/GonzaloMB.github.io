---
title: "gonnawork | 코드로 관리하는 작업 환경"
summary: "macOS 개발 환경을 인프라처럼 다루기: 멱등성 있는 설치 스크립트, 심볼릭 링크로 연결한 dotfiles, Brewfile, 그리고 git과 코딩 에이전트를 늘 보여 주는 패널."
---

새 Mac은 늘 똑같이 시작합니다. 첫날: 설렘. 둘째 날: *그 alias가 뭐였더라?* 셋째 날: 새벽 1시, 이제는 없는 노트북의 백업에서 `.zshrc`를 찾아 헤맵니다.

시스템 설계가 직업인데, 정작 하루 여덟 시간 쓰는 시스템이 기억력과 운으로 버티고 있다는 게 좀 부끄러웠습니다. 그래서 프로덕션 환경처럼 대하기로 했습니다. 저장소에 두고, 명령어 하나로 만듭니다. 그 저장소가 [gonnawork](https://github.com/GonzaloMB/gonnawork)입니다.

## 설정은 평생 내는 세금

어수선한 환경의 비용은 처음 세팅하는 오후 한나절이 아닙니다. 조금씩 새는 시간입니다. 없는 도구, 한 컴퓨터에만 있는 alias, 지난달에 쳤던 그 명령어 찾기.

작은 자동화는 복리로 쌓입니다. 3초를 아껴 주는 alias를 하루 200번 쓰면 하루 10분. 1년 근무일로 치면 약 **40시간**, `lazygit` 대신 `lg`만 쳐도 일주일을 통째로 돌려받는 셈입니다. 인생 최고의 투자는 아니어도 상위권입니다.

## 코드로서의 작업 환경

설치 스크립트는 배포 스크립트에 요구하는 규칙을 그대로 따릅니다.

- **선언적.** 모든 도구는 `Brewfile`에 있습니다. 파일에 없으면 컴퓨터에도 없습니다.
- **멱등성.** 두 번 실행해도 두 번째는 아무것도 바꾸지 않습니다.
- **되돌릴 수 있음.** 아무것도 몰래 덮어쓰지 않습니다. 교체한 파일은 `<file>.backup-<date>`로 남깁니다.
- **업데이트 가능.** dotfiles는 저장소를 가리키는 심볼릭 링크라서 `git pull`이 곧 업데이트입니다.
- **git에 비밀 정보 없음.** 토큰과 회사 경로는 `~/.zshrc.local`에 둡니다. 로드는 되지만 커밋되지 않습니다.

멱등성은 작은 함수 하나로 해결됩니다. 링크하기 전에 이미 올바른 링크인지 확인하고, 아닐 때만 기존 파일을 옆으로 옮깁니다.

```bash
# Symlinks a repo file into place, so `git pull` updates it.
link() {
  local src="$REPO/$1" dest=$2
  mkdir -p "$(dirname "$dest")"
  [[ -L $dest && "$(readlink "$dest")" == "$src" ]] && return
  backup "$dest"
  ln -s "$src" "$dest"
  say "linked $dest"
}
```

```blueprint title="link() · 두 번 실행해도 안전"
group 1,0 1x3 "link()"
node src  0,0 "저장소 파일" "zsh/.zshrc" doc
node chk  1,0 "이미 링크됨?" "readlink == src" service
node skip 2,0 "건너뜀" "변경 없음" app
node old  0,1 "기존 파일" "삭제 없이 보관" db
node bak  1,1 "backup()" "mv .backup-<date>" service
node ln   1,2 "ln -s" "repo → ~/" service
node dest 2,2 "~/.zshrc" "git pull을 따라감" app
edge src -> chk
edge chk -> skip "예"
edge chk -> bak "아니오"
edge bak -> old "옆으로 이동"
edge bak -> ln
edge ln -> dest
```

내 설치 스크립트를 실행하기 무섭다면 결국 실행하지 않게 됩니다. 몇 번이든 안전하게 다시 실행할 수 있어야 쓸모가 있습니다.

## 효율은 방을 나가지 않는 것

속도는 절반입니다. 나머지 절반은 컨텍스트를 바꾸지 않는 것입니다. gonnawork는 [Herdr](https://herdr.dev)에 터미널 옆 패널을 설정합니다. **Files**, **Changes**, **Git**, **Stats**, **Ports**, **Skills**. diff, 브랜치 그래프, 코딩 에이전트가 하는 일이 늘 보이니 파일 하나 보려고 IDE를 열 일이 없습니다.

나머지는 키보드로 합니다. `z api`로 가 본 폴더로 바로 이동하고(zoxide), <kbd>ctrl</kbd>+<kbd>r</kbd>로 히스토리를 퍼지 검색하고(fzf), lazygit으로 `git add -p`와 씨름하지 않고 hunk를 스테이징합니다. Stats 패널은 Claude Code의 로컬 대화 기록을 읽어 에이전트별 컨텍스트 사용량과 API 기준 비용을 보여 줍니다. 내 책상을 위한 관측성입니다.

## 가져다 쓰세요, gonnawork 없이도

- 오늘 `brew bundle dump`를 실행하세요. Brewfile이 생깁니다.
- dotfiles를 저장소에 두고 심볼릭 링크로 연결하세요.
- 설치 스크립트를 두 번 실행해도 안전하게 만드세요.
- 가장 많이 치는 명령어를 찾아 alias를 붙이세요.

제 Mac은 애완동물(pet)에서 가축(cattle)이 됐습니다. 여전히 귀엽긴 합니다. 혹시 한강에 빠지더라도, Homebrew가 전부 내려받는 시간이면 다시 일할 수 있습니다.
