// composables/useApi.ts
import type { PaginatedResponse, ApiResponse } from '~~/types/api'

export const useApi = () => {
  const handleError = (error: any) => {
    console.error('API Error:', error)

    if (error.statusCode === 401) {
      navigateTo('/login')
    }

    throw error
  }

  const get = async <T>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> => {
    try {
      return await $fetch(url, {
        method: 'GET',
        params
      })
    } catch (error) {
      return handleError(error)
    }
  }

  const post = async <T>(url: string, body?: any): Promise<ApiResponse<T>> => {
    try {
      return await $fetch(url, {
        method: 'POST',
        body
      })
    } catch (error) {
      return handleError(error)
    }
  }

  const put = async <T>(url: string, body?: any): Promise<ApiResponse<T>> => {
    try {
      return await $fetch(url, {
        method: 'PUT',
        body
      })
    } catch (error) {
      return handleError(error)
    }
  }

  const del = async <T>(url: string): Promise<ApiResponse<T>> => {
    try {
      return await $fetch(url, {
        method: 'DELETE'
      })
    } catch (error) {
      return handleError(error)
    }
  }

  return {
    get,
    post,
    put,
    delete: del
  }
}