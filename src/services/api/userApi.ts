import type { PageResponse, UserRecord } from '../../types/admin'
import { requestJson } from '../httpClient'

type ListQuery = {
  keyword?: string
  tenantId?: string
  page?: number
  size?: number
}

export interface UserRequest {
  username: string
  displayName: string
  email: string
  phone?: string | null
  status: 'ACTIVE' | 'DISABLED' | 'LOCKED'
  tenantId?: string | null
  superAdmin: boolean
  roleCodes?: string[]
  password?: string | null
}

export async function listUsers(params: ListQuery = {}) {
  const query = new URLSearchParams()
  if (params.keyword) query.set('keyword', params.keyword)
  if (params.tenantId) query.set('tenantId', params.tenantId)
  query.set('page', String(params.page ?? 1))
  query.set('size', String(params.size ?? 20))
  return requestJson<PageResponse<UserRecord>>(`/users?${query.toString()}`)
}

export async function getUserDetail(id: string) {
  return requestJson<UserRecord>(`/users/${id}`)
}

export async function createUser(payload: UserRequest) {
  return requestJson<UserRecord>('/users', {
    method: 'POST',
    body: payload,
  })
}

export async function updateUser(id: string, payload: UserRequest) {
  return requestJson<UserRecord>(`/users/${id}`, {
    method: 'PUT',
    body: payload,
  })
}