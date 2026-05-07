export interface ParkMapMeta {
  displayAddress?: string
  parkPolygon?: string
  centerLng?: number
  centerLat?: number
}

export interface PolygonPoint {
  lng: number
  lat: number
}

const MAP_META_PREFIX = '__PARK_MAP_META__:'
const EARTH_RADIUS = 6378137
const SQUARE_METERS_PER_MU = 666.6666666667
const elevationCache = new Map<string, number>()

export const parseParkMapMeta = (value?: string): ParkMapMeta => {
  if (!value) {
    return {}
  }
  const normalized = value.trim()
  if (!normalized) {
    return {}
  }
  const raw = normalized.startsWith(MAP_META_PREFIX)
    ? normalized.slice(MAP_META_PREFIX.length)
    : normalized
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      return {
        displayAddress: parsed.displayAddress || parsed.address || '',
        parkPolygon: parsed.parkPolygon || '',
        centerLng: Number(parsed.centerLng || parsed.longitude || 0) || undefined,
        centerLat: Number(parsed.centerLat || parsed.latitude || 0) || undefined
      }
    }
  } catch {}
  return { displayAddress: normalized }
}

export const buildParkMapMeta = (meta: ParkMapMeta): string => {
  const payload: ParkMapMeta = {
    displayAddress: meta.displayAddress || '',
    parkPolygon: meta.parkPolygon || '',
    centerLng: meta.centerLng,
    centerLat: meta.centerLat
  }
  return MAP_META_PREFIX + JSON.stringify(payload)
}

export const parsePolygonString = (value?: string): PolygonPoint[] => {
  if (!value) {
    return []
  }
  const normalized = value.trim()
  if (!normalized) {
    return []
  }
  try {
    const parsed = JSON.parse(normalized)
    if (Array.isArray(parsed)) {
      if (parsed.length && Array.isArray(parsed[0])) {
        return parsed
          .map((item) => ({
            lng: Number(item[0]),
            lat: Number(item[1])
          }))
          .filter((item) => Number.isFinite(item.lng) && Number.isFinite(item.lat))
      }
      return parsed
        .map((item) => ({
          lng: Number(item.lng),
          lat: Number(item.lat)
        }))
        .filter((item) => Number.isFinite(item.lng) && Number.isFinite(item.lat))
    }
  } catch {}
  return normalized
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      if (item.includes(',')) {
        const [lng, lat] = item.split(',').map((part) => Number(part.trim()))
        return { lng, lat }
      }
      const parts = item.split(/\s+/).filter(Boolean).map((part) => Number(part))
      const lng = parts[0]
      const lat = parts[1]
      return { lng, lat }
    })
    .filter((item) => Number.isFinite(item.lng) && Number.isFinite(item.lat))
}

export const stringifyPolygonPoints = (points: PolygonPoint[]): string => {
  return JSON.stringify(points.map((item) => [Number(item.lng.toFixed(6)), Number(item.lat.toFixed(6))]))
}

export const buildCoordinateText = (points: PolygonPoint[]): string => {
  return points
    .map((item) => `${Number(item.lng.toFixed(6))},${Number(item.lat.toFixed(6))}`)
    .join(';')
}

export const getPolygonCenter = (points: PolygonPoint[]) => {
  if (!points.length) {
    return undefined
  }
  const lng = points.reduce((sum, item) => sum + item.lng, 0) / points.length
  const lat = points.reduce((sum, item) => sum + item.lat, 0) / points.length
  return { lng: Number(lng.toFixed(6)), lat: Number(lat.toFixed(6)) }
}

const toRadians = (degree: number) => (degree * Math.PI) / 180

export const calculatePolygonAreaSquareMeters = (points: PolygonPoint[]) => {
  if (points.length < 3) {
    return 0
  }
  const avgLat = points.reduce((sum, item) => sum + item.lat, 0) / points.length
  const projected = points.map((item) => {
    const lngRad = toRadians(item.lng)
    const latRad = toRadians(item.lat)
    return {
      x: EARTH_RADIUS * lngRad * Math.cos(toRadians(avgLat)),
      y: EARTH_RADIUS * latRad
    }
  })
  let area = 0
  for (let i = 0; i < projected.length; i++) {
    const current = projected[i]
    const next = projected[(i + 1) % projected.length]
    area += current.x * next.y - next.x * current.y
  }
  return Math.abs(area / 2)
}

export const calculatePolygonAreaMu = (points: PolygonPoint[]) => {
  const areaInMu = calculatePolygonAreaSquareMeters(points) / SQUARE_METERS_PER_MU
  return Number(areaInMu.toFixed(2))
}

export const getElevationByLngLat = async (lng?: number, lat?: number) => {
  if (lng === undefined || lat === undefined) {
    return undefined
  }
  const cacheKey = `${lng.toFixed(5)},${lat.toFixed(5)}`
  if (elevationCache.has(cacheKey)) {
    return elevationCache.get(cacheKey)
  }
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`,
      { signal: controller.signal }
    )
    if (!response.ok) {
      return undefined
    }
    const data = await response.json()
    const rawElevation = Array.isArray(data?.elevation) ? data.elevation[0] : data?.elevation
    const elevation = Number(rawElevation)
    if (!Number.isFinite(elevation)) {
      return undefined
    }
    const normalizedElevation = Number(elevation.toFixed(2))
    elevationCache.set(cacheKey, normalizedElevation)
    return normalizedElevation
  } catch {
    return undefined
  } finally {
    window.clearTimeout(timer)
  }
}

export const isPointInPolygon = (point: PolygonPoint, polygon: PolygonPoint[]) => {
  if (polygon.length < 3) {
    return false
  }
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng
    const yi = polygon[i].lat
    const xj = polygon[j].lng
    const yj = polygon[j].lat
    const intersect =
      yi > point.lat !== yj > point.lat &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi || Number.EPSILON) + xi
    if (intersect) {
      inside = !inside
    }
  }
  return inside
}

export const arePointsInsidePolygon = (points: PolygonPoint[], polygon: PolygonPoint[]) => {
  if (!points.length || polygon.length < 3) {
    return false
  }
  return points.every((point) => isPointInPolygon(point, polygon))
}
