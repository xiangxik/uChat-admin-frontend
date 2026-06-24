import type { SystemSettingRecord } from '../../types/admin'
import { requestJson } from '../httpClient'

export interface SystemSettingRequest {
  value: string
}

export async function listSettings(category?: string) {
  const query = category ? `?category=${encodeURIComponent(category)}` : ''
  return requestJson<SystemSettingRecord[]>(`/settings${query}`)
}

export async function updateSetting(key: string, payload: SystemSettingRequest) {
  return requestJson<SystemSettingRecord>(`/settings/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: payload,
  })
}