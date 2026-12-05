export const openSource = [
  {
    name: "claude-progress",
    url: "https://github.com/GonzaloMB/claude-progress",
    summary: "Claude Code mod: a progress bar above the prompt while Claude works, exact with a task list and estimated without one. Never calls the model.",
    install: "/plugin install progress --marketplace GonzaloMB/claude-progress",
  },
  {
    name: "claude-thumbnails",
    url: "https://github.com/GonzaloMB/claude-thumbnails",
    summary: "Claude Code mod: preview cards of attached images, before and after sending, that shrink to fit long prompts. macOS. Never calls the model.",
    install: "/plugin install thumbnails --marketplace GonzaloMB/claude-thumbnails",
  },
  {
    name: "claude-paste",
    url: "https://github.com/GonzaloMB/claude-paste",
    summary: "Claude Code mod: edit a [Pasted text] block in a side panel before sending it. macOS. Never calls the model.",
    install: "/plugin install paste --marketplace GonzaloMB/claude-paste",
  },
  {
    name: "claude-multi",
    url: "https://github.com/GonzaloMB/claude-multi",
    summary: "Run several Claude Code accounts as one: at a usage limit the same conversation continues on the next account. macOS and zsh.",
    install: "curl -fsSL https://raw.githubusercontent.com/GonzaloMB/claude-multi/main/install.sh | zsh",
  },
  {
    name: "gonnawork",
    url: "https://github.com/GonzaloMB/gonnawork",
    summary: "macOS workspace for coding with agents: one installer for terminal tools, dotfiles and a Herdr setup, plus the recommended Claude Code mods.",
    install: "git clone https://github.com/GonzaloMB/gonnawork.git ~/gonnawork && cd ~/gonnawork && ./install.sh",
  },
];
