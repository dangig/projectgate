# projectgate

React admin app scaffolded with [Vite](https://vite.dev/), [Material UI CRUD Dashboard](https://mui.com/material-ui/getting-started/templates/crud-dashboard/) template, [TanStack Query](https://tanstack.com/query), and [React Router](https://reactrouter.com/).

## Stack

- **Vite** + **React** + **TypeScript**
- **MUI** (`@mui/material`, `@mui/x-data-grid`, `@mui/x-date-pickers`)
- **MUI CRUD Dashboard** template (project CRUD demo with `localStorage`)
- **TanStack React Query** for server-state (list, detail, create, update, delete)
- **React Router** (browser history)

## Scripts

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

## Routes

| Path | Page |
|------|------|
| `/` | Redirects to `/projects` |
| `/projects` | Project list (Data Grid) |
| `/projects/new` | Create project |
| `/projects/:id` | Project detail |
| `/projects/:id/edit` | Edit project |

## Project model

Each project has: **Name**, **Gate** (number), **Start date**, **Department** (`Market` \| `Finance` \| `Development`), **Approved** (boolean), and **Comments** (string).

## Project layout

```
src/
├── crud-dashboard/     # MUI CRUD Dashboard template
├── shared-theme/       # MUI shared theme (from template)
├── lib/queryClient.ts  # React Query client
├── App.tsx
└── main.tsx
```
