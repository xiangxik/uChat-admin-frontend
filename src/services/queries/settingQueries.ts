import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listSettings, updateSetting } from '../api'
import type { SystemSettingRequest } from '../api'
import { adminQueryKeys } from '../queryKeys'
import { invalidateQueries } from './queryUtils'

export function useSettingsQuery(category?: string) {
  return useQuery({
    queryKey: adminQueryKeys.settings(category),
    queryFn: () => listSettings(category),
  })
}

export function useUpdateSettingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ key, payload }: { key: string; payload: SystemSettingRequest }) => updateSetting(key, payload),
    onSuccess: async () => {
      await invalidateQueries(queryClient, [['settings'], adminQueryKeys.auditLogs])
    },
  })
}