// Opt-in Agent SDK demo: a read-only "flag audit" run programmatically.
// The SDK analog of the repo's .claude/skills/flag-audit/SKILL.md (same Read/Grep/Glob gate).
//
//   cp .env.example .env   # add ANTHROPIC_API_KEY
//   pnpm install && pnpm run audit
//
// Node 24 executes this .ts file directly via native type-stripping (no build step).
import { query } from "@anthropic-ai/claude-agent-sdk";
import { fileURLToPath } from "node:url";

if (!process.env.ANTHROPIC_API_KEY) {
  // Opt-in: needs network + a key. Fail fast with a clear message rather than a stack trace.
  console.error("Set ANTHROPIC_API_KEY (see .env.example) — this example is opt-in.");
  process.exit(1);
}

// Repo root is two levels up from examples/flag-agent/.
const repoRoot = fileURLToPath(new URL("../../", import.meta.url));

const prompt =
  "Audit this repo's feature flags. Read backend/ and shared/types.ts, enumerate every flag " +
  "key the code or tests define/reference, note where each is defined and whether a test " +
  "references it, and flag any that look stale. Output a short markdown table. Change nothing.";

// The SAME agent loop the CLI runs — here under our control.
const response = query({
  prompt,
  options: {
    // Domain 1 / least privilege: read-only investigation. No Edit/Write/Bash, and no
    // "Task" — so this agent cannot spawn subagents.
    allowedTools: ["Read", "Grep", "Glob"],
    cwd: repoRoot,
  },
});

// query() streams structured messages (the programmatic form of `claude --output-format json`).
for await (const message of response) {
  if (message.type === "assistant") {
    for (const block of message.message?.content ?? []) {
      if (block.type === "text") process.stdout.write(block.text);
    }
  } else if (message.type === "result") {
    // Terminal message — the SDK's equivalent of stop_reason "end_turn".
    process.stdout.write(`\n\n— done (${message.subtype}) —\n`);
  }
}
