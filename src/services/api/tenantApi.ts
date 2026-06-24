import type { PageResponse, TenantDetail, TenantRecord } from '../../types/admin'
import { requestJson } from '../httpClient'

type ListQuery = {
  keyword?: string
  page?: number
  size?: number
}

export interface TenantRequest {
  code: string
  name: string
  status: 'ACTIVE' | 'TRIAL' | 'SUSPENDED'
  plan: string
  region: string
  contactName?: string | null
  contactEmail?: string | null
  seatLimit: number
  seatUsed: number
  description?: string | null
}

export async function listTenants(params: ListQuery = {}) {
  const query = new URLSearchParams()
  if (params.keyword) query.set('keyword', params.keyword)
  query.set('page', String(params.page ?? 1))
  query.set('size', String(params.size ?? 20))
  return requestJson<PageResponse<TenantRecord>>(`/tenants?${query.toString()}`)
}

export async function getTenantDetail(id: string) {
  return requestJson<TenantDetail>(`/tenants/${id}`)
}

export async function createTenant(payload: TenantRequest) {
  return requestJson<TenantDetail>('/tenants', {
    method: 'POST',
    body: payload,
  })
}

export async function updateTenant(id: string, payload: TenantRequest) {
  return requestJson<TenantDetail>(`/tenants/${id}`, {
    method: 'PUT',
    body: payload,
  })
}