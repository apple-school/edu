# Supabase database setup

The initial schema, seed data, RLS policies and Storage bucket configuration were applied directly to the connected Supabase project through the Supabase migration interface on 2026-12-28.

The applied changes are named:
- `initial_school_cms_schema`
- `seed_school_content_and_storage`
- `tighten_trigger_function_privileges`

This folder is reserved for checked-in, version-controlled migration snapshots. Before making subsequent schema changes, pull the remote schema and reconcile these applied migrations into SQL files so local development and production remain reproducible. Do not blindly replay the setup scripts against a populated database.
