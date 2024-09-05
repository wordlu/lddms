import http from '@/utils/http'
import { GetPathResType, PostLidarAlign } from './types'
export const MediaBaseURL = '/cali/api/s1/v1'
enum Api {
  Path = '/user/path/',
  // LoginPath = '/user/login/',
  // LogoutPath = '/user/logout/',
  LidarFastAlign = '/pc_align/fast/',
  LidarFastResult = '/pc_align/fast/',
  LoginPath = '/user/login/',
  LogoutPath = '/user/logout/', // 修改logout路径
  LidarAlignPoint = '/pc_align/points/',
  LidarSetDate = '/pc_align/data_name/',
  LidarAlignAdvancedOpts = '/pc_align/advanced_opts/',
  LidarSourceGp = '/pc_align/source_gp_idx/',
  LidarObjectGp = '/pc_align/dest_gp_idx/',
  LidarSourceTarget = '/pc_align/source_targets/',
  LidarDestTarget = '/pc_align/dest_targets/',
  lidarAlignSet = '/pc_align/result/',
  cuttingShapePath = '/pc_align/cutting_shape/',

  ClearCache = '/user/clear_cache/', // 清除缓存
  ServerStatic = '/user/server_static/', // 静态资源链接
  SavePointsAsPcd = '/pc_align/save_points_as_pcd/',
}

/**
 * TODO: delete获取指定文件夹下的所有文件.
 * @description: 获取数据目录下的文件和文件夹.
 */
export const getPath = (cur_path?: string) => {
  return http?.get<GetPathResType>({
    url: Api.Path,
    params: { cur_path: cur_path || '/' },
  })
}
/**
 * 选择文件或文件夹操作
 * @param cur_path
 * @returns
 */
export const setPath = (data: { path: string; type: string }) => {
  return http?.post({
    url: Api.Path,
    data,
  })
}
/**
 * 用户登录
 */
export const login = (data?: object) => {
  return http?.post({
    url: Api.LoginPath,
    data,
  })
}
/**
 * 用户登出
 */
export const logout = () => {
  return http?.get({
    url: Api.LogoutPath,
  })
}
/**
 * 上传快速配准数据.
 */
export const postFastAlign = (data: any) => {
  // let params = store.getters['lidarPreprocess/postAlignParams']
  // params = keysToSnake(params)
  // const data = JSON.stringify(params, (key, val) => {
  //   return val.toFixed ? Number(val.toFixed(3)) : val
  // })
  return http?.post({
    url: Api.LidarFastAlign,
    data,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 获取快速配准结果.
 */
export const getFastAlign = () => {
  return http?.get<PostLidarAlign>({
    url: Api.LidarFastResult,
  })
}
// 文档   静态资源地址
export const staticFilesUrl = 'http://118.194.240.189:38387'
export const v3StaticFileUrl = 'http://118.194.240.189:38389'

/**
 * 雷达配准-数据导入
 * 数据已经是FormData
 * 可能不需要headers: { 'content-type': 'multipart/form-data' }但重构保留原始
 * Content-Type: 'multipart/form-data'
 * */
export const postPoints = (data: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.LidarAlignPoint,
    data,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
/**
 * 设置数据
 */
export const postDataName = (data: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.LidarSetDate,
    data,
  })
}
/**
 * 雷达配准-数据删除点云
 * 删除一帧(有name)或者所有的后端点云
 */
export const deletePoints = (name: string | null) => {
  if (name && name !== null) {
    return http?.delete<PostLidarAlign>({
      url: Api.LidarAlignPoint + `${name}/`,
    })
  } else {
    return http?.delete<PostLidarAlign>({ url: Api.LidarAlignPoint })
  }
}
/**
 * 设置高级配置选项
 */
export const postAdvancedOpts = (advancedOpts: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.LidarAlignAdvancedOpts,
    data: advancedOpts,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}
/**
 * 获取高级配置选项.
 */
export const getAdvancedOpts = () => {
  return http?.get<PostLidarAlign>({ url: Api.LidarAlignAdvancedOpts })
}

/**
 * 源-设置地面点
 */
export const postSetSourceGround = (data: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.LidarSourceGp,
    data: { idx: [...data] },
  })
}
/**
 * 目标-设置地面点
 */
export const postSetObjectGround = (data: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.LidarObjectGp,
    data: { idx: [...data] },
  })
}
/**
 * 上传 source targets 点索引
 */
export const uploadSourceTargetsIdx = (data: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.LidarSourceTarget,
    data: data,
  })
}
/**
 * 上传 destination targets 点索引
 */
export const uploadDestTargetsIdx = (data: any) => {
  return http?.post<PostLidarAlign>({
    url: Api.LidarDestTarget,
    data,
  })
}
/**
 * 获取配准结果
 */
export const getAlignSetResult = () => {
  return http?.get<PostLidarAlign>({ url: Api.lidarAlignSet })
}

export const cuttingShape = (data: any) => {
  return http?.post({
    url: Api.cuttingShapePath,
    data,
  })
}
export const clearCache = () => {
  return http?.delete({ url: Api.ClearCache })
}

// 获取静态资源: 参数为资源路径
export function getServerStatic(path: string) {
  return http?.get({ url: Api.ServerStatic + path })
}
export const downLoadPcdFile = (data: any) => {
  // SavePointsAsPcd
  return http?.post({
    url: Api.SavePointsAsPcd,
    data,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
