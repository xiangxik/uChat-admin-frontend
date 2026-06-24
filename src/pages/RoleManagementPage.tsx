import { SafetyCertificateOutlined } from '@ant-design/icons'
import type { ProColumns } from '@ant-design/pro-components'
import { PageContainer, ProTable } from '@ant-design/pro-components'
import { App, Button, Form, Input, Modal, Select, Tag, Typography } from 'antd'
import { useMemo, useState } from 'react'
import { useCreateRoleMutation, useRolesQuery, useUpdateRoleMutation } from '../services/adminQueries'
import { toRoleRequest } from '../services/requestMappers'
import type { RoleRecord } from '../types/admin'

type RoleFormValues = {
  code: string
  name: string
  scope: RoleRecord['scope']
  tenantId?: string
  builtIn: boolean
  description?: string
  permissionCodes: string
}

export default function RoleManagementPage() {
  const { message } = App.useApp()
  const { data, isLoading } = useRolesQuery()
  const createRoleMutation = useCreateRoleMutation()
  const updateRoleMutation = useUpdateRoleMutation()
  const [form] = Form.useForm<RoleFormValues>()
  const [editingRole, setEditingRole] = useState<RoleRecord | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const columns: ProColumns<RoleRecord>[] = useMemo(
    () => [
      { title: '角色编码', dataIndex: 'code' },
      { title: '角色名称', dataIndex: 'name' },
      {
        title: '作用域',
        dataIndex: 'scope',
        render: (_, record) => <Tag color={record.scope === 'PLATFORM' ? 'gold' : 'cyan'}>{record.scope === 'PLATFORM' ? '平台级' : '租户级'}</Tag>,
      },
      { title: '成员数', dataIndex: 'memberCount', align: 'center' },
      {
        title: '权限包',
        dataIndex: 'permissionCodes',
        render: (_, record) => record.permissionCodes.map((item) => <Tag key={item}>{item}</Tag>),
      },
      { title: '说明', dataIndex: 'description' },
      {
        title: '操作',
        key: 'actions',
        valueType: 'option',
        render: (_, record) => [
          <a key="edit" onClick={() => openEditModal(record)}>编辑</a>,
          <a key="policy" onClick={() => openEditModal(record)}>查看策略</a>,
        ],
      },
    ],
    [],
  )

  function openCreateModal() {
    setEditingRole(null)
    setModalOpen(true)
    form.setFieldsValue({
      code: '',
      name: '',
      scope: 'PLATFORM',
      tenantId: '',
      builtIn: false,
      description: '',
      permissionCodes: '',
    })
  }

  function openEditModal(record: RoleRecord) {
    setEditingRole(record)
    setModalOpen(true)
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      scope: record.scope,
      tenantId: record.tenantId ?? '',
      builtIn: record.builtIn,
      description: record.description ?? '',
      permissionCodes: record.permissionCodes.join(', '),
    })
  }

  async function handleSubmit(values: RoleFormValues) {
    const payload = toRoleRequest(values)

    try {
      if (editingRole) {
        await updateRoleMutation.mutateAsync({ id: editingRole.id, payload })
      } else {
        await createRoleMutation.mutateAsync(payload)
      }

      message.success(editingRole ? '角色已更新' : '角色已创建')
      setEditingRole(null)
      setModalOpen(false)
      form.resetFields()
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存角色失败')
    }
  }

  return (
    <PageContainer
      title="角色管理"
      subTitle="配置平台级与租户级权限模型"
      extra={[
        <Button key="new-role" type="primary" icon={<SafetyCertificateOutlined />} onClick={openCreateModal}>
          新建角色
        </Button>,
      ]}
    >
      <ProTable<RoleRecord>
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
      <Typography.Paragraph style={{ marginTop: 12, color: '#64748b' }}>
        推荐后续接入后端 RBAC 配置接口，并对菜单、按钮级能力和审计策略做统一收口。
      </Typography.Paragraph>

      <Modal
        open={modalOpen}
        title={editingRole ? '编辑角色' : '新建角色'}
        onCancel={() => {
          setEditingRole(null)
          setModalOpen(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
        confirmLoading={createRoleMutation.isPending || updateRoleMutation.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item label="角色编码" name="code" rules={[{ required: true, message: '请输入角色编码' }]}>
            <Input disabled={Boolean(editingRole)} />
          </Form.Item>
          <Form.Item label="角色名称" name="name" rules={[{ required: true, message: '请输入角色名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="作用域" name="scope" rules={[{ required: true, message: '请选择作用域' }]}>
            <Select options={[{ label: '平台级', value: 'PLATFORM' }, { label: '租户级', value: 'TENANT' }]} />
          </Form.Item>
          <Form.Item label="租户 ID" name="tenantId">
            <Input placeholder="租户级角色可填写" />
          </Form.Item>
          <Form.Item label="内置角色" name="builtIn">
            <Select options={[{ label: '是', value: true }, { label: '否', value: false }]} />
          </Form.Item>
          <Form.Item label="权限编码" name="permissionCodes" rules={[{ required: true, message: '请输入至少一个权限编码' }]}>
            <Input placeholder="用英文逗号分隔，例如 user:view,user:create" />
          </Form.Item>
          <Form.Item label="说明" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  )
}