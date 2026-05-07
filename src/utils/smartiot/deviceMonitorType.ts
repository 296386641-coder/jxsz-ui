/** 设备档案中监测类型多选存储分隔符（与后端 varchar 存储一致） */
export const DEVICE_MONITOR_TYPE_SEP = ','

export const splitDeviceMonitorTypes = (raw?: string | null): string[] => {
  if (raw === undefined || raw === null) {
    return []
  }
  const s = String(raw)
    .trim()
    .replace(/，/g, DEVICE_MONITOR_TYPE_SEP)
  if (!s) {
    return []
  }
  return s
    .split(DEVICE_MONITOR_TYPE_SEP)
    .map((x) => x.trim())
    .filter(Boolean)
}

export const joinDeviceMonitorTypes = (types: string[]): string =>
  types.map((x) => x.trim()).filter(Boolean).join(DEVICE_MONITOR_TYPE_SEP)

/** 界面展示：多个类型用「 / 」分隔 */
export const formatDeviceMonitorTypesDisplay = (raw?: string | null): string => {
  const list = splitDeviceMonitorTypes(raw)
  return list.length ? list.join(' / ') : ''
}

export const deviceMonitorTypesInclude = (raw?: string | null, type?: string): boolean => {
  if (!type) {
    return false
  }
  return splitDeviceMonitorTypes(raw).includes(type.trim())
}
