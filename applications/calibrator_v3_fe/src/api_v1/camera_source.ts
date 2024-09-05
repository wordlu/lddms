import http from '@/utils/http'

// export const BaseURL = "/cali/api/s1/v1";

export const BaseURL = ''
export const MediaBaseURL = '/cali/api/s1/v1'
export const StaticURL = '/cali/api/s1/v1/user/server_static'
enum API {
  SendChessBoardPath = '/camera_cali/chessboard',
  IntrinsicImgPath = '/camera_cali/intrinsic_img',
  DelInsImgPath = '/camera_cali/intrinsic_img/',
  DelAllInsImgPath = '/camera_cali/intrinsic_img',
  CalInstrinsicMatPash = '/camera_cali/cal_intrinsic_mat',
  GetIntrinsicMatResPath = '/camera_cali/intrinsic_mat_res',
  InvalidIntrinsicImgPath = '/camera_cali/invalid_intrinsic_img',
  /*** 外参*/
  //外参清楚所有数据
  RemoveAllCaliDataPath = '/camera_cali/cur_data',
  SubmitCaliParams = '/camera_cali/params',
  CurImgPath = '/camera_cali/cur_img',
  CurPcPath = '/camera_cali/cur_pc',
  SubmitCurDataPath = '/camera_cali/cur_data',
  CameraCaliExtrinsicMatPath = '/camera_cali/extrinsic_mat',
  CameraCaliAllDataPath = '/camera_cali/all_data',
  SubmitCameraCaliAdvOptPath = '/camera_cali/adv_opts',
  DeleteDataByIdPath = '/camera_cali/data/',
  // 数据映射
  CameraMapParamsPath = '/camera_cali/camera_params',
  CurMapImgPath = '/camera_cali/map_img',
  DeleteAllMapDataPath = '/camera_cali/all_map_data',
  DeleteAllMapCsvPointsPath = '/camera_cali/map_pc',
  UploadMapPcPath = '/camera_cali/map_pc',
  SubmitMapDataPath = '/camera_cali/map_data',
  DataMapAdvOptPath = '/camera_cali/mapping_adv_opts',

  // 去畸变
  ClearDistort = '/camera_cali/clear_distort',
  ExtrinsicPath = '/camera_cali/extrinsic_path', //相机外参标定选择指定的文件夹
  // 上传 去畸变的参数
  UndistorParamsPath = 'camera_cali/undistor_params',
  UndistorimagesPath = 'camera_cali/undistor_images',

  MapDataPath = 'camera_cali/map_data_path', // 数据映射选择指定的文件夹
  ExtrinsicManual = 'camera_cali/extrinsic_manual',
}

export const uploadDistorPic = (data: any) => {
  const formData = new FormData()
  formData.append('img_file', data.raw)
  return http?.post({
    url: `${BaseURL}${API.UndistorimagesPath}`,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data: formData,
  })
}

export const deleteAllDistorPics = () => {
  return http?.delete({
    url: `${BaseURL}${API.UndistorimagesPath}`,
  })
}

export const uploadDistorParams = (data: any) => {
  return http?.post({
    url: `${BaseURL}${API.UndistorParamsPath}`,
    data,
    headers: { 'content-type': 'application/json; charset=utf-8' },
    // withCredentials: true,
  })
}
//
export const sendChessBoard = (chessBoardData: any) => {
  const data = {
    chessboard: {
      colNum: chessBoardData.colNum,
      rowNum: chessBoardData.rowNum,
      size: chessBoardData.gridLength / 100,
    },
    cameraType: chessBoardData.cameraType,
  }
  return http?.post({
    url: `${BaseURL}${API.SendChessBoardPath}`,
    data,
    headers: { 'content-type': 'application/json; charset=utf-8' },
    // withCredentials: true,
  })
}
//
export const addIntrinsicImg = (data: any) => {
  const formData = new FormData()
  formData.append('img_file', data.raw)
  return http?.post({
    url: `${BaseURL}${API.IntrinsicImgPath}`,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data: formData,
  })
}

// export function addIntrinsicImg(data) {
//   const form = new FormData()
//   form.append('img_file', data.raw)
//   return pserverRequest({
//     url: '/camera_cali/intrinsic_img',
//     method: 'post',
//     headers: {
//       'Content-Type': 'multipart/form-data'
//     },
//     data: form
//   })
// }

export function delIntrinsicImg(id: number) {
  return http?.delete({
    url: `${BaseURL}${API.DelInsImgPath}${id}`,
  })
}

export function delIntrinsicAllImg() {
  return http?.delete({
    url: `${BaseURL}${API.DelAllInsImgPath}`,
  })
}

