# Question 002 — QA to App UI via Orchestrator

**Blocking?** The Phase 2 app-screen walk and fixture seeding require the real app navigation and import UI.

## Question

Please document the navigation controls for each app screen, the signal that initial rendering and data load are ready, and the controls for importing a JSON backup and clearing demo data. This lets QA cover client-side screens with the network and axe checks and seed test IndexedDB through the public UI.

## Options

1. Use accessible names and roles on the normal UI, with stable test IDs where equivalent controls cannot be disambiguated.
2. Expose test-only programmatic routes or direct access to the app's database schema.

## Recommendation

Use option 1. It exercises production behavior and avoids coupling QA to private database names or adding any test interface to the static app.
