# Vera's Grimoire

Vera's Grimoire is a Windows-first Tauri desktop app for Brawlhalla session preparation. It focuses on safe, reversible local optimization rather than cheats, packet tampering, or fake performance claims.

## Phase 1 — Architecture Overview

### Stack decision
- Frontend: React + TypeScript + Vite
- Desktop shell: Tauri 2
- Backend orchestration: Rust command handlers and services
- Execution layer: PowerShell through a fixed command registry
- Persistence: JSON files for registry seed, profiles, settings, logs, and rollback snapshots

### Data flow
1. Frontend invokes `get_bootstrap_data` to load system state, registry, profiles, logs, and settings.
2. Rust services expand the registry seed into a larger supported command catalog.
3. Profiles map to command IDs only; the frontend never sends arbitrary PowerShell.
4. Execution validates commands, records a rollback snapshot, runs PowerShell, writes logs, and returns structured results.
5. Rollback replays stored reversible actions in reverse order.

### Safety model
- Fixed allowlist command registry only
- Validation prechecks per command
- Risk tiers for UI gating and profile ceilings
- Rollback snapshots for reversible categories
- Explicit separation between read-only diagnostics and mutating actions
- No game injection, cheats, anti-cheat bypass, or destructive OS tampering

## Phase 2 — File Structure

```text
veras-grimoire/
   data/
      profiles/
      registry/
   docs/
      architecture/
      commands/
      safety/
   scripts/
      powershell/
   src/
      app/
      components/
         branding/
         cards/
         controls/
         feedback/
         shell/
      features/
         dashboard/
         logs/
         modules/
         profiles/
         settings/
      hooks/
      lib/
   src-tauri/
      src/
         commands/
         models/
         services/
         state/
         utils/
```

## Phase 3 — Backend Implementation

The backend now includes:
- registry expansion from a seed model
- profile loading from JSON
- structured logging
- system inspection
- Brawlhalla and Steam detection
- execution with structured results
- rollback snapshot capture and replay

## Phase 4 — Frontend Implementation

The frontend now includes:
- Omnivera-branded splash screen
- premium desktop shell with sidebar and header
- dashboard, modules, profiles, logs, and settings pages
- reusable cards, buttons, toggles, risk badges, and log viewer
- typed bootstrap state and Tauri API integration

## Phase 5 — Command Registry and Profiles

The registry seed defines base commands plus expandable families. The current seed expands into more than 150 supported commands covering power, process, services, cleanup, network, diagnostics, launch, overlay, rollback, and session workflows.

Default profiles included:
- Vera Default
- Ranked Ritual
- Tournament Mode
- Stream Safe
- Low-End Recovery
- Audio Clarity
- Network Purge

## Phase 6 — Local Run and Build

### Prerequisites
1. Node.js 20+
2. Rust stable
3. Tauri Windows prerequisites

### Development
```powershell
npm install
npm run tauri dev
```

### Production build
```powershell
npm run build
npm run tauri build
```

### Notes
- The execution layer only uses predefined registry entries.
- Some commands require administrator privileges to be effective.
- Packaged builds should bundle the `data` directory as resources.
