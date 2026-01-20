// composables/useJabatan.ts
import type { JabatanWithCount, CreateJabatanRequest, UpdateJabatanRequest } from '~~/types/jabatan'
import { useApi } from './useApi'
import type { PaginatedResponse } from '~~/types/api'

export const useJabatan = () => {
  const api = useApi()

  const getJabatan = (params?: {
    page?: number
    limit?: number
    search?: string
  }) => {
    return api.get<PaginatedResponse<JabatanWithCount>>('/api/jabatan', params)
  }

  const getJabatanById = (id: string) => {
    return api.get<JabatanWithCount>(`/api/jabatan/${id}`)
  }

  const createJabatan = (data: CreateJabatanRequest) => {
    return api.post<JabatanWithCount>('/api/jabatan', data)
  }

  const updateJabatan = (id: string, data: UpdateJabatanRequest) => {
    return api.put<JabatanWithCount>(`/api/jabatan/${id}`, data)
  }

  const deleteJabatan = (id: string) => {
    return api.delete(`/api/jabatan/${id}`)
  }

  return {
    getJabatan,
    getJabatanById,
    createJabatan,
    updateJabatan,
    deleteJabatan
  }
}
