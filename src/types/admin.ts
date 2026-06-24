export type PlatformRole = 'SUPER_ADMIN' | 'TENANT_ADMIN'

export type UserStatus = 'ACTIVE' | 'DISABLED' | 'LOCKED'

export type TenantStatus = 'ACTIVE' | 'TRIAL' | 'SUSPENDED'

export type PermissionType = 'MENU' | 'BUTTON'

export interface PageResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
}

export interface MenuNode {
  code: string
  name: string
  routePath: string | null
  sortOrder: number
  actions: string[]
  children: MenuNode[]
}

export interface NavigationResponse {
  menus: MenuNode[]
  permissions: string[]
}

export interface CurrentUserDto {
  userId: string
  username: string
  displayName: string
  email: string
  roleCode: string
  tenantId: string | null
  tenantCode: string | null
  tenantName: string | null
  superAdmin: boolean
  permissions: string[]
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresInSeconds: number
  user: CurrentUserDto
  navigation: NavigationResponse
  permissions: string[]
}

export interface DemoAccount {
  username: string
  password: string
  displayName: string
  role: PlatformRole
  tenantId?: string
  tenantName?: string
}

export interface DashboardMetric {
  key: string
  label: string
  value: number
  suffix?: string
  helper: string
}

export interface DashboardAlert {
  id: string
  title: string
  description: string
  level: 'success' | 'processing' | 'warning' | 'error'
}

export interface TenantUsage {
  id: string
  name: string
  usage: number
  admins: number
}

export interface DashboardSnapshot {
  metrics: DashboardMetric[]
  alerts: DashboardAlert[]
  tenantUsage: TenantUsage[]
}

export interface UserRecord {
  id: string
  username: string
  displayName: string
  email: string
  phone: string | null
  status: UserStatus
  tenantId: string | null
  superAdmin: boolean
  roleCodes: string[]
  permissionCodes: string[]
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

export interface RoleRecord {
  id: string
  code: string
  name: string
  scope: 'PLATFORM' | 'TENANT'
  tenantId: string | null
  builtIn: boolean
  description: string | null
  permissionCodes: string[]
  memberCount: number
}

export interface TenantRecord {
  id: string
  code: string
  name: string
  status: TenantStatus
  plan: string
  region: string
  contactName: string | null
  contactEmail: string | null
  seatLimit: number
  seatUsed: number
  description: string | null
  userCount: number
  roleCount: number
  utilizationRate: number
}

export interface TenantDetail extends TenantRecord {}

export interface AuditLogRecord {
  id: string
  occurredAt: string
  actorName: string | null
  action: string
  resourceType: string
  resourceId: string | null
  permissionCode: string | null
  path: string
  httpMethod: string
  ipAddress: string | null
  success: boolean
  detail: string | null
}

export interface SystemSettingRecord {
  settingKey: string
  settingValue: string
  category: string
  description: string
  editable: boolean
  updatedAt: string
}