import request from '@/config/axios'

export interface SmartIotMaterialPurchaseVO {
  id?: number
  supplierName: string
  purchaseNo: string
  purchaseDate: string
  purchaseAmount: number
  orderStatus: string
  remark?: string
  createTime?: string
  detailList?: SmartIotMaterialPurchaseDetailVO[]
}

export interface SmartIotMaterialPurchaseDetailVO {
  id?: number
  materialCode: string
  materialName: string
  manufacturer?: string
  specification: string
  quantity: number
  purchasePrice: number
}

export const MATERIAL_ORDER_STATUS_OPTIONS = ['待下单', '待到货', '待入库', '已入库']

const MATERIAL_PURCHASE_STORAGE_KEY = 'smartiot-material-purchase-mock-data'
const ENABLE_DEV_FALLBACK = import.meta.env.DEV

const buildDefaultMockData = (): SmartIotMaterialPurchaseVO[] => [
  {
    id: 1,
    supplierName: '运城农资供应中心',
    purchaseNo: 'CG-2026-001',
    purchaseDate: '2026-04-18 00:00:00',
    purchaseAmount: 5600,
    orderStatus: '待到货',
    remark: '叶面肥与滴灌肥补货',
    createTime: '2026-04-18 09:00:00',
    detailList: [
      { id: 11, materialCode: 'NZ-001', materialName: '多菌灵', manufacturer: '运城植保公司', specification: '500g/袋', quantity: 50, purchasePrice: 26.5 }
    ]
  },
  {
    id: 2,
    supplierName: '绛县肥料公司',
    purchaseNo: 'CG-2026-002',
    purchaseDate: '2026-04-19 00:00:00',
    purchaseAmount: 3280,
    orderStatus: '已入库',
    remark: '复合肥采购',
    createTime: '2026-04-19 10:30:00',
    detailList: [
      { id: 21, materialCode: 'NZ-002', materialName: '复合肥', manufacturer: '绛县肥料公司', specification: '40kg/袋', quantity: 20, purchasePrice: 164 }
    ]
  },
  {
    id: 3,
    supplierName: '晋南植保服务站',
    purchaseNo: 'CG-2026-003',
    purchaseDate: '2026-04-21 00:00:00',
    purchaseAmount: 4680,
    orderStatus: '待下单',
    remark: '病虫害防治药剂采购',
    createTime: '2026-04-21 14:20:00',
    detailList: [
      { id: 31, materialCode: 'NZ-003', materialName: '杀虫剂', manufacturer: '晋南植保服务站', specification: '1000ml/瓶', quantity: 30, purchasePrice: 156 }
    ]
  }
]

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const loadMockData = (): SmartIotMaterialPurchaseVO[] => {
  if (typeof window === 'undefined') {
    return buildDefaultMockData()
  }
  const cache = window.localStorage.getItem(MATERIAL_PURCHASE_STORAGE_KEY)
  if (!cache) {
    const defaultData = buildDefaultMockData()
    window.localStorage.setItem(MATERIAL_PURCHASE_STORAGE_KEY, JSON.stringify(defaultData))
    return defaultData
  }
  try {
    return JSON.parse(cache)
  } catch {
    const defaultData = buildDefaultMockData()
    window.localStorage.setItem(MATERIAL_PURCHASE_STORAGE_KEY, JSON.stringify(defaultData))
    return defaultData
  }
}

const saveMockData = (list: SmartIotMaterialPurchaseVO[]) => {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.setItem(MATERIAL_PURCHASE_STORAGE_KEY, JSON.stringify(list))
}

const normalizeKeyword = (value?: string) => value?.trim().toLowerCase() || ''

const filterMockData = (params: any) => {
  const supplierName = normalizeKeyword(params?.supplierName)
  const purchaseNo = normalizeKeyword(params?.purchaseNo)
  return loadMockData().filter((item) => {
    const matchSupplier = !supplierName || item.supplierName.toLowerCase().includes(supplierName)
    const matchPurchaseNo = !purchaseNo || item.purchaseNo.toLowerCase().includes(purchaseNo)
    return matchSupplier && matchPurchaseNo
  })
}

const buildPageResult = (params: any) => {
  const list = filterMockData(params)
  const pageNo = Number(params?.pageNo || 1)
  const pageSize = Number(params?.pageSize || 10)
  const start = (pageNo - 1) * pageSize
  return {
    list: clone(list.slice(start, start + pageSize)),
    total: list.length
  }
}

