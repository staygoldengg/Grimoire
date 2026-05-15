# Registry Consumption Notes

## Backend

1. Load the registry seed from data/registry/commands.seed.json.
2. Expand family templates into concrete command definitions.
3. Resolve profile command IDs against the expanded registry.
4. Validate before execution.
5. Capture rollback metadata for reversible actions.

## Frontend

1. Request get_bootstrap_data on startup.
2. Render grouped commands by category.
3. Use risk badges and admin markers for affordance.
4. Apply profiles by ID only.
5. Surface logs and rollback state visibly.

## Logging

- Each execution writes a structured entry with level, scope, message, timestamp, and session correlation.
- Rollback actions log separately from optimize/apply flows.
