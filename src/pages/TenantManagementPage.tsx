import { PlusOutlined } from '@ant-design/icons'
import type { ProColumns } from '@ant-design/pro-components'
import { PageContainer, ProTable } from '@ant-design/pro-components'
import { App, Button, Card, Col, Form, Input, Modal, Row, Select, Tag } from 'antd'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateTenantMutation, useTenantsQuery, useUpdateTenantMutation } from '../services/adminQueries'
import { toTenantRequest } from '../services/requestMappers'
import type { TenantRecord } from '../types/admin'

type TenantFormValues = {
  code: string
  name: string
  status: TenantRecord['status']
  plan: string
  region: string
  contactName?: string
  contactEmail?: string
  seatLimit: number
  seatUsed: number
  description?: string
}

const statusMap: Record<TenantRecord['status'], { color: string; text: string }> = {
  ACTIVE: { color: 'success', text: '运行中' },
  TRIAL: { color: 'processing', text: '试用中' },
  SUSPENDED: { color: 'error', text: '已暂停' },
}

export default function TenantManagementPage() {
  const { message } = App.useApp()
  const navigate = useNavigate()
  const { data, isLoading } = useTenantsQuery()
  const createTenantMutation = useCreateTenantMutation()
  const updateTenantMutation = useUpdateTenantMutation()
  const [form] = Form.useForm<TenantFormValues>()
  const [editingTenant, setEditingTenant] = useState<TenantRecord | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const columns: ProColumns<TenantRecord>[] = useMemo(
    () => [
      { title: '租户名称', dataIndex: 'name' },
      { title: '租户编码', dataIndex: 'code' },
      { title: '套餐', dataIndex: 'plan' },
      { title: '地区', dataIndex: 'region' },
      {
        title: '状态',
        dataIndex: 'status',
        render: (_, record) => <Tag color={statusMap[record.status].color}>{statusMap[record.status].text}</Tag>,
      },
      { title: '席位使用', render: (_, record) => `${record.seatUsed}/${record.seatLimit}` },
      { title: '使用率', dataIndex: 'utilizationRate', render: (_, record) => `${record.utilizationRate}%` },
      {
        title: '操作',
        key: 'actions',
        valueType: 'option',
        render: (_, record) => [
          <a key="view" onClick={() => navigate(`/tenants/${record.id}`)}>查看详情</a>,
          <a key="config" onClick={() => openEditModal(record)}>配置套餐</a>,
        ],
      },
    ],
    [],
  )

  function openCreateModal() {
    setEditingTenant(null)
    setModalOpen(true)
    form.setFieldsValue({
      code: '',
      name: '',
      status: 'TRIAL',
      plan: '',
      region: '',
      contactName: '',
      contactEmail: '',
      seatLimit: 0,
      seatUsed: 0,
      description: '',
    })
  }

  function openEditModal(record: TenantRecord) {
    setEditingTenant(record)
    setModalOpen(true)
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      status: record.status,
      plan: record.plan,
      region: record.region,
      contactName: record.contactName ?? '',
      contactEmail: record.contactEmail ?? '',
      seatLimit: record.seatLimit,
      seatUsed: record.seatUsed,
      description: record.description ?? '',
    })
  }

  async function handleSubmit(values: TenantFormValues) {
    const payload = toTenantRequest(values)

    try {
      if (editingTenant) {
        await updateTenantMutation.mutateAsync({ id: editingTenant.id, payload })
      } else {
        await createTenantMutation.mutateAsync(payload)
      }

      message.success(editingTenant ? '租户已更新' : '租户已创建')
      setEditingTenant(null)
      setModalOpen(false)
      form.resetFields()
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存租户失败')
    }
  }

  return (
    <PageContainer
      title="租户管理"
      subTitle="仅超级管理员可见的多租户治理中台"
      extra={[
        <Button key="create-tenant" type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
          新建租户
        </Button>,
      ]}
    >
      <Row gutter={[16, 16]} style={{ marginBottom: 8 }}>
        <Col xs={24} md={8}>
          <Card>
            <Card.Meta title="平台治理" description="统一管理租户生命周期、套餐与席位配额。" />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Card.Meta title="安全控制" description="支持暂停租户、审查管理员和追踪高风险变更。" />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Card.Meta title="扩展方向" description="后续可接账单中心、配额引擎和 SSO 策略。" />
          </Card>
        </Col>
      </Row>

      <ProTable<TenantRecord>
        rowKey="id"
        loading={isLoading}
        search={false}
        options={false}
        dataSource={data ?? []}
        columns={columns}
        pagination={false}
        toolBarRender={() => [
          <Button key="create" icon={<PlusOutlined />} onClick={openCreateModal}>
            新建租户
          </Button>,
        ]}
        cardBordered
      />

      <Modal
        open={modalOpen}
        title={editingTenant ? '编辑租户' : '新建租户'}
        onCancel={() => {
          setEditingTenant(null)
          setModalOpen(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
        confirmLoading={createTenantMutation.isPending || updateTenantMutation.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item label="租户编码" name="code" rules={[{ required: true, message: '请输入租户编码' }]}>
            <Input disabled={Boolean(editingTenant)} />
          </Form.Item>
          <Form.Item label="名称" name="name" rules={[{ required: true, message: '请输入租户名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="状态" name="status" rules={[{ required: true, message: '请选择状态' }]}>
            <Select options={[{ label: '运行中', value: 'ACTIVE' }, { label: '试用中', value: 'TRIAL' }, { label: '已暂停', value: 'SUSPENDED' }]} />
          </Form.Item>
          <Form.Item label="套餐" name="plan" rules={[{ required: true, message: '请输入套餐' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="地区" name="region" rules={[{ required: true, message: '请输入地区' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="联系人" name="contactName">
            <Input />
          </Form.Item>
          <Form.Item label="联系人邮箱" name="contactEmail">
            <Input />
          </Form.Item>
          <Form.Item label="席位上限" name="seatLimit" rules={[{ required: true, message: '请输入席位上限' }]}>
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item label="已使用席位" name="seatUsed" rules={[{ required: true, message: '请输入已使用席位' }]}>
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item label="说明" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  )
}