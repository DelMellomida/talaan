# SETUP — running the Talaan multi-agent build in Codex

## What's in this kit
```
AGENTS.md                 rules every agent follows (Codex reads this automatically)
docs/SPEC.md              what to build (single source of truth)
docs/PLAN.md              phases, dependencies, merge order
docs/STATUS.md            live progress board (Orchestrator edits only)
docs/handoffs/_TEMPLATE.md   how an agent reports a finished task
docs/questions/_TEMPLATE.md  how an agent asks a question
agents/*.md               one role file per agent (10 files)
```

## 0. Before you start (5 minutes)
1. Create an empty git repo, copy this kit into the root, commit it to `main`.
2. Open `docs/SPEC.md` and fill the two `[NEEDS HUMAN]` items in §7 if you already have them (hand-made asset, voice sentences). You can leave them empty; agents will leave marked placeholders.
3. Check Codex's current docs for what it supports (subagents, parallel tasks, git worktrees). I could not verify its exact multi-agent features, so both modes below avoid depending on any one feature.

## Mode A — one Orchestrator session that spawns the others (if your Codex setup supports subagents)
Start a session in the repo and paste:

> You are the Orchestrator. Read AGENTS.md, docs/SPEC.md, docs/PLAN.md and agents/orchestrator.md. Do not write feature code. First, reply with: (1) your understanding of the plan, (2) any questions for me with your recommendations, (3) what you will start first. After I approve, run Phase 0 with the Architect agent (agents/architect.md). When Phase 0 passes its gate, start every Phase 1 agent in parallel, each on its own branch `agent/<role>`, each told to read AGENTS.md, docs/SPEC.md and its own role file. Merge only in the order in docs/PLAN.md after lint, typecheck and tests pass and a handoff note exists. Update docs/STATUS.md after every merge. Batch my questions once per phase.

## Mode B — manual parallel sessions (works with any tool)
Use one git worktree per agent so branches never collide:
```
git worktree add ../talaan-architect   -b agent/architect
git worktree add ../talaan-core-logic  -b agent/core-logic
git worktree add ../talaan-data-layer  -b agent/data-layer
git worktree add ../talaan-design      -b agent/design-system
git worktree add ../talaan-app-ui      -b agent/app-ui
git worktree add ../talaan-site-seo    -b agent/site-seo
git worktree add ../talaan-content     -b agent/content-docs
git worktree add ../talaan-qa          -b agent/qa
git worktree add ../talaan-security    -b agent/security
```
Open a Codex session in each folder and paste this, swapping the role:

> You are the <ROLE> agent. Read AGENTS.md, docs/SPEC.md, docs/PLAN.md and agents/<role-file>.md. Edit only the paths your role owns. Do only your role's tasks for the current phase: <PHASE>. Commit small and often on your branch. When finished, write a handoff note in docs/handoffs/ using the template and stop. If blocked, write a question file in docs/questions/ and continue with other work.

Order of play:
1. Run **Architect** alone. Merge it into `main`.
2. In every other worktree: `git rebase main`.
3. Run Phase 1 roles in parallel (Core Logic, Data Layer, Design System, Site & SEO, Security, QA).
4. Merge in this order: Core Logic → Data Layer → Design System → Site & SEO → Security → QA. Rebase the rest after each merge.
5. Run Phase 2 (App UI, Content & Docs, QA specs) in parallel. Merge.
6. Phase 3 hardening: ask Security, QA and Design System to produce their audits, then send each finding back to the owning role.
7. Phase 4: fill every `[NEEDS HUMAN]`, tag v1.0.0, deploy to Cloudflare.

You act as the Orchestrator yourself in Mode B (or open one more session with agents/orchestrator.md to help you merge and track STATUS).

## Rules of thumb
- An agent never edits files outside its lane. If it needs something, it writes a question file.
- Contracts in `src/contracts/**` are the only thing agents share. Changing one is a decision, not a side effect.
- If two agents finish and their branches conflict, the conflict is a lane violation. Find which one touched the other's files.
- Don't let an agent mark a task done without the handoff note and green checks.

## Things only you can provide
Hand-made asset, voice sentences, final tagline, production domain, Search Console token, approval of the app-lock approach, and decisions from the design "sameness audit".
