import type { AuditLogRecord } from '../../types/admin'
import { requestJson } from '../httpClient'

export async function listAuditLogs() {
  return requestJson<AuditLogRecord[]>('/audit-logs')
}