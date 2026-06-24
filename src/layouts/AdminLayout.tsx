import {
  ApartmentOutlined,
  FileSearchOutlined,
  SettingOutlined,
  BellOutlined,
  DashboardOutlined,
  LogoutOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { ProLayout } from '@ant-design/pro-components'
import { Avatar, Badge, Button, Space, Tag, Typography } from 'antd'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useSessionStore } from '../store/sessionStore'
import type { MenuNode, PlatformRole } from '../types/admin'

interface MenuItem {
  path: string
  name: string
  icon: React.ReactNode
  children?: MenuItem[]
}

const menuIconByPath: Record<string, React.ReactNode> = {
  '/dashboard': <DashboardOutlined />,
  '/users': <TeamOutlined />,
  '/roles': <SafetyCertificateOutlined />,
  '/tenants': <ApartmentOutlined />,
  '/audit-logs': <FileSearchOutlined />,
  '/settings': <SettingOutlined />,
}

const roleText: Record<PlatformRole, string> = {
  SUPER_ADMIN: '超级管理员',
  TENANT_ADMIN: '租户管理员',
}

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const displayName = useSessionStore((state) => state.displayName)
  const role = useSessionStore((state) => state.role)
  const tenantName = useSessionStore((state) => state.tenantName)
  const logout = useSessionStore((state) => state.logout)

  const navigation = useSessionStore((state) => state.navigation)

  const availableMenu = (navigation?.menus ?? []).map(toMenuItem)

  return (
    <ProLayout
      title="uChat Admin"
      logo={<div className="brand-mark">U</div>}
      layout="mix"
      fixSiderbar
      fixedHeader
      location={{ pathname: location.pathname }}
      route={{ routes: availableMenu }}
      token={{
        header: {
          colorBgHeader: 'rgba(255, 255, 255, 0.78)',
        },
      }}
      menuItemRender={(item, dom) => (
        <span
          onClick={() => navigate(item.path ?? '/dashboard')}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              navigate(item.path ?? '/dashboard')
            }
          }}
          role="button"
          tabIndex={0}
        >
          {dom}
        </span>
      )}
      headerTitleRender={(logo, title) => (
        <Space onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
          {logo}
          <span>{title}</span>
        </Space>
      )}
      avatarProps={{
        size: 'small',
        title: displayName,
        render: (_, avatarDom) => (
          <Space size={8}>
            {avatarDom ?? <Avatar size="small">U</Avatar>}
            {role ? <Tag color="geekblue">{roleText[role]}</Tag> : null}
          </Space>
        ),
      }}
      actionsRender={() => [
        <Badge key="alerts" count={3} size="small">
          <Button type="text" shape="circle" icon={<BellOutlined />} />
        </Badge>,
        tenantName ? (
          <Tag key="tenant" color="cyan">
            {tenantName}
          </Tag>
        ) : null,
        <Button
          key="logout"
          type="text"
          icon={<LogoutOutlined />}
          onClick={() => {
            logout()
            navigate('/login', { replace: true })
          }}
        >
          退出
        </Button>,
      ]}
      menuFooterRender={() => (
        <div style={{ padding: 12 }}>
          <Typography.Text type="secondary">
            Multi-tenant Operations Console
          </Typography.Text>
        </div>
      )}
      contentStyle={{ padding: 24 }}
    >
      <Outlet />
    </ProLayout>
  )
}

function toMenuItem(menu: MenuNode): MenuItem {
  return {
    path: menu.routePath ?? '/',
    name: menu.name,
    icon: menuIconByPath[menu.routePath ?? ''] ?? <DashboardOutlined />,
    children: menu.children?.map(toMenuItem),
  }
}