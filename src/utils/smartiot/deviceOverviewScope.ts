import { SmartIotDeviceApi, type SmartIotDeviceVO } from '@/api/smartiot/device'
import type { SmartIotDeviceCategoryVO } from '@/api/smartiot/device-category'

const PAGE_SIZE = 200

/** 与驾驶舱「设备总览」一致：仅叶子分类 id 下的设备参与统计与地图分布 */
export const collectLeafCategoryIds = (nodes: SmartIotDeviceCategoryVO[]): Set<number> => {
  const set = new Set<number>()
  const walk = (list: SmartIotDeviceCategoryVO[]) => {
    list.forEach((node) => {
      if (node.children?.length) {
        walk(node.children)
      } else if (node.id) {
        set.add(Number(node.id))
      }
    })
  }
  walk(nodes)
  return set
}

export const filterDevicesToLeafCategories = (
  devices: SmartIotDeviceVO[],
  categoryTree: SmartIotDeviceCategoryVO[]
): SmartIotDeviceVO[] => {
  const leafCategoryIds = collectLeafCategoryIds(categoryTree)
  return devices.filter((item) => {
    const cid = Number(item.categoryId || 0)
    return cid > 0 && leafCategoryIds.has(cid)
  })
}

/** 分页拉取全部设备（与 MesBigScreenApi.getOverview 同源逻辑；单页失败则中止，避免拖垮整页驾舱） */
export async function fetchAllSmartIotDevices(): Promise<SmartIotDeviceVO[]> {
  const acc: SmartIotDeviceVO[] = []
  let pageNo = 1
  let total = 0
  do {
    let data: { list?: SmartIotDeviceVO[]; total?: number }
    try {
      data = await SmartIotDeviceApi.getDevicePage({ pageNo, pageSize: PAGE_SIZE })
    } catch {
      break
    }
    total = data?.total ?? 0
    const list = data?.list || []
    acc.push(...list)
    if (!list.length) break
    pageNo += 1
  } while (acc.length < total && pageNo <= 50)
  return acc
}
