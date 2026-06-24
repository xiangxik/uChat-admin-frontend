import { lazy, Suspense } from 'react'
import { Navigate, Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom'
import AdminLayout from './layouts/AdminLayout'
import { useBootstrapSessionQuery } from './services/adminQueries'
import { useSessionStore } from './store/sessionStore'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const AuditLogPage = lazy(() => import('./pages/AuditLogPage'))
const RoleManagementPage = lazy(() => import('./pages/RoleManagementPage'))
const TenantManagementPage = lazy(() => import('./pages/TenantManagementPage'))
const TenantDetailPage = lazy(() => import('./pages/TenantDetailPage'))
const SystemSettingsPage = lazy(() => import('./pages/SystemSettingsPage'))
const UserManagementPage = lazy(() => import('./pages/UserManagementPage'))

function SessionBootstrap() {
  useBootstrapSessionQuery()
  return <Outlet />
}

function ProtectedRoute() {
  const authenticated = useSessionStore((state) => state.authenticated)
  const accessToken = useSessionStore((state) => state.accessToken)

  if (!authenticated || !accessToken) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

function SuperAdminRoute() {
  const superAdmin = useSessionStore((state) => state.superAdmin)

  if (!superAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

function PermissionRoute({ permission }: { permission: string }) {
  const hasPermission = useSessionStore((state) => state.hasPermission(permission))

  if (!hasPermission) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <SessionBootstrap />,
    children: [
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                index: true,
                element: <Navigate to="/dashboard" replace />,
              },
              {
                path: 'dashboard',
                element: <DashboardPage />,
              },
              {
                path: 'users',
                element: <UserManagementPage />,
              },
              {
                path: 'roles',
                element: <RoleManagementPage />,
              },
              {
                element: <SuperAdminRoute />,
                children: [
                  {
                    path: 'tenants',
                    element: <TenantManagementPage />,
                  },
                  {
                    path: 'tenants/:id',
                    element: <TenantDetailPage />,
                  },
                ],
              },
              {
                element: <PermissionRoute permission="audit:view" />,
                children: [
                  {
                    path: 'audit-logs',
                    element: <AuditLogPage />,
                  },
                ],
              },
              {
                element: <PermissionRoute permission="settings:view" />,
                children: [
                  {
                    path: 'settings',
                    element: <SystemSettingsPage />,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
])

export function AppRouter() {
  return (
    <Suspense
      fallback={
        <div style={{ alignItems: 'center', display: 'flex', height: '100vh', justifyContent: 'center' }}>
          Loading...
        </div>
      }
    >
      <RouterProvider router={router} />
    </Suspense>
  )
}