import type { CurrentUserDto, LoginResponse, NavigationResponse } from '../../types/admin'
import { requestJson } from '../httpClient'

export interface LoginRequest {
  username: string
  password: string
}

export async function login(payload: LoginRequest) {
  return requestJson<LoginResponse>('/auth/login', {
    method: 'POST',
    auth: false,
    body: payload,
  })
}

export async function getCurrentUser() {
  return requestJson<CurrentUserDto>('/auth/me')
}

export async function getNavigation() {
  return requestJson<NavigationResponse>('/rbac/navigation')
}

export async function getPermissions() {
  const permissions = await requestJson<string[] | { code: string }[]>('/rbac/permissions')
  return permissions.map((item) => (typeof item === 'string' ? item : item.code))
}