import { LockOutlined, UserOutlined } from '@ant-design/icons'
import { App, Button, Card, Col, Form, Input, Row, Typography } from 'antd'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLoginMutation } from '../services/adminQueries'
import { clearPersistedSession, useSessionStore } from '../store/sessionStore'

interface LoginFormValues {
  username: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const authenticated = useSessionStore((state) => state.authenticated)
  const accessToken = useSessionStore((state) => state.accessToken)
  const loginMutation = useLoginMutation()

  useEffect(() => {
    if (authenticated && accessToken) {
      navigate('/dashboard', { replace: true })
    }
  }, [accessToken, authenticated, navigate])

  const handleFinish = async (values: LoginFormValues) => {
    try {
      await loginMutation.mutateAsync(values)
      message.success('登录成功')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      message.error(error instanceof Error ? error.message : '登录失败，请检查账号或后端服务')
    }
  }

  return (
    <Row className="login-screen" align="middle" justify="center">
      <Col xs={24} sm={20} md={14} lg={10} xl={8}>
        <Card className="login-card" styles={{ body: { padding: 28 } }}>
          <Typography.Title level={2} style={{ marginTop: 0 }}>
            登录管理后台
          </Typography.Title>
          <Typography.Paragraph style={{ color: '#64748b' }}>
            使用真实后端账号登录，登录后自动加载 RBAC 菜单与按钮权限。
          </Typography.Paragraph>
          <Form<LoginFormValues> layout="vertical" initialValues={{ username: 'platform.admin' }} onFinish={handleFinish}>
            <Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }]}>
              <Input prefix={<UserOutlined />} size="large" placeholder="请输入用户名" />
            </Form.Item>
            <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
              <Input.Password prefix={<LockOutlined />} size="large" placeholder="请输入密码" />
            </Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={loginMutation.isPending}>
              登录平台
            </Button>
            <Button
              type="default"
              size="large"
              block
              style={{ marginTop: 12 }}
              onClick={() => {
                clearPersistedSession()
                message.success('本地会话已清理，请重新登录')
              }}
            >
              清理本地会话
            </Button>
          </Form>
        </Card>
      </Col>
    </Row>
  )
}