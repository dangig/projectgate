import CssBaseline from '@mui/material/CssBaseline';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import DashboardLayout from './components/DashboardLayout';
import ProjectList from './components/ProjectList';
import ProjectShow from './components/ProjectShow';
import ProjectCreate from './components/ProjectCreate';
import ProjectEdit from './components/ProjectEdit';
import NotificationsProvider from './hooks/useNotifications/NotificationsProvider';
import DialogsProvider from './hooks/useDialogs/DialogsProvider';
import AppTheme from '../shared-theme/AppTheme';
import {
  dataGridCustomizations,
  datePickersCustomizations,
  sidebarCustomizations,
  formInputCustomizations,
} from './theme/customizations';

const router = createBrowserRouter([
  {
    Component: DashboardLayout,
    children: [
      {
        index: true,
        element: <Navigate to="/projects" replace />,
      },
      {
        path: '/projects',
        Component: ProjectList,
      },
      {
        path: '/projects/new',
        Component: ProjectCreate,
      },
      {
        path: '/projects/:projectId/edit',
        Component: ProjectEdit,
      },
      {
        path: '/projects/:projectId',
        Component: ProjectShow,
      },
      {
        path: '*',
        element: <Navigate to="/projects" replace />,
      },
    ],
  },
]);

const themeComponents = {
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...sidebarCustomizations,
  ...formInputCustomizations,
};

export default function CrudDashboard(props: { disableCustomTheme?: boolean }) {
  return (
    <AppTheme {...props} themeComponents={themeComponents}>
      <CssBaseline enableColorScheme />
      <NotificationsProvider>
        <DialogsProvider>
          <RouterProvider router={router} />
        </DialogsProvider>
      </NotificationsProvider>
    </AppTheme>
  );
}
