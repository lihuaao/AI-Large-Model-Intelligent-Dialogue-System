import { message as antMessage } from 'ant-design-vue'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
  timeout?: number
}

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function getToken(): string | null {
  return localStorage.getItem('token')
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    if (response.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    throw new ApiError(body?.message || `HTTP ${response.status}`, response.status, body?.code)
  }
  return response.json()
}

export async function get<T>(url: string, options?: RequestOptions): Promise<T> {
  const fullUrl = options?.params
    ? `${API_BASE}${url}?${new URLSearchParams(options.params)}`
    : `${API_BASE}${url}`

  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...options?.headers,
    },
    signal: options?.signal,
  })

  return handleResponse<T>(response)
}

export async function post<T>(url: string, data?: any, options?: RequestOptions): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...options?.headers,
    },
    body: data !== undefined ? JSON.stringify(data) : undefined,
    signal: options?.signal,
  })

  return handleResponse<T>(response)
}

export async function put<T>(url: string, data?: any, options?: RequestOptions): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...options?.headers,
    },
    body: data !== undefined ? JSON.stringify(data) : undefined,
    signal: options?.signal,
  })

  return handleResponse<T>(response)
}

export async function del<T>(url: string, options?: RequestOptions): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    method: 'DELETE',
    headers: {
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...options?.headers,
    },
    signal: options?.signal,
  })

  return handleResponse<T>(response)
}

export async function upload<T>(url: string, formData: FormData): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    method: 'POST',
    headers: {
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: formData,
  })

  return handleResponse<T>(response)
}

export { ApiError, API_BASE }
