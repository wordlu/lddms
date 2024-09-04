import http from '@/utils/http'
import { GetPathResType, GetVersionResType } from './types'

enum Api {
  GetPath = '/api/v1/path',
  GetVersion = '/api/v1/ver',
  GetVizVersion = '/api/v1/ldviz_ver',
}

/**
 * @description: 获取指定文件夹下的所有文件.
 */
export const getPath = (cur_path?: string) => {
  return http?.get<GetPathResType>({ url: Api.GetPath, params: { cur_path: cur_path || '' } })
}

/**
 * @description: 获取软件后端版本.
 */
export function getVersion() {
  return http?.get<GetVersionResType>({ url: Api.GetVersion })
}

export function getVizVersion() {
  return http?.get<GetVersionResType>({ url: Api.GetVizVersion })
}
