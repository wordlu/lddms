import http from '@/utils/http'
import { PostLidarAlign } from './types'

enum Api {
  calculateSubmit = '/rsu/lidar2gps/',
}
/**
 * 获得雷达到 GPS 坐标转换的矩阵
 */
export const submitParams = (data: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.calculateSubmit,
    data,
  })
}
