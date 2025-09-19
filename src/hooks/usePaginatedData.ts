"use client"

import { useState, useEffect, useCallback } from 'react'
import useSWR from 'swr'

export interface PaginationState {
  page: number
  pageSize: number
  total: number
}

export interface SortingState {
  field: string
  direction: 'asc' | 'desc'
}

export interface FilterState {
  [key: string]: any
}

export interface UsePaginatedDataOptions {
  initialPage?: number
  initialPageSize?: number
  initialSorting?: SortingState
  initialFilters?: FilterState
  enabled?: boolean
  refreshInterval?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

const fetcher = async (url: string): Promise<any> => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  return response.json()
}

export function usePaginatedData<T>(
  endpoint: string,
  options: UsePaginatedDataOptions = {}
) {
  const {
    initialPage = 1,
    initialPageSize = 20,
    initialSorting,
    initialFilters = {},
    enabled = true,
    refreshInterval,
  } = options

  const [pagination, setPagination] = useState<PaginationState>({
    page: initialPage,
    pageSize: initialPageSize,
    total: 0,
  })

  const [sorting, setSorting] = useState<SortingState | undefined>(initialSorting)
  const [filters, setFilters] = useState<FilterState>(initialFilters)

  // Build query string
  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams()
    
    params.set('page', pagination.page.toString())
    params.set('pageSize', pagination.pageSize.toString())
    
    if (sorting) {
      params.set('sortField', sorting.field)
      params.set('sortDirection', sorting.direction)
    }
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v.toString()))
        } else {
          params.set(key, value.toString())
        }
      }
    })
    
    return params.toString()
  }, [pagination.page, pagination.pageSize, sorting, filters])

  const queryString = buildQueryString()
  const url = `${endpoint}?${queryString}`

  const { data, error, isLoading, mutate } = useSWR<PaginatedResponse<T>>(
    enabled ? url : null,
    fetcher,
    {
      refreshInterval,
      revalidateOnFocus: false,
      dedupingInterval: 5000,
    }
  )

  // Update total when data changes
  useEffect(() => {
    if (data?.pagination) {
      setPagination(prev => ({
        ...prev,
        total: data.pagination.total,
      }))
    }
  }, [data])

  // Pagination handlers
  const goToPage = useCallback((page: number) => {
    setPagination(prev => ({ ...prev, page }))
  }, [])

  const changePageSize = useCallback((pageSize: number) => {
    setPagination(prev => ({ 
      ...prev, 
      pageSize, 
      page: 1 // Reset to first page when changing page size
    }))
  }, [])

  const nextPage = useCallback(() => {
    const totalPages = Math.ceil(pagination.total / pagination.pageSize)
    if (pagination.page < totalPages) {
      goToPage(pagination.page + 1)
    }
  }, [pagination.page, pagination.total, pagination.pageSize, goToPage])

  const previousPage = useCallback(() => {
    if (pagination.page > 1) {
      goToPage(pagination.page - 1)
    }
  }, [pagination.page, goToPage])

  // Sorting handlers
  const updateSorting = useCallback((field: string, direction?: 'asc' | 'desc') => {
    setSorting(prev => {
      if (prev?.field === field) {
        // Toggle direction if same field
        const newDirection = direction || (prev.direction === 'asc' ? 'desc' : 'asc')
        return { field, direction: newDirection }
      }
      // New field, default to asc
      return { field, direction: direction || 'asc' }
    })
    // Reset to first page when sorting changes
    setPagination(prev => ({ ...prev, page: 1 }))
  }, [])

  const clearSorting = useCallback(() => {
    setSorting(undefined)
    setPagination(prev => ({ ...prev, page: 1 }))
  }, [])

  // Filter handlers
  const updateFilter = useCallback((key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }))
    // Reset to first page when filters change
    setPagination(prev => ({ ...prev, page: 1 }))
  }, [])

  const updateFilters = useCallback((newFilters: FilterState) => {
    setFilters(newFilters)
    setPagination(prev => ({ ...prev, page: 1 }))
  }, [])

  const clearFilter = useCallback((key: string) => {
    setFilters(prev => {
      const newFilters = { ...prev }
      delete newFilters[key]
      return newFilters
    })
    setPagination(prev => ({ ...prev, page: 1 }))
  }, [])

  const clearAllFilters = useCallback(() => {
    setFilters({})
    setPagination(prev => ({ ...prev, page: 1 }))
  }, [])

  // Refresh data
  const refresh = useCallback(() => {
    return mutate()
  }, [mutate])

  // Reset all state
  const reset = useCallback(() => {
    setPagination({
      page: initialPage,
      pageSize: initialPageSize,
      total: 0,
    })
    setSorting(initialSorting)
    setFilters(initialFilters)
  }, [initialPage, initialPageSize, initialSorting, initialFilters])

  return {
    // Data
    data: data?.data || [],
    pagination: {
      ...pagination,
      totalPages: Math.ceil(pagination.total / pagination.pageSize),
    },
    sorting,
    filters,
    
    // State
    isLoading,
    error,
    
    // Pagination actions
    goToPage,
    changePageSize,
    nextPage,
    previousPage,
    
    // Sorting actions
    updateSorting,
    clearSorting,
    
    // Filter actions
    updateFilter,
    updateFilters,
    clearFilter,
    clearAllFilters,
    
    // Utility actions
    refresh,
    reset,
    
    // For DataTable component
    paginationProps: {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: pagination.total,
      onPageChange: goToPage,
      onPageSizeChange: changePageSize,
    },
  }
}
