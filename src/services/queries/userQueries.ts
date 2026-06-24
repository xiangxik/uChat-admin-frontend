import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createUser, getUserDetail, listUsers, updateUser } from '../api'
import type { UserRequest } from '../api'
import { adminQueryKeys, userMutationInvalidateKeys } from '../queryKeys'
import { invalidateQueries } from './queryUtils'

export function useUsersQuery() {
  return useQuery({
    queryKey: adminQueryKeys.users,
    queryFn: async () => (await listUsers({ size: 100 })).items,
  })
}

export function useUserDetailQuery(id?: string) {
  return useQuery({
    queryKey: adminQueryKeys.userDetail(id),
    queryFn: () => getUserDetail(id ?? ''),
    enabled: Boolean(id),
  })
}

export function useCreateUserMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UserRequest) => createUser(payload),
    onSuccess: async () => {
      await invalidateQueries(queryClient, userMutationInvalidateKeys)
    },
  })
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UserRequest }) => updateUser(id, payload),
    onSuccess: async () => {
      await invalidateQueries(queryClient, userMutationInvalidateKeys)
    },
  })
}