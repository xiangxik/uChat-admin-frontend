import { useQuery } from '@tanstack/react-query'
import { getCurrentUser, listAuditLogs, listRoles, listTenants, listUsers } from '../api'
import { adminQueryKeys } from '../queryKeys'

export function useDashboardQuery() {
  return useQuery({
    queryKey: adminQueryKeys.dashboard,
    queryFn: async () => {
      const [users, roles, tenants, auditLogs, me] = await Promise.all([
        listUsers({ size: 100 }),
        listRoles({ size: 100 }),
        listTenants({ size: 100 }),
        listAuditLogs(),
        getCurrentUser(),
      ])

      return {
        metrics: [
          { key: 'tenants', label: '活跃租户', value: tenants.total, helper: '来自后端租户列表统计' },
          { key: 'admins', label: '后台用户', value: users.total, helper: '包含平台与租户后台账号' },
          { key: 'roles', label: '角色模板', value: roles.total, helper: 'RBAC 角色总数' },
          { key: 'logs', label: '审计事件', value: auditLogs.length, helper: '最近拉取的审计日志数量' },
        ],
        alerts: [
          { id: 'me', title: `当前登录：${me.displayName}`, description: `${me.roleCode} · ${me.tenantName ?? '平台视角'}`, level: me.superAdmin ? 'success' : 'processing' },
          { id: 'rbac', title: `当前权限数：${me.permissions.length}`, description: '所有菜单与按钮权限来自后端 RBAC 结果。', level: 'warning' },
          { id: 'audit', title: `最新审计：${auditLogs[0]?.action ?? '暂无'}`, description: auditLogs[0]?.detail ?? '无审计数据', level: 'success' },
        ],
        tenantUsage: tenants.items.slice(0, 3).map((tenant) => ({ id: tenant.id, name: tenant.name, usage: tenant.utilizationRate, admins: tenant.roleCount })),
      }
    },
  })
}