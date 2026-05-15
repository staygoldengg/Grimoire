# Risk Model

## Tiers

- safe
  - Read-only diagnostics or widely reversible session tuning.
  - Eligible for one-click default profiles.

- moderate
  - Session-affecting changes with clear rollback or limited blast radius.
  - Allowed in standard profiles with visible note.

- advanced
  - More invasive tuning with stronger dependency on machine state.
  - Off by default. Requires explicit user acknowledgement in the UI.

- experimental
  - Machine-dependent or weak-evidence tweaks.
  - Off by default. Must be gated and easy to revert.

## Rollback Classes

- power_scheme: capture original scheme and restore it.
- service_state: capture startup type and running state.
- adapter_feature: capture prior adapter feature state.
- process_restart_hint: record what was closed and expose restart advice only.
- config_restore: restore backed-up config content.
- session_restore: reverse a recorded snapshot stack.
- none: diagnostics or non-restorable cleanup.
