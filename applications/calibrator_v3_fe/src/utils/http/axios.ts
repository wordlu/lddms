import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import axios from 'axios'
axios.defaults.withCredentials = false
export interface Result<T = any> {
  code: number
  type: 'success' | 'error' | 'warning'
  message: string
  result: T
}

// /******方式一*****/
// //允许所有请求
// response.setHeader("Access-Control-Allow-Origin", "*");
// //允许访问类型
// response.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS, DELETE, PUT, HEAD");
// //这里设置允许的自定义header参数
// //content-type: 请求参数的编码格式（必填）
// //x-www-form-urlencoded -- name1=value1&name2=value2…
// //multipart/form-data -- 文件上传编码格式
// response.setHeader("Access-Control-Allow-Headers", "content-type,Token");
// //指定本次预检请求的有效期，单位秒，在此期间不用发出另一条预检请求。
// response.setHeader("Access-Control-Max-Age", "3600");

export class VAxios {
  private axiosInstance: AxiosInstance
  private options: AxiosRequestConfig

  constructor(options?: AxiosRequestConfig) {
    this.options = options || {}
    this.axiosInstance = axios.create(options)
    this.setupInterceptors()
  }

  get<T = any>(config: AxiosRequestConfig): Promise<T> {
    return this.request({ ...config, method: 'GET' })
  }

  post<T = any>(config: AxiosRequestConfig): Promise<T> {
    return this.request({ ...config, method: 'POST' })
  }

  put<T = any>(config: AxiosRequestConfig): Promise<T> {
    return this.request({ ...config, method: 'PUT' })
  }

  delete<T = any>(config: AxiosRequestConfig): Promise<T> {
    return this.request({ ...config, method: 'DELETE' })
  }

  request<T = any>(config: AxiosRequestConfig): Promise<T> {
    return new Promise((resolve, reject) => {
      this.axiosInstance
        .request<any, AxiosResponse<Result>>(config)
        .then((res: AxiosResponse<Result>) => {
          resolve(res as unknown as Promise<T>)
        })
        .catch((e: Error) => {
          if (axios.isAxiosError(e)) {
            // rewrite error message from axios in here
          }
          reject(e)
        })
    })
  }

  /**
   * @description: Interceptor configuration 拦截器配置
   */
  private setupInterceptors() {
    // Request interceptor configuration processing
    this.axiosInstance.interceptors.request.use((config: AxiosRequestConfig) => {
      // 请求拦截
      return config
    }, undefined)

    // Response result interceptor processing
    this.axiosInstance.interceptors.response.use((res: AxiosResponse<any>) => {
      // 响应拦截
      if (res && res.status === 200) {
        return res.data
      }
      return res
    }, undefined)
  }

  setBaseURL(baseURL: string) {
    this.axiosInstance.defaults.baseURL = baseURL
  }
}
