# Mini Seller Console (React + Tailwind)

A lightweight, client-only console to triage **Leads** and convert them into **Opportunities**.

## Tech
- React + Vite
- Tailwind CSS
- No backend (loads from `/public/data/leads.json`), latency simulated with `setTimeout`

## Getting Started
```bash
npm install
npm run dev
```
Then open the printed local server URL.

### Build
```bash
npm run build
npm run preview
```

## Notes
- A 10% chance of load error and 20% chance of save failure are intentionally simulated to demonstrate states & rollback.
