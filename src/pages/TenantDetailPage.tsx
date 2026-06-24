import { PageContainer } from '@ant-design/pro-components'
import { Descriptions, Empty } from 'antd'
import { useParams } from 'react-router-dom'
import { useTenantDetailQuery } from '../services/adminQueries'

export default function TenantDetailPage() {
  const { id } = useParams()
  const { data, isLoading } = useTenantDetailQuery(id)

  if (!id) {
    return <Empty description="缺少租户 ID" />
  }

  return (
    <PageContainer title="租户详情" subTitle="查看租户配置、席位和基础信息" loading={isLoading}>
      <Descriptions bordered column={2}>
        <Descriptions.Item label="编码">{data?.code ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="名称">{data?.name ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="状态">{data?.status ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="套餐">{data?.plan ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="地区">{data?.region ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="联系人">{data?.contactName ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="邮箱">{data?.contactEmail ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="座席">{data ? `${data.seatUsed}/${data.seatLimit}` : '-'}</Descriptions.Item>
        <Descriptions.Item label="使用率">{data ? `${Math.round(data.utilizationRate * 100)}%` : '-'}</Descriptions.Item>
        <Descriptions.Item label="用户数">{data?.userCount ?? '-'}</Descriptions.Item>
        <Descriptions.Item label="角色数">{data?.roleCount ?? '-'}</Descriptions.Item>
      </Descriptions>
    </PageContainer>
  )
}