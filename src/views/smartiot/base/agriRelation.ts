import { SmartIotCropApi, SmartIotCropVO } from '@/api/smartiot/crop'
import { SmartIotParkApi, SmartIotParkPlotVO, SmartIotParkVO } from '@/api/smartiot/park'

export interface AgriCropOption {
  id?: number
  cropName: string
  categoryName: string
  varietyName: string
  imageUrl?: string
  introduction?: string
  label: string
}

export interface AgriPlotOption extends SmartIotParkPlotVO {
  parkId?: number
  parkName: string
  label: string
}

export const flattenCropOptions = (list: SmartIotCropVO[], parentCategory?: string): AgriCropOption[] => {
  return list.flatMap((item) => {
    const currentCategory = parentCategory || item.categoryName
    const children = item.children || []
    if (children.length) {
      const currentItem =
        item.varietyName && item.categoryName
          ? [
              {
                id: item.id,
                cropName: item.categoryName,
                categoryName: item.categoryName,
                varietyName: item.varietyName,
                imageUrl: item.imageUrl,
                introduction: item.introduction,
                label: `${item.categoryName} / ${item.varietyName}`
              }
            ]
          : []
      return currentItem.concat(flattenCropOptions(children, currentCategory))
    }
    const leafCategory = item.categoryName || currentCategory
    if (!item.varietyName || !leafCategory) {
      return []
    }
    return [
      {
        id: item.id,
        cropName: leafCategory,
        categoryName: leafCategory,
        varietyName: item.varietyName,
        imageUrl: item.imageUrl,
        introduction: item.introduction,
        label: `${leafCategory} / ${item.varietyName}`
      }
    ]
  })
}

const loadAllParks = async () => {
  const pageSize = 200
  let pageNo = 1
  let total = 0
  const result: SmartIotParkVO[] = []
  do {
    const data = await SmartIotParkApi.getPage({
      pageNo,
      pageSize,
      parkName: '',
      plotName: '',
      contactName: ''
    })
    total = Number(data.total || 0)
    result.push(...(data.list || []))
    pageNo += 1
  } while (result.length < total && pageNo <= 20)
  return result
}

export const loadAgriCropOptions = async () => {
  const cropTree = await SmartIotCropApi.getList()
  return flattenCropOptions(cropTree || [])
}

export const loadAgriParkPlotOptions = async () => {
  const parks = await loadAllParks()
  const parkDetails = await Promise.all(
    parks
      .filter((item) => item.id)
      .map(async (item) => ({
        park: item,
        detail: await SmartIotParkApi.get(item.id!)
      }))
  )
  const plotOptions: AgriPlotOption[] = parkDetails.flatMap(({ park, detail }) =>
    (detail.plotList || []).map((plot) => ({
      ...plot,
      parkId: park.id,
      parkName: park.parkName,
      label: `${park.parkName} / ${plot.plotName}`
    }))
  )
  return {
    parkOptions: parks,
    plotOptions
  }
}
