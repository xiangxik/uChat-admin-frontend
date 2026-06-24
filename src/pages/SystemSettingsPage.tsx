import type { ProColumns } from '@ant-design/pro-components'
import { PageContainer, ProTable } from '@ant-design/pro-components'
import { App, Button, Form, Input, Modal, Tag } from 'antd'
import { useState } from 'react'
import { useSettingsQuery, useUpdateSettingMutation } from '../services/adminQueries'
import type { SystemSettingRecord } from '../types/admin'

type SettingFormValues = {
  value: string
}

export default function SystemSettingsPage() {
  const { message } = App.useApp()
  const { data, isLoading } = useSettingsQuery()
  const updateSettingMutation = useUpdateSettingMutation()
  const [form] = Form.useForm<SettingFormValues>()
  const [editingSetting, setEditingSetting] = useState<SystemSettingRecord | null>(null)

  const columns: ProColumns<SystemSettingRecord>[] = [
    { title: '键', dataIndex: 'settingKey' },
    { title: '值', dataIndex: 'settingValue' },
    { title: '分类', dataIndex: 'category' },
    { title: '说明', dataIndex: 'description' },
    {
      title: '可编辑',
      dataIndex: 'editable',
      render: (_, record) => <Tag color={record.editable ? 'blue' : 'default'}>{record.editable ? '是' : '否'}</Tag>,
    },
    {
      title: '操作',
      key: 'actions',
      valueType: 'option',
      render: (_, record) => [
        <Button key="edit" type="link" disabled={!record.editable} onClick={() => openEditModal(record)}>
          修改
        </Button>,
      ],
    },
  ]

  function openEditModal(record: SystemSettingRecord) {
    setEditingSetting(record)
    form.setFieldsValue({ value: record.settingValue })
  }

  async function handleSubmit(values: SettingFormValues) {
    if (!editingSetting) {
      return
    }

    try {
      await updateSettingMutation.mutateAsync({ key: editingSetting.settingKey, payload: { value: values.value } })
      message.success('系统设置已更新')
      setEditingSetting(null)
      form.resetFields()
    } catch (error) {
      message.error(error instanceof Error ? error.message : '更新系统设置失败')
    }
  }

  return (
    <PageContainer title="系统设置" subTitle="平台运行参数和功能开关">
      <ProTable<SystemSettingRecord>
        rowKey="settingKey"
        loading={isLoading}
        search={false}
        options={false}
        dataSource={data ?? []}
        columns={columns}
        pagination={false}
        toolBarRender={false}
        cardBordered
      />

      <Modal
        open={Boolean(editingSetting)}
        title={editingSetting ? `修改 ${editingSetting.settingKey}` : '修改设置'}
        onCancel={() => {
          setEditingSetting(null)
          form.resetFields()
        }}
        onOk={() => form.submit()}
        confirmLoading={updateSettingMutation.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item label="值" name="value" rules={[{ required: true, message: '请输入值' }]}>
            <Input.TextArea rows={4} />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  )
}