# Vera's Grimoire Architecture

## Layers

1. React UI layer
   - Renders dashboard, modules, profiles, logs, settings, and splash screens.
   - Uses typed Tauri invokes only.

2. Tauri command layer
   - Exposes bootstrap loading, profile application, command batch execution, rollback, and launch helpers.

3. Service layer
   - Registry expansion
   - System inspection
   - Validation
   - Logging
   - Rollback persistence
   - Profile loading

4. PowerShell execution layer
   - Runs only registry-backed command strings.
   - Captures stdout, stderr, exit code, duration, and rollback registration status.

## State Flow

- data/registry/commands.seed.json -> expanded registry -> frontend modules and profile mapping
- data/profiles/*.json -> profile cards and execution mapping
- writable app data -> logs, settings, session snapshots

## Safety Boundaries

- No arbitrary command submission from the UI
- No destructive or anti-cheat behavior
- Rollback-first design for reversible actions
