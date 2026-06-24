import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CurrentUserDto, LoginResponse, NavigationResponse, PlatformRole } from '../types/admin'

interface SessionState {
  authenticated: boolean
  accessToken: string | null
  tokenType: string | null
  permissions: string[]
  navigation: NavigationResponse | null
  displayName: string
  role: PlatformRole | null
  superAdmin: boolean
  tenantId: string | null
  tenantName: string | null
  setSession: (response: LoginResponse) => void
  syncSession: (session: {
    accessToken: string
    tokenType: string
    user: CurrentUserDto
    navigation: NavigationResponse
    permissions: string[]
  }) => void
  logout: () => void
  hasPermission: (permission: string) => boolean
}

const initialState = {
  authenticated: false,
  accessToken: null,
  tokenType: null,
  permissions: [] as string[],
  navigation: null,
  displayName: '',
  role: null,
  superAdmin: false,
  tenantId: null,
  tenantName: null,
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setSession: (response) => {
        set({
          authenticated: true,
          accessToken: response.accessToken,
          tokenType: response.tokenType,
          permissions: response.permissions,
          navigation: response.navigation,
          displayName: response.user.displayName,
          role: response.user.roleCode as PlatformRole,
          superAdmin: response.user.superAdmin,
          tenantId: response.user.tenantId,
          tenantName: response.user.tenantName,
        })
      },
      syncSession: (session) => {
        set({
          authenticated: true,
          accessToken: session.accessToken,
          tokenType: session.tokenType,
          permissions: session.permissions,
          navigation: session.navigation,
          displayName: session.user.displayName,
          role: session.user.roleCode as PlatformRole,
          superAdmin: session.user.superAdmin,
          tenantId: session.user.tenantId,
          tenantName: session.user.tenantName,
        })
      },
      logout: () => set(initialState),
      hasPermission: (permission) => get().permissions.includes(permission) || get().superAdmin,
    }),
    {
      name: 'uchat-admin-session',
    },
  ),
)

export function clearPersistedSession() {
  useSessionStore.getState().logout()
  useSessionStore.persist.clearStorage()
}