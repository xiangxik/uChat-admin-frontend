import { PlusOutlined } from '@ant-design/icons'
import type { ProColumns } from '@ant-design/pro-components'
import { PageContainer, ProTable } from '@ant-design/pro-components'
import { App, Button, Form, Input, Modal, Select, Space, Tag } from 'antd'
import { useMemo, useState } from 'react'
import { useCreateUserMutation, useUpdateUserMutation, useUsersQuery } from '../services/adminQueries'
import { toUserRequest } from '../services/requestMappers'
import type { UserRecord } from '../types/admin'

type UserFormValues = {
  username: string
  displayName: string
  email: string
  phone?: string
  status: UserRecord['status']
  tenantId?: string
  superAdmin: boolean
  roleCodes: string
  password?: string
}

const statusMap: Record<UserRecord['status'], { color: string; text: string }> = {
  ACTIVE: { color: 'success', text: '正常' },
  DISABLED: { color: 'default', text: '已禁用' },
  LOCKED: { color: 'error', text: '已锁定' },
}

export default function UserManagementPage() {
  const { message } = App.useApp()
  const { data, isLoading } = useUsersQuery()
  const createUserMutation = useCreateUserMutation()
  const updateUserMutation = useUpdateUserMutation()
  const [form] = Form.useForm<UserFormValues>()
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null)
  const [passwordOnlyUser, setPasswordOnlyUser] = useState<UserRecord | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const columns: ProColumns<UserRecord>[] = useMemo(
    () => [
      { title: '账号', dataIndex: 'username' },
      { title: '姓名', dataIndex: 'displayName' },
      { title: '邮箱', dataIndex: 'email', copyable: true },
      { title: '手机号', dataIndex: 'phone' },
      {
        title: '状态',
        dataIndex: 'status',
        render: (_, record) => <Tag color={statusMap[record.status].color}>{statusMap[record.status].text}</Tag>,
      },
      { title: '租户', dataIndex: 'tenantId', render: (_, record) => record.tenantId ?? '平台' },
      { title: '最近登录', dataIndex: 'lastLoginAt', valueType: 'dateTime' },
      {
        title: '角色',
        dataIndex: 'roleCodes',
        render: (_, record) => record.roleCodes.map((item) => <Tag key={item}>{item}</Tag>),
      },
      {
        title: '操作',
        key: 'actions',
        valueType: 'option',
        render: (_, record) => [
          <a key="edit" onClick={() => openEditModal(record)}>编辑</a>,
          <a key="reset" onClick={() => openPasswordModal(record)}>重置密码</a>,
        ],
      },
    ],
    [],
  )

  function openCreateModal() {
    setEditingUser(null)
    setPasswordOnlyUser(null)
    setModalOpen(true)
    form.setFieldsValue({
      username: '',
      displayName: '',
      email: '',
      phone: '',
      status: 'ACTIVE',
      tenantId: '',
      superAdmin: false,
      roleCodes: '',
      password: '',
    })
  }

  function openEditModal(record: UserRecord) {
    setPasswordOnlyUser(null)
    setEditingUser(record)
    setModalOpen(true)
    form.setFieldsValue({
      username: record.username,
      displayName: record.displayName,
      email: record.email,
      phone: record.phone ?? '',
      status: record.status,
      tenantId: record.tenantId ?? '',
      superAdmin: record.superAdmin,
      roleCodes: record.roleCodes.join(', '),
      password: '',
    })
  }

  function openPasswordModal(record: UserRecord) {
    setEditingUser(record)
    setPasswordOnlyUser(record)
    setModalOpen(true)
    form.setFieldsValue({
      username: record.username,
      displayName: record.displayName,
      email: record.email,
      phone: record.phone ?? '',
      status: record.status,
      tenantId: record.tenantId ?? '',
      superAdmin: record.superAdmin,
      roleCodes: record.roleCodes.join(', '),
      password: '',
    })
  }

  async function handleSubmit(values: UserFormValues) {
    const payload = toUserRequest(values)

    try {
      if (editingUser) {
        await updateUserMutation.mutateAsync({ id: editingUser.id, payload })
      } else {
        await createUserMutation.mutateAsync(payload)
      }

      message.success(editingUser ? '用户已更新' : '用户已创建')
      setEditingUser(null)
      setPasswordOnlyUser(null)
      setModalOpen(false)
      form.resetFields()
    } catch (error) {
      message.error(error instanceof Error ? error.message : '保存用户失败')
    }
  }

  return (
    <PageContainer
      title="用户管理"
      subTitle="统一维护平台和租户侧后台用户"
      extra={[
        <Button key="invite" type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
          邀请用户
        </Button>,
      ]}
    >
      <ProTable<UserRecord>
        rowKey="id"
        loading={isLoading}
        search={false}
        options={false}
        dataSource={data ?? []}
        columns={columns}
        pagination={{ pageSize: 8 }}
        toolBarRender={false}
        cardBordered
      />

      <Space size={8} style={{ marginTop: 12 }}>
        <Tag color="blue">支持按租户隔离</Tag>
        <Tag color="purple">支持统一权限审计</Tag>
        <Tag color="green">支持邀请与禁用流程</Tag>
      </Space>

      <Modal
        open={modalOpen}
        title={passwordOnlyUser ? '重置密码' : editingUser ? '编辑用户' : '新建用户'}
        onCancel={() => {
          setEditingUser(null)
          setPasswordOnlyUser(null)
          setModalOpen(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
        confirmLoading={createUserMutation.isPending || updateUserMutation.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item label="账号" name="username" rules={[{ required: true, message: '请输入账号' }]}>
            <Input disabled={Boolean(editingUser)} />
          </Form.Item>
          <Form.Item label="姓名" name="displayName" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="邮箱" name="email" rules={[{ required: true, message: '请输入邮箱' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="手机号" name="phone">
            <Input />
          </Form.Item>
          <Form.Item label="状态" name="status" rules={[{ required: true, message: '请选择状态' }]}>
            <Select
              options={[
                { label: '正常', value: 'ACTIVE' },
                { label: '已禁用', value: 'DISABLED' },
                { label: '已锁定', value: 'LOCKED' },
              ]}
            />
          </Form.Item>
          <Form.Item label="租户 ID" name="tenantId">
            <Input placeholder="平台账号可留空" />
          </Form.Item>
          <Form.Item label="超级管理员" name="superAdmin" rules={[{ required: true }]}>
            <Select options={[{ label: '是', value: true }, { label: '否', value: false }]} />
          </Form.Item>
          <Form.Item label="角色编码" name="roleCodes" rules={[{ required: true, message: '请输入至少一个角色编码' }]}>
            <Input placeholder="用英文逗号分隔，例如 platform_admin,tenant_admin" />
          </Form.Item>
          <Form.Item label={passwordOnlyUser ? '新密码' : '密码'} name="password" rules={passwordOnlyUser ? [{ required: true, message: '请输入新密码' }] : []}>
            <Input.Password placeholder="可留空表示不修改" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  )
}