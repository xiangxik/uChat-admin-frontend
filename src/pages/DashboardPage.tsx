import { PageContainer } from '@ant-design/pro-components'
import { Card, Col, List, Progress, Row, Space, Statistic, Tag, Typography } from 'antd'
import { useDashboardQuery } from '../services/adminQueries'
import { useSessionStore } from '../store/sessionStore'
import type { DashboardAlert } from '../types/admin'

const statusColor: Record<DashboardAlert['level'], string> = {
  success: 'success',
  processing: 'processing',
  warning: 'warning',
  error: 'error',
} as const

export default function DashboardPage() {
  const { data, isLoading } = useDashboardQuery()
  const superAdmin = useSessionStore((state) => state.superAdmin)
  const tenantName = useSessionStore((state) => state.tenantName)

  return (
    <PageContainer
      title="Dashboard"
      subTitle="多租户平台运营概览"
      extra={[
        <Tag key="scope" color={superAdmin ? 'gold' : 'cyan'}>
          {superAdmin
            ? '当前视角：平台超级管理员'
            : `当前视角：${tenantName ?? '租户管理员'}`}
        </Tag>,
      ]}
    >
      <Row gutter={[16, 16]}>
        {data?.metrics.map((metric) => (
          <Col xs={24} sm={12} xl={6} key={metric.key}>
            <Card loading={isLoading}>
              <Statistic title={metric.label} value={metric.value} />
              <Typography.Text className="metric-note">{metric.helper}</Typography.Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 8 }}>
        <Col xs={24} xl={15}>
          <Card
            title={superAdmin ? '平台重点提醒' : '租户运营提醒'}
            loading={isLoading}
          >
            <List
              dataSource={data?.alerts ?? []}
              renderItem={(item) => (
                <List.Item key={item.id}>
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{item.title}</span>
                        <Tag color={statusColor[item.level as DashboardAlert['level']]}>{item.level}</Tag>
                      </Space>
                    }
                    description={item.description}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} xl={9}>
          <Card title="租户席位利用率" loading={isLoading}>
            <Space direction="vertical" size={20} style={{ display: 'flex' }}>
              {(data?.tenantUsage ?? []).map((item) => (
                <div key={item.id}>
                  <Space style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography.Text strong>{item.name}</Typography.Text>
                    <Typography.Text type="secondary">
                      管理员 {item.admins} 人
                    </Typography.Text>
                  </Space>
                  <Progress percent={item.usage} strokeColor="#0f766e" showInfo={false} />
                </div>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>
    </PageContainer>
  )
}