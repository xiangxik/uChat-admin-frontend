import type { RoleRequest, TenantRequest, UserRequest } from './api'

type UserFormInput = {
  username: string
  displayName: string
  email: string
  phone?: string
  status: UserRequest['status']
  tenantId?: string
  superAdmin: boolean
  roleCodes: string
  password?: string
}

type RoleFormInput = {
  code: string
  name: string
  scope: RoleRequest['scope']
  tenantId?: string
  builtIn: boolean
  description?: string
  permissionCodes: string
}

type TenantFormInput = {
  code: string
  name: string
  status: TenantRequest['status']
  plan: string
  region: string
  contactName?: string
  contactEmail?: string
  seatLimit: number
  seatUsed: number
  description?: string
}

function splitCsvValues(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function toUserRequest(input: UserFormInput): UserRequest {
  return {
    username: input.username.trim(),
    displayName: input.displayName.trim(),
    email: input.email.trim(),
    phone: input.phone?.trim() || null,
    status: input.status,
    tenantId: input.tenantId?.trim() || null,
    superAdmin: input.superAdmin,
    roleCodes: splitCsvValues(input.roleCodes),
    password: input.password?.trim() || null,
  }
}

export function toRoleRequest(input: RoleFormInput): RoleRequest {
  return {
    code: input.code.trim(),
    name: input.name.trim(),
    scope: input.scope,
    tenantId: input.tenantId?.trim() || null,
    builtIn: input.builtIn,
    description: input.description?.trim() || null,
    permissionCodes: splitCsvValues(input.permissionCodes),
  }
}

export function toTenantRequest(input: TenantFormInput): TenantRequest {
  return {
    code: input.code.trim(),
    name: input.name.trim(),
    status: input.status,
    plan: input.plan.trim(),
    region: input.region.trim(),
    contactName: input.contactName?.trim() || null,
    contactEmail: input.contactEmail?.trim() || null,
    seatLimit: input.seatLimit,
    seatUsed: input.seatUsed,
    description: input.description?.trim() || null,
  }
}