import type { PageResponse, RoleRecord } from '../../types/admin'
import { requestJson } from '../httpClient'

type ListQuery = {
  keyword?: string
  tenantId?: string
  page?: number
  size?: number
}

export interface RoleRequest {
  code: string
  name: string
  scope: 'PLATFORM' | 'TENANT'
  tenantId?: string | null
  builtIn: boolean
  description?: string | null
  permissionCodes?: string[]
}

export async function listRoles(params: ListQuery = {}) {
  const query = new URLSearchParams()
  if (params.keyword) query.set('keyword', params.keyword)
  if (params.tenantId) query.set('tenantId', params.tenantId)
  query.set('page', String(params.page ?? 1))
  query.set('size', String(params.size ?? 20))
  return requestJson<PageResponse<RoleRecord>>(`/roles?${query.toString()}`)
}

export async function getRoleDetail(id: string) {
  return requestJson<RoleRecord>(`/roles/${id}`)
}

export async function createRole(payload: RoleRequest) {
  return requestJson<RoleRecord>('/roles', {
    method: 'POST',
    body: payload,
  })
}

export async function updateRole(id: string, payload: RoleRequest) {
  return requestJson<RoleRecord>(`/roles/${id}`, {
    method: 'PUT',
    body: payload,
  })
}