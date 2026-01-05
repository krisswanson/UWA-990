# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a TypeScript project for analyzing IRS Form 990 data. It includes:
- Data storage schema for Form 990 filings
- React web UI for visualizing nonprofit financial growth over time

## Common Commands

### UI Development
```bash
npm run ui:dev      # Start development server (http://localhost:5173)
npm run ui:build    # Build for production
npm run ui:preview  # Preview production build
```

### TypeScript Build
```bash
npm run build       # Compile TypeScript files from src/ to dist/
```

## Code Architecture

### Directory Structure

- `data/` - IRS Form 990 XML files (public disclosure documents)
- `db/` - SQLite database and schema
  - `schema.sql` - Database schema definition with XML field mappings
- `ui/` - React visualization app (Vite + React + TypeScript)
  - `src/components/` - React components (OrganizationSelector, GrowthChart, DataTable, etc.)
  - `src/db/` - sql.js database access layer
  - `src/types/` - TypeScript type definitions
  - `public/` - Place `990.db` SQLite database here for the UI to load
- `src/` - Root TypeScript source (data processing)

### Database Schema

Two main tables in SQLite:
- `organizations` - One row per EIN (ein, name, state, formation_year, mission)
- `filings` - One row per EIN per tax year (financial metrics)

See `db/schema.sql` for full schema with XML field mappings.

### UI Tech Stack
- React 19 + Vite
- sql.js (SQLite in browser via WASM)
- Recharts (charting)
- Tailwind CSS

## Data Format

The XML files in `data/` follow the IRS e-file schema. Key financial fields extracted:
- Revenue: total_revenue, contributions_grants, program_service_revenue
- Expenses: total_expenses, program_expenses, management_expenses
- Assets: total_assets_eoy, total_liabilities_eoy, net_assets_eoy

## Usage

1. Populate the SQLite database using the schema in `db/schema.sql`
2. Place the database file at `ui/public/990.db`
3. Run `npm run ui:dev` to start the visualization UI
4. Select organizations to compare their financial growth over time
