export const adminQueryKeys = {
  sessionBootstrap: (authenticated: boolean, accessToken: string | null) =>
    ['session', 'bootstrap', authenticated, accessToken] as const,
  dashboard: ['dashboard'] as const,
  users: ['users'] as const,
  userDetail: (id?: string) => ['users', id ?? ''] as const,
  roles: ['roles'] as const,
  roleDetail: (id?: string) => ['roles', id ?? ''] as const,
  tenants: ['tenants'] as const,
  tenantDetail: (id?: string) => ['tenants', id ?? ''] as const,
  auditLogs: ['audit-logs'] as const,
  settings: (category?: string) => ['settings', category ?? 'all'] as const,
}

export const afterLoginInvalidateKeys = [
  adminQueryKeys.dashboard,
  adminQueryKeys.users,
  adminQueryKeys.roles,
  adminQueryKeys.tenants,
  adminQueryKeys.auditLogs,
  ['settings'] as const,
] as const

export const userMutationInvalidateKeys = [
  adminQueryKeys.users,
  adminQueryKeys.dashboard,
  adminQueryKeys.auditLogs,
] as const

export const roleMutationInvalidateKeys = [
  adminQueryKeys.roles,
  adminQueryKeys.dashboard,
  adminQueryKeys.auditLogs,
] as const

export const tenantMutationInvalidateKeys = [
  adminQueryKeys.tenants,
  adminQueryKeys.dashboard,
  adminQueryKeys.auditLogs,
] as const