export const GROWTH_STAGE_OPTIONS = [
  '萌芽期',
  '开花坐果期',
  '膨果期',
  '转色期',
  '成熟期'
]

export const GROWTH_MODEL_TYPE_OPTIONS = [
  { label: '标准模型', value: '标准模型' },
  { label: '自定义模型', value: '自定义模型' }
]

export const GROWTH_CAPTURE_MODE_OPTIONS = [
  { label: '手动上传', value: 'manual' },
  { label: '摄像头采集', value: 'camera' }
]

export const GROWTH_STATUS_GRADE_OPTIONS = [
  { label: '优良', value: 'excellent', type: 'success' },
  { label: '正常', value: 'normal', type: 'primary' },
  { label: '偏差', value: 'deviation', type: 'warning' },
  { label: '异常', value: 'abnormal', type: 'danger' }
]

export const GROWTH_WARNING_TYPE_OPTIONS = [
  { label: '模型预警', value: 'model' },
  { label: '自定义预警', value: 'custom' }
]

export const GROWTH_WARNING_LEVEL_OPTIONS = [
  { label: '紧急', value: 'urgent', type: 'danger' },
  { label: '严重', value: 'serious', type: 'warning' },
  { label: '一般', value: 'normal', type: 'info' }
]

export const GROWTH_STATUS_OPTIONS = [
  { label: '启用', value: 1, type: 'success' },
  { label: '停用', value: 0, type: 'info' }
]

export const GROWTH_NOTIFY_WAY_OPTIONS = [
  { label: '系统消息', value: 'system' },
  { label: 'APP推送', value: 'app' },
  { label: '短信', value: 'sms' }
]

export const GROWTH_WARNING_HANDLE_STATUS_OPTIONS = [
  { label: '未处理', value: 'pending', type: 'danger' },
  { label: '处理中', value: 'processing', type: 'warning' },
  { label: '已处理', value: 'done', type: 'success' }
]
