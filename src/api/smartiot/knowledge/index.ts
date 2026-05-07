import request from '@/config/axios'

export interface SmartIotKnowledgeVO {
  id?: number
  fileName: string
  knowledgeCategory: string
  cropCategory: string
  fileDescription?: string
  keywords?: string
  fileUrl: string
  createTime?: string
}

export const SmartIotKnowledgeApi = {
  getPage: (params: PageParam) => request.get({ url: '/smartiot/knowledge/page', params }),
  get: (id: number) => request.get({ url: '/smartiot/knowledge/get?id=' + id }),
  create: (data: SmartIotKnowledgeVO) => request.post({ url: '/smartiot/knowledge/create', data }),
  update: (data: SmartIotKnowledgeVO) => request.put({ url: '/smartiot/knowledge/update', data }),
  delete: (id: number) => request.delete({ url: '/smartiot/knowledge/delete?id=' + id })
}
