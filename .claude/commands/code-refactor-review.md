---
name: code-refactor-review
description: Reviews code changes through the lens of function scope, naming, and file organization. Use when you want to evaluate if code fits well into the codebase and doesn't feel like slop.
---

# Code Refactor Review

Review code changes through three critical lenses to ensure they fit well into the codebase.

## The Three Lenses

### 1. Function Scope, Boundaries & Reusability

- **Single responsibility**: Does each function do one thing well?
- **Grab bags**: Is the module mixing unrelated concerns? (feature flags + API calls + data transformation + scheduling = smell)
- **Thin wrappers**: Are there functions that just call another function with minimal added value?
- **Boundaries**: Are the abstractions at the right level? Too high? Too low?

### 2. Naming

- **Functions**: Does the name accurately describe what it does?
- **Files**: Follow existing patterns in the codebase (e.g., if pattern is `{action}-{context}.ts`, don't use `{action}-via-{implementation}.ts`)
- **Implementation details in names**: Avoid exposing how something works (e.g., "ViaAPI", "WithCache") unless it's the key differentiator
- **Re-exports**: Don't re-export things that are already exported elsewhere - creates confusion

### 3. File & Directory Organization

- **Placement**: Are functions in the right location?
- **Existing patterns**: Look at sibling files/directories - what patterns exist? Follow them.
- **Cohesion**: Do the contents of a file/directory belong together?

## How to Use

When reviewing changes, ask:

```
Look at these changes through these lenses:

1. Function scope/boundaries/reusability - any grab bags? thin wrappers? wrong abstraction level?
2. Naming - do names match what things do? follow existing patterns?
3. File/directory organization - right location? follows codebase patterns?

What improvements would make this fit better into the codebase?
```

## Red Flags

- Module that imports from 5+ unrelated areas
- Function name doesn't match what it actually does
- Re-exporting something already exported elsewhere
- Mixing feature flags, API calls, data transformation, and scheduling in one module
- "Utils" file that grows unbounded
- Thin wrapper functions that add no value

## Good Patterns

- Functions that do one thing and are named for that thing
- Files grouped by domain/feature, not by type
- Clear boundaries between modules
- Names that match existing codebase conventions
- Utilities placed where they're used, not in a central utils folder
