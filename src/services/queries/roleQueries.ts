import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createRole, getRoleDetail, listRoles, updateRole } from '../api'
import type { RoleRequest } from '../api'
import { adminQueryKeys, roleMutationInvalidateKeys } from '../queryKeys'
import { invalidateQueries } from './queryUtils'

export function useRolesQuery() {
  return useQuery({
    queryKey: adminQueryKeys.roles,
    queryFn: async () => (await listRoles({ size: 100 })).items,
  })
}

export function useRoleDetailQuery(id?: string) {
  return useQuery({
    queryKey: adminQueryKeys.roleDetail(id),
    queryFn: () => getRoleDetail(id ?? ''),
    enabled: Boolean(id),
  })
}

export function useCreateRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: RoleRequest) => createRole(payload),
    onSuccess: async () => {
      await invalidateQueries(queryClient, roleMutationInvalidateKeys)
    },
  })
}

export function useUpdateRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RoleRequest }) => updateRole(id, payload),
    onSuccess: async () => {
      await invalidateQueries(queryClient, roleMutationInvalidateKeys)
    },
  })
}