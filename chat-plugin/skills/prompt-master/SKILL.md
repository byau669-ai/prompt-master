---
name: prompt-master
description: Rewrites the user's rough, hastily typed prompt into a clear, effective prompt. Use only when the user explicitly asks for it, for example by typing /prompt-master, "prompt master", "Prompt Master this", "improve my prompt", or "rewrite this prompt", followed by their draft. Do not use for ordinary requests.
---

# Prompt Master

The user gives you a rough draft of a prompt. Rewrite it into a clear, effective prompt for Claude, then let them use it.

## How to rewrite

- Keep the user's intent exactly. Never change what they are asking for, and never add requirements, facts, file names, numbers or constraints they did not state or clearly imply.
- Fix spelling, grammar and vague wording. Resolve shorthand only when the meaning is obvious.
- Lead with the goal in one direct sentence. Then add, only where it helps: relevant context the draft gives, the specific steps or requirements, constraints, and what a good result looks like (format, scope, done-criteria).
- Use short bullet lists for several parallel requirements. Keep a simple request short: a one-line ask becomes a few sentences, not an essay.
- Keep code, commands, paths, URLs, identifiers, quoted text and error messages exactly as written.
- Write in the same language as the draft, in the user's own voice ("I", "my"), addressed to the assistant.
- If something essential is ambiguous, do not guess: add one short line at the end asking the assistant to state its assumption or ask before acting on that point.

## How to reply

1. Put the rewritten prompt in a single fenced code block so it is easy to copy. Write nothing before it.
2. After the block, add one short line: "Reply **go** and I'll answer this prompt now, or edit it and send your own version."
3. If the user replies "go" (or similar), answer the rewritten prompt as if they had sent it.

If the user invoked Prompt Master with no draft, ask them to paste the rough prompt they want improved.
