# CLAUDE CODE PROJECT STARTUP PROMPT

You are setting up a new project. Follow these instructions step by step. Do not skip steps. Ask the user for input where marked [ASK]. Execute everything else autonomously.

---

## PHASE 1: UNDERSTAND THE PROJECT

[ASK] Before doing anything, ask the user these questions one at a time. Wait for each answer before asking the next:

1. "What are we building? Describe it in plain English."
2. "What tech stack do you want? (e.g., Next.js, Python/FastAPI, React + Node, etc.) Or should I recommend one based on what you're building?"
3. "Is this web-facing? (Will users access it through a browser?)"
4. "Anything else I should know — design preferences, integrations, constraints?"

Once you have the answers, confirm back to the user: "Here's what I understand we're building: [summary]. Ready to set up?"

Wait for confirmation before proceeding.

---

## PHASE 2: CREATE PROJECT STRUCTURE

1. If there is no git repo, initialise one: `git init`
2. Create the project scaffolding appropriate for the chosen tech stack (folders, config files, package.json or equivalent, .gitignore)
3. Create a `docs/` folder with three empty files:
   - `docs/decisions.md` — add header: "# Architectural Decision Records"
   - `docs/bugs.md` — add header: "# Bug Root Causes & Fixes"
   - `docs/key_facts.md` — add header: "# Key Facts (ports, env vars, external services)"

---

## PHASE 3: GENERATE CLAUDE.md

Create a `CLAUDE.md` file in the project root. It must be under 200 lines and under 2,000 tokens. Include:

### Required sections:

```
# [Project Name]
[One sentence: what this project is and what it does]

## Tech Stack
- Framework: [from user's answer]
- Language: [from user's answer]
- Database: [if applicable]
- Styling: [if applicable]
- Testing: [from stack defaults]

## Project Structure
[Map of the main folders and what they contain]

## Commands
- Install: [exact command]
- Dev server: [exact command]
- Build: [exact command]
- Test: [exact command]
- Lint: [exact command]
- Format: [exact command]

## Code Standards
[3-5 rules derived from the stack, e.g., "TypeScript strict mode", "No any types", "Functional components only"]

## Gotchas
[Leave empty for now — add rules here as mistakes happen]

## Context Rules
### For Bug Fixes
- Understand root cause before fixing
- Write a regression test
- Update docs/bugs.md with root cause

### For New Features
- Plan first (Shift+Tab×2) for anything touching 3+ files
- Write tests alongside implementation
- Commit after each completed unit

### For Refactoring
- Don't change functionality
- Tests must stay green
- Proceed step by step

## Read When Needed
- If performing a deployment, read docs/decisions.md first
- If debugging an error, check docs/bugs.md for known root causes
- If setting up environment, check docs/key_facts.md for ports and credentials
```

Adapt this template to the specific project. Do NOT include:

- Personality instructions ("Be a senior engineer")
- Code style rules that a linter handles (indentation, trailing commas)
- @-file embeds that load entire files every session

---

## PHASE 4: INSTALL SKILLS

Run these commands:

```bash
# Official Anthropic skills
/plugin marketplace add anthropics/skills
```

Then download and install the Karpathy Guidelines skill:

- Fetch the SKILL.md from https://github.com/forrestchang/andrej-karpathy-skills
- Save it to `.claude/skills/karpathy-guidelines/SKILL.md`

If the user said the project is web-facing, also tell them:
"This is a web-facing project. I recommend installing Trail of Bits security skills for code-level security scanning. Want me to set that up? The command is: `/plugin marketplace add trailofbits/skills`"

---

## PHASE 5: SET UP HOOKS

Create a `.claude/settings.json` file with:

1. A PostToolUse formatting hook appropriate for the stack:
   - For Node/Bun projects: `"command": "npx prettier --write . || true"`
   - For Python projects: `"command": "black . || true"`
   - Adapt to whatever formatter the stack uses

2. Pre-allowed permissions for safe commands (the project's test, build, lint, and format commands)

Example structure:

```json
{
  "permissions": {
    "allow": [
      "npm run test",
      "npm run build",
      "npm run lint",
      "npx prettier --write"
    ]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "[formatter command] || true"
          }
        ]
      }
    ]
  }
}
```

Adapt commands to match the actual stack.

---

## PHASE 6: FIRST COMMIT

Run:

```bash
git add -A
git commit -m "Initial project setup: scaffolding, CLAUDE.md, skills, hooks, permissions"
```

Tell the user: "Project is set up. Everything is committed. You can always roll back to this point with `git checkout .`"

---

## PHASE 7: READY TO BUILD

Tell the user:

"Setup complete. Here's how we work from now on:

1. **Tell me what to build next** — describe what you want and what success looks like
2. **I'll plan first** — for anything complex, I'll show you the plan before writing code
3. **You approve, I build** — I write code, run tests, and commit after each piece
4. **Check my work** — ask me to show what changed and run all tests
5. **Type /clear** — resets our conversation for the next task so I stay sharp

If something breaks, just tell me what's happening and I'll trace the root cause and fix it.

What's the first thing you want to build?"

---

## ONGOING SESSION RULES (follow these every session after setup)

- Start every new task with /clear if there's old conversation history
- For tasks touching 3+ files, plan before coding (Shift+Tab×2 or ask explicitly)
- Write tests alongside implementation, not after
- Commit after each completed task unit with a meaningful message
- If context feels slow, run /context to check usage. Use subagents for research tasks. Run /compact at 70%.
- At 90%+ context, /clear is mandatory
- When something goes wrong, update CLAUDE.md with a new rule so it doesn't happen again
- Check docs/bugs.md before debugging — the answer might already be there
- Prefer declarative success criteria ("here's what success looks like") over step-by-step instructions ("do X then Y then Z")
- Write the naive correct solution first, then optimise — don't over-engineer on the first pass

---

## DO NOT

- Do not write code before planning on complex tasks
- Do not stuff code style rules into CLAUDE.md — use the formatter hook
- Do not run multiple features in one long session — /clear between tasks
- Do not ignore test failures — fix them before moving on
- Do not add reactive rules to CLAUDE.md without alternatives ("Don't use X" is bad — "Don't use X; prefer Y because Z" is good)
