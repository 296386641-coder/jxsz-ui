import type { SmartIotPlantPlanVO } from '@/api/smartiot/plan'
import type { SmartIotParkVO } from '@/api/smartiot/park'

const parseNumber = (value: unknown, fallback = 0) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
}

const round = (value: number, digits = 1) => {
  const base = 10 ** digits
  return Math.round(value * base) / base
}

/** 计划行种植面积（亩）：优先 plantingAreaMu，否则按基地+地块在园区地块档案中补面积（与大屏一致） */
export const resolvePlanPlantingAreaMu = (plan: SmartIotPlantPlanVO, parks: SmartIotParkVO[]): number => {
  let mu = parseNumber(plan.plantingAreaMu)
  if (mu > 0) {
    return mu
  }
  const park = parks.find((p) => p.parkName === plan.baseName)
  const plot = (park?.plotList || []).find((pl) => pl.plotName === plan.plotName)
  mu = parseNumber(plot?.area)
  return mu
}

export interface PlanVarietyShareItem {
  name: string
  value: number
}

/**
 * 作物品种占比：按种植计划中「品种名称」汇总种植面积（亩），与产业驾驶舱大屏口径一致
 */
export const buildCropShareFromPlans = (
  plans: SmartIotPlantPlanVO[],
  parks: SmartIotParkVO[]
): PlanVarietyShareItem[] => {
  const grouped = plans.reduce(
    (acc, plan) => {
      const key = (plan.varietyName || '').trim() || '未填品种'
      acc[key] = (acc[key] || 0) + resolvePlanPlantingAreaMu(plan, parks)
      return acc
    },
    {} as Record<string, number>
  )

  return Object.entries(grouped)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({
      name,
      value: round(value, 2)
    }))
    .sort((a, b) => b.value - a.value)
}
