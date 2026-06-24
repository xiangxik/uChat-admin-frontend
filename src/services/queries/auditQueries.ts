import { useQuery } from '@tanstack/react-query'
import { listAuditLogs } from '../api'
import { adminQueryKeys } from '../queryKeys'

export function useAuditLogsQuery() {
  return useQuery({
    queryKey: adminQueryKeys.auditLogs,
    queryFn: () => listAuditLogs(),
  })
}