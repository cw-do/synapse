# Seed Data Notes

The modules in this directory are transitional development-only sample data.

Current policy:

- seeded content may continue to support existing UI routes while production persistence is being added
- new production flows should read from PostgreSQL rather than extending the seeded surface further
- seeded data should be retired from core routes as each route becomes database-backed

This keeps the app usable during migration without confusing the long-term source of truth.
