import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createTenant, getTenantDetail, listTenants, updateTenant } from '../api'
import type { TenantRequest } from '../api'
import { adminQueryKeys, tenantMutationInvalidateKeys } from '../queryKeys'
import { invalidateQueries } from './queryUtils'

export function useTenantsQuery() {
  return useQuery({
    queryKey: adminQueryKeys.tenants,
    queryFn: async () => (await listTenants({ size: 100 })).items,
  })
}

export function useTenantDetailQuery(id?: string) {
  return useQuery({
    queryKey: adminQueryKeys.tenantDetail(id),
    queryFn: () => getTenantDetail(id ?? ''),
    enabled: Boolean(id),
  })
}

export function useCreateTenantMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: TenantRequest) => createTenant(payload),
    onSuccess: async () => {
      await invalidateQueries(queryClient, tenantMutationInvalidateKeys)
    },
  })
}

export function useUpdateTenantMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TenantRequest }) => updateTenant(id, payload),
    onSuccess: async () => {
      await invalidateQueries(queryClient, tenantMutationInvalidateKeys)
    },
  })
}