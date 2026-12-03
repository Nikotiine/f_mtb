// src/api/client.ts
import { ApiService } from '@/api/Api'
import axiosInstance from '../../axios.interceptor'

export const apiClient = new ApiService()
apiClient.instance = axiosInstance
