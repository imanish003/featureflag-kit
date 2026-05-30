---
paths: ["webapp/**", "backend/**"]
---
# Scope discipline (anti-over-engineering)

- Change only what the task asks. When genuinely unsure about scope or intent, ask first.
- Simplest solution that works; add an abstraction only when a second concrete use exists.
- Don't add dependencies, config, or layers without a present need (YAGNI).
- Don't rewrite whole files for a small change, or reformat code you aren't touching.
- No speculative error handling for impossible states.
- Before finishing: confirm you touched only what was required and no simpler path exists.