const shouldFallback = (error: any) => {
  if (!ENABLE_DEV_FALLBACK) {
    return false
  }
  const status = error?.response?.status
  return status === 404 || status === 502 || status === 503 || status === 504
}

const withDevFallback = async <T>(requester: () => Promise<T>, fallback: () => T | Promise<T>) => {
  try {
    return await requester()
  } catch (error) {
    if (!shouldFallback(error)) {
      throw error
    }
    console.warn('[smartiot/material/purchase] falling back to local mock data', error)
    return await fallback()
  }
}

const createMockRecord = (data: SmartIotMaterialPurchaseVO) => {
  const list = loadMockData()
  const nextId = Math.max(...list.map((item) => item.id || 0), 0) + 1
  list.unshift({
    ...data,
    id: nextId,
    createTime: new Date().toISOString().replace('T', ' ').slice(0, 19)
  })
  saveMockData(list)
  return nextId
}

const updateMockRecord = (data: SmartIotMaterialPurchaseVO) => {
  const list = loadMockData()
  const index = list.findIndex((item) => item.id === data.id)
  if (index >= 0) {
    list[index] = { ...list[index], ...data }
    saveMockData(list)
  }
  return true
}

const deleteMockRecord = (id: number) => {
  const list = loadMockData().filter((item) => item.id !== id)
  saveMockData(list)
  return true
}

const exportMockExcel = (params: any) => {
  const rows = filterMockData(params)
  const header = ['供应商名称', '采购单号', '采购日期', '采购金额', '订单状态', '备注']
  const content = rows.map((item) =>
    [
      item.supplierName,
      item.purchaseNo,
      item.purchaseDate,
      item.purchaseAmount,
      item.orderStatus,
      item.remark || ''
    ].join(',')
  )
  return new Blob([[header.join(','), ...content].join('\n')], {
    type: 'application/vnd.ms-excel;charset=utf-8'
  })
}

const importTemplateMock = () => {
  const header = '供应商名称,采购单号,采购日期,采购金额,订单状态,备注'
  const sample = '运城农资供应中心,CG-2026-001,2026-04-18,5600,待到货,示例数据'
  return new Blob([[header, sample].join('\n')], {
    type: 'application/vnd.ms-excel;charset=utf-8'
  })
}

const importMockExcel = () => ({
  code: 200,
  data: {
    successCount: 0,
    failureCount: 0,
    updateCount: 0,
    failureMessages: []
  }
})

export const SmartIotMaterialPurchaseApi = {
  getPage: (params: any) =>
    withDevFallback(
      () => request.get({ url: '/smartiot/material/purchase/page', params }),
      () => buildPageResult(params)
    ),

  get: (id: number) =>
    withDevFallback(
      () => request.get({ url: '/smartiot/material/purchase/get?id=' + id }),
      () => clone(loadMockData().find((item) => item.id === id))
    ),

  create: (data: SmartIotMaterialPurchaseVO) =>
    withDevFallback(
      () => request.post({ url: '/smartiot/material/purchase/create', data }),
      () => createMockRecord(data)
    ),

  update: (data: SmartIotMaterialPurchaseVO) =>
    withDevFallback(
      () => request.put({ url: '/smartiot/material/purchase/update', data }),
      () => updateMockRecord(data)
    ),

  delete: (id: number) =>
    withDevFallback(
      () => request.delete({ url: '/smartiot/material/purchase/delete?id=' + id }),
      () => deleteMockRecord(id)
    ),

  exportExcel: (params: any) =>
    withDevFallback(
      () => request.download({ url: '/smartiot/material/purchase/export-excel', params }),
      () => exportMockExcel(params)
    ),

  importTemplate: () =>
    withDevFallback(
      () => request.download({ url: '/smartiot/material/purchase/get-import-template' }),
      () => importTemplateMock()
    ),

  importExcel: (data: FormData) =>
    withDevFallback(
      () => request.upload({ url: '/smartiot/material/purchase/import', data }),
      () => importMockExcel()
    ),

  getDetailList: (purchaseId: number) =>
    withDevFallback(
      () => request.get({ url: '/smartiot/material/purchase/detail-list', params: { purchaseId } }),
      () => clone(loadMockData().find((item) => item.id === purchaseId)?.detailList || [])
    )
}
