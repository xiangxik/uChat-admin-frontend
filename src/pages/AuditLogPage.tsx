import type { ProColumns } from '@ant-design/pro-components'
import { PageContainer, ProTable } from '@ant-design/pro-components'
import { Tag } from 'antd'
import { useAuditLogsQuery } from '../services/adminQueries'
import type { AuditLogRecord } from '../types/admin'

const columns: ProColumns<AuditLogRecord>[] = [
  { title: '时间', dataIndex: 'occurredAt', valueType: 'dateTime' },
  { title: '操作者', dataIndex: 'actorName' },
  { title: '动作', dataIndex: 'action' },
  { title: '资源', dataIndex: 'resourceType' },
  { title: '权限', dataIndex: 'permissionCode' },
  { title: '路径', dataIndex: 'path' },
  {
    title: '结果',
    dataIndex: 'success',
    render: (_, record) => <Tag color={record.success ? 'green' : 'red'}>{record.success ? '成功' : '失败'}</Tag>,
  },
]

export default function AuditLogPage() {
  const { data, isLoading } = useAuditLogsQuery()

  return (
    <PageContainer title="审计日志" subTitle="追踪关键权限和敏感资源操作">
      <ProTable<AuditLogRecord>
        rowKey="id"
        loading={isLoading}
        search={false}
        options={false}
        dataSource={data ?? []}
        columns={columns}
        pagination={false}
        toolBarRender={false}
        cardBordered
      />
    </PageContainer>
  )
}