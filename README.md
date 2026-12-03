# Prompt Master

Rewrites your rough prompt into a clear, well-structured one before you send it.

## Use

- **Button:** type a rough draft, then press **✨ Prompt Master** in the row just above the prompt box. The draft is replaced with the rewritten prompt. Edit it or press Enter to send.
- **Undo rewrite:** appears after a rewrite and puts your original draft back. It clears once you send.
- **Slash command:** `/prompt-master <rough prompt>` rewrites the text you give and puts the result in the prompt box.

The rewrite keeps your intent, fixes wording, adds structure only where it helps, and never invents requirements. It runs on your session's current model and counts toward the session's usage.

## Install

This repository is private, so installing needs read access to it and a git credential for github.com on your machine (an SSH key, or `gh auth login` then `gh auth setup-git`).

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-master --marketplace byau669-ai/prompt-master
```

From a shell:

```
claude plugin install prompt-master --marketplace byau669-ai/prompt-master
```

In the Claude desktop app: click + next to the prompt box, then Plugins, Add marketplace with `byau669-ai/prompt-master`, then Add plugin.
