# Prompt Master

Rewrites your rough prompt into a clear, well-structured one before you send it.

This repository holds two plugins:

- **prompt-master**: a Claude Code mod with a one-click button. Works in the Claude Code terminal, the desktop app's Code tab and VS Code.
- **prompt-master-chat**: a skill for Claude Chat, where buttons can't be added. Ask for Prompt Master with your draft and Claude replies with the rewritten prompt.

## Use

- **Button:** type a rough draft, then press **✨ Prompt Master** in the row just above the prompt box. The draft is replaced with the rewritten prompt. Edit it or press Enter to send.
- **Undo rewrite:** appears after a rewrite and puts your original draft back. It clears once you send.
- **Slash command:** `/prompt-master <rough prompt>` rewrites the text you give and puts the result in the prompt box.

The rewrite keeps your intent, fixes wording, adds structure only where it helps, and never invents requirements. It runs on your session's current model and counts toward the session's usage.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-master --marketplace byau669-ai/prompt-master
```

From a shell:

```
claude plugin install prompt-master --marketplace byau669-ai/prompt-master
```

In the Claude desktop app: click + next to the prompt box, then Plugins, Add marketplace with `byau669-ai/prompt-master`, then Add plugin.

## Use in Claude Chat

1. On claude.ai or in the desktop app, open Customize, then Plugins.
2. Choose Add, then Add marketplace, and enter `byau669-ai/prompt-master`.
3. Add the **prompt-master-chat** plugin.
4. In a chat, type `/prompt-master` followed by your rough prompt, or write "Prompt Master this:" and then your draft. Claude replies with the rewritten prompt in a box you can copy. Reply **go** to have Claude answer it straight away.
