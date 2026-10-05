# Trading System XYZ

React + TypeScript (Vite) implementation of the **Trading System XYZ** Claude Design prototype
(`Trading System XYZ.dc.html`): an ERP mockup for PT XYZ covering purchasing, sales, inventory,
accounting, fixed assets and credit notes, with a multi-level approval flow and role switching.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

Demo login: pick any account on the login screen (password `xyz2026`).

## Structure

```
src/
  logic/
    TradingLogic.ts   state, mock data, actions and renderVals() (the view model)
    store.ts          tiny class store with synchronous setState + subscribe
    types.ts          shared domain types
  app/
    App.tsx           binds the store to React (useSyncExternalStore)
    AppView.tsx       app shell: sidebar, header, page switch, overlays
    types.ts          ViewProps / Vals (= ReturnType<renderVals>)
  components/         layout (Sidebar, Header), overlays (modals, print previews, toast), auth
  pages/<module>/     one component per screen
  lib/css.ts          converts view-model CSS strings to React style objects
```

All data is in-memory mock data from the design; there is no backend. Views are pure functions of
`v` (the view model). Behavior changes belong in `TradingLogic`, and markup changes in the page components.
