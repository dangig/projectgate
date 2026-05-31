# projectgate

React admin app scaffolded with [Vite](https://vite.dev/), [Material UI CRUD Dashboard](https://mui.com/material-ui/getting-started/templates/crud-dashboard/) template, [TanStack Query](https://tanstack.com/query), and [React Router](https://reactrouter.com/).

## Stack

- **Vite** + **React** + **TypeScript**
- **MUI** (`@mui/material`, `@mui/x-data-grid`, `@mui/x-date-pickers`)
- **MUI CRUD Dashboard** template (employee CRUD demo with `localStorage`)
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
| `/` | Redirects to `/employees` |
| `/employees` | Employee list (Data Grid) |
| `/employees/new` | Create employee |
| `/employees/:id` | Employee detail |
| `/employees/:id/edit` | Edit employee |

## Project layout

```
src/
├── crud-dashboard/     # MUI CRUD Dashboard template
├── shared-theme/       # MUI shared theme (from template)
├── lib/queryClient.ts  # React Query client
├── App.tsx
└── main.tsx
```
