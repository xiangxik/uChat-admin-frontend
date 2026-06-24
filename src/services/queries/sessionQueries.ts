import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCurrentUser, getNavigation, getPermissions, login } from '../api'
import type { LoginRequest } from '../api'
import type { LoginResponse } from '../../types/admin'
import { useSessionStore } from '../../store/sessionStore'
import { ApiError } from '../httpClient'
import { adminQueryKeys, afterLoginInvalidateKeys } from '../queryKeys'
import { invalidateQueries } from './queryUtils'

export function useBootstrapSessionQuery() {
  const authenticated = useSessionStore((state) => state.authenticated)
  const accessToken = useSessionStore((state) => state.accessToken)

  return useQuery({
    queryKey: adminQueryKeys.sessionBootstrap(authenticated, accessToken),
    queryFn: async () => {
      if (!authenticated || !accessToken) {
        return null
      }

      let user
      let navigation
      let permissions
      try {
        ;[user, navigation, permissions] = await Promise.all([
          getCurrentUser(),
          getNavigation(),
          getPermissions(),
        ])
      } catch (error) {
        if (error instanceof ApiError || error instanceof Error) {
          useSessionStore.getState().logout()
        }
        throw error
      }

      useSessionStore.getState().syncSession({
        accessToken,
        tokenType: 'Bearer',
        user,
        navigation,
        permissions,
      })

      return user
    },
    enabled: authenticated && Boolean(accessToken),
    staleTime: Infinity,
    retry: false,
  })
}

export function useLoginMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: LoginRequest) => login(payload),
    onSuccess: async (response: LoginResponse) => {
      useSessionStore.getState().setSession(response)
      await invalidateQueries(queryClient, afterLoginInvalidateKeys)
    },
  })
}

export function useCan(permissionCode: string) {
  return useSessionStore((state) => state.hasPermission(permissionCode))
}