export function calInstrinsicMat(ids: number[]) {
  return http?.post({
    url: `${BaseURL}${API.CalInstrinsicMatPash}`,
    data: {
      ids,
    },
  })
}

export function getIntrinsicMatRes() {
  return http?.get({
    url: `${BaseURL}${API.GetIntrinsicMatResPath}`,
  })
}

/**
 * 删除无效的内参识别数据.
 */
export function delInvalidIntrinsicImg() {
  return http?.delete({
    url: `${BaseURL}${API.InvalidIntrinsicImgPath}`,
  })
}

/**  外参页面相关请求*/
// 删除所有数据
export function removeAllCaliData() {
  return http?.delete({
    url: `${BaseURL}${API.RemoveAllCaliDataPath}`,
  })
}

export function submitCaliParams(data: any) {
  return http?.post({
    url: `${API.SubmitCaliParams}`,
    data,
  })
}

export function removeCaliedDataById(id: number) {
  return http?.delete({
    url: `${API.DeleteDataByIdPath}${id}`,
  })
}

export function submitCameraCaliAdvOpt(data: any) {
  return http?.post({
    url: `${API.SubmitCameraCaliAdvOptPath}`,
    data,
  })
}

export function getCameraCaliAdvOpt() {
  return http?.get({
    url: `${API.SubmitCameraCaliAdvOptPath}`,
  })
}

/**
 * 提交外参标定当前图像.
 * @param {*} data 图片文件, data.raw 为图片数据.
 */
export function addCurExtrinsicImg(imgData: any) {
  const form = new FormData()
  form.append('img_file', imgData.raw)
  return http?.post({
    url: `${API.CurImgPath}`,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data: form,
  })
}

/**
 * 清除服务器端当前提交的图像.
 */
export function clearCurImg() {
  return http?.delete({
    url: `${API.CurImgPath}`,
  })
}

export function uploadCurPc(data: any) {
  return http?.post({
    url: `${API.CurPcPath}`,
    data,
  })
}

export function deleteCurPc() {
  return http?.delete({
    url: `${API.CurPcPath}`,
  })
}

export function submitCurData(data: any) {
  return http?.post({
    url: `${API.SubmitCurDataPath}`,
    data,
  })
}

export function cameraCaliExtrinsicMat(data: any) {
  return http?.post({
    url: `${API.CameraCaliExtrinsicMatPath}`,
    data,
  })
}

export function deletCameraCaliAllData() {
  return http?.delete({
    url: `${API.CameraCaliAllDataPath}`,
  })
}

// 数据映射
export function cameraCaliMapSubmit(data: any) {
  return http?.post({
    url: `${API.CameraMapParamsPath}`,
    data,
  })
}

export function removeCurMapPic() {
  return http?.delete({
    url: `${API.CurMapImgPath}`,
  })
}

export function addCurMapImg(imgData: any) {
  const form = new FormData()
  form.append('img_file', imgData.raw)
  return http?.post({
    url: `${API.CurMapImgPath}`,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    data: form,
  })
}

export function deletAllMapData() {
  return http?.delete({
    url: `${API.DeleteAllMapDataPath}`,
  })
}

export function deleteAllMapCsvPoints() {
  return http?.delete({
    url: `${API.DeleteAllMapCsvPointsPath}`,
  })
}

export function handleUploadOriginMapPc(pc: any) {
  return http?.post({
    url: `${API.UploadMapPcPath}`,
    data: { pc },
  })
}

export function handleSubmitMapData(pointPixel: number, extrinsic?: Array<number[]>) {
  const data: any = { pointPixel }
  if (extrinsic) {
    data.extrinsic = extrinsic
  }
  return http?.post({
    url: API.SubmitMapDataPath,
    data,
  })
}

export function getDataMapAdvOpts() {
  return http?.get({
    url: API.DataMapAdvOptPath,
  })
}

export function postDataMapAdvOpts(data: any) {
  return http?.post({
    url: API.DataMapAdvOptPath,
    data,
  })
}

// 去畸变接口
export function ClearDistort(data: any) {
  return http?.post({ url: API.ClearDistort, data })
}

// 单机版外参标定,选择指定的路径
export function setExtrinsicPath(data: { path: string }) {
  return http?.post({ url: API.ExtrinsicPath, data })
}

// 单机版数据映射,选择指定的路径
export function setMapDataPath(data: { path: string }) {
  return http?.post({ url: API.MapDataPath, data })
}

// 选定特征点进行手动标定
export function setExtrinsicManual(data: {
  points3d: Array<Array<number>>
  points2d: Array<Array<number>>
}) {
  return http?.post({ url: API.ExtrinsicManual, data })
}
