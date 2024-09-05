// import { getRandomColor } from '@/utils'
import yaml from 'js-yaml'
import { Vector3, Euler, Quaternion, Matrix4 } from 'three'
import { RegionBoxParamType } from '@/store/types/region_stat'
import { degToRad, radToDeg } from 'three/src/math/MathUtils'
import JSZip from 'jszip'
import * as math from 'mathjs'
import { ElMessage } from 'element-plus'
/**
 * 去抖函数。
 *
 * 将函数封装到一个延迟执行的定时器回调中，如果在定时器触发前执行多次，会自动取消之前的调用。
 * @param {Callable} fn 可调用对象。
 * @param {Number} delay 调用的延迟时间。
 * @returns 延迟调用的函数。
 */
export function debounce(fn: () => void, delay: number) {
  // 通过闭包缓存一个定时器 id
  let timer: number | null = null
  // 将 debounce 处理结果当作函数返回
  // 触发事件回调时执行这个返回函数
  return function (...args: any) {
    // 如果已经设定过定时器就清空上一次的定时器
    if (timer) clearTimeout(timer)

    // 开始设定一个新的定时器，定时器结束后执行传入的函数 fn
    timer = window.setTimeout(() => {
      // @ts-ignore
      fn.apply(this, args)
    }, delay)
  }
}

// 判断本地浏览器的大小端
export const isBigEndian = (() => {
  const array = new Uint8Array(4)
  const view = new Uint32Array(array.buffer)
  return !((view[0] = 1) & array[0])
})()

/**
 * 获取[n,m]内的随机整数
 */
export function getNumberFromNtoM(n: number, m: number) {
  return Math.floor(Math.random() * (m - n + 1)) + n
}

export function getRandomMaxColor() {
  let color = '#'
  const letters = '0123456789ABCDEF'
  for (let i = 0; i < 6; i++) {
    // color += letters[Math.floor(Math.random() * 16)];
    if (i <= 1 || i >= 4) {
      color += letters[Math.floor(Math.random() * 16)]
    } else {
      const pos = getNumberFromNtoM(13, 15)

      color += letters[pos]
    }
  }
  return color
}

/**
 * 生成一个随机颜色
 */
export function getRandomColor() {
  const letters = '0123456789ABCDEF'
  let color = '#'
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)]
  }
  return color
}
/**
 * 递归的查找一个对象指定的键对应的值. 如果找不到返回 undefined.
 * 如果找到多个键值, 只返回第一个找到的值.
 * @param {Object} inObj 待查找的对象.
 * @param {string} myKey 查看的的键值.
 * @param excludedKey 需要排除查找的键, 递归的过程中如果某个 key 的值包含在该数组中, 则直接跳过该键的查找.
 */
export function findValue(inObj: any, myKey: any, excludedKey: Array<any> = []): any {
  if (typeof inObj !== 'object') {
    return undefined
  }
  if (Array.isArray(inObj)) {
    for (const ele of inObj) {
      const value = findValue(ele, myKey)
      if (value !== undefined) {
        return value
      }
    }
  }
  if (typeof inObj === 'object') {
    for (const key in inObj) {
      if (excludedKey.includes(key)) {
        continue
      }
      if (key === myKey) {
        return inObj[key]
      }
      const value = findValue(inObj[key], myKey)
      if (value !== undefined) {
        return value
      }
    }
  }
  return undefined
}
/**
 * 转换csv文件数据
 */
export const csvToArray = (str: string, delimiter = ','): Promise<any> => {
  // slice from start of text to the first \n index
  // use split to create an array from string by delimiter
  return new Promise((resolve, reject) => {
    let headers: Array<any> = str.slice(0, str.indexOf('\n')).split(delimiter)
    headers = headers.map((item: any) => {
      const label = item.replace(/"/g, '').replace(/\r/g, '')
      if (label == 'intensity') {
        return 'i'
      } else {
        return label
      }
    })
    let flagI = false
    if (headers.includes('i')) {
      flagI = true
    }
    interface PointInfo {
      x: number
      y: number
      z: number
      [fieldName: string]: any
    }
    const errCols = []
    for (const colName of ['x', 'y', 'z']) {
      if (!headers.includes(colName)) {
        errCols.push(colName)
      }
    }
    if (errCols.length) {
      const errMsg = errCols.join(', ')
      const msg = `Can not find column: ${errMsg}`
      ElMessage.error(msg)
      return
    }
    // slice from \n index + 1 to the end of the text
    // use split to create an array of each csv value row
    const rows = str.slice(str.indexOf('\n') + 1).split('\n')
    const arr = rows.map((row) => {
      const values = row.split(delimiter)
      const el = {} as PointInfo
      for (let i = 0; i < headers.length; i++) {
        el[headers[i]] = Number(values[i])
      }
      if (!flagI) {
        el.i = 0
      }
      return el
    })
    //  const result = arr.map((item)=>{
    //     return [item.x,item.y,item.z,item.i]
    //  })
    // return the array
    resolve(arr)
  })
}
export const csvToCameraMatrixArray = (str: string, delimiter = ','): Promise<any> => {
  return new Promise((resolve, reject) => {
    // const header: Array<any> = str.slice(0, str.indexOf("\n")).split(delimiter);
    // const content = str.slice(str.indexOf("\n") + 1).split("\n");
    const items = str
      // .slice(0, str.last)
      .split('\n')
      .map((item) => item.split(delimiter).map((item) => Number(item)))
    console.log('items', items)
    resolve(items)
  })
}

export const matrixRecordCsvToArray = (str: string, delimiter = ','): Promise<any> => {
  return new Promise((resolve, reject) => {
    let headers: Array<any> = str.slice(0, str.indexOf('\n')).split(delimiter)
    headers = headers.map((item: any) => {
      const label = item.replace(/"/g, '').replace(/\r/g, '')
      return label
    }) as string[]
    interface PointInfo {
      targetNode: string // 节点名称
      sourceNode: string // 指向的节点
      category: string // 类别用来创建不同的根节点类别，
      matrixArr: string
      [key: string]: string
    }
    const errCols = []
    for (const colName of ['targetNode', 'sourceNode', 'category', 'matrixArr']) {
      if (!headers.includes(colName)) {
        errCols.push(colName)
      }
    }
    if (errCols.length) {
      const errMsg = errCols.join(',')
      const msg = `Can not find column: ${errMsg}`
      ElMessage.error(msg)
      return
    }
    // slice from \n index + 1 to the end of the text
    // use split to create an array of each csv value row
    const rows = str.slice(str.indexOf('\n') + 1).split('\n')
    const arr = rows.map((row) => {
      const values = row.split(delimiter)
      const el = {} as PointInfo
      for (let i = 0; i < headers.length; i++) {
        el[headers[i]] = values[i]
      }
      return el
    })
    //  const result = arr.map((item)=>{
    //     return [item.x,item.y,item.z,item.i]
    //  })
    // return the array
    resolve(arr)
  })
}

export const transNumArrToPointArr = (target: number[][], originData: Array<object>) => {
  const resultArr = [] as any[]
  target.forEach((item: number[], idx: number) => {
    originData[idx] = {
      ...originData[idx],
      r: item[0],
      g: item[1],
      b: item[2],
    }
    resultArr.push(originData[idx])
  })
  // for (let i = 0; i < tarLen; i++) {
  //   const tempArr = target[i];
  //   // if(tempArr.length===3){
  //   //   const result= {
  //   //     x:
  //   //   }
  //   // }
  //   const resObj = {
  //     x: tempArr[0],
  //     y: tempArr[1],
  //     z: tempArr[2],
  //     i: tempArr.length === 4 ? tempArr[3] : 0,
  //   };
  //   resultArr.push(resObj);
  // }
  return resultArr
}

/**
 * 异步读取文件, 可以使用 await 等待数据读取完毕
 * @param {any} file 用户选择的文件对象.
 * @param {string} type 取值为 txt, bin. 表示按照什么方式读取数据, txt 读取的为 string, bin 读取的为 ArrayBuffer
 */
export const readFileAsync = (file: any, type = 'txt'): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    if (type === 'txt') {
      reader.readAsText(file.raw, 'UTF-8')
    } else {
      reader.readAsArrayBuffer(file.raw)
    }
    reader.onload = () => {
      resolve(reader.result as string)
    }
    reader.onerror = reject
  })
}
/**
 * 生成 zip 下载文件.
 * @param {Array} files 待下载的文件, 每个元素为包含 name 和 content 的对象.
 * @param {string} zipName 压缩文件的文件名.
 * @param {string} contentType 每个压缩文件的类型.
 */
export const downloadZip = (files: any, zipName: string, contentType: any) => {
  const zip = new JSZip()
  files.forEach((item: any) => {
    const file = new Blob([item.content], { type: contentType })
    zip.file(item.name, file, { binary: true })
  })
  zip.generateAsync({ type: 'blob' }).then(function (content) {
    downloadFile(content, zipName, 'application/zip')
  })
}
/** 生成下载文件 */
export const downloadFile = (content: any, fileName: string, contentType: string) => {
  const a = document.createElement('a')
  const file = new Blob([content], { type: contentType })
  a.href = URL.createObjectURL(file)
  a.download = fileName
  a.click()
}

export const exportYamlFile = (data: any, filename: string) => {
  // 将数据转换为 YAML 格式
  const yamlData = yaml.dump(data)

  // 创建一个 <a> 标签
  const element = document.createElement('a')

  // 设置下载属性
  element.setAttribute('href', 'data:text/yaml;charset=utf-8,' + encodeURIComponent(yamlData))
  element.setAttribute('download', filename + '.yaml')

  // 模拟点击下载
  element.style.display = 'none'
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

/**
 * 将字符串由 camelCase 转为 snake_case.
 * @param {string} key 待转换的 camelCase 字符串.
 * @returns 转换后的 snake_case 字符串.
 */
export function camelToUnderscore(key: string) {
  const result = key.replace(/([A-Z])/g, ' $1')
  return result.split(' ').join('_').toLowerCase()
}

export const isObject = function (o: any) {
  return o === Object(o) && !isArray(o) && typeof o !== 'function'
}
export const isArray = function (a: any) {
  return Array.isArray(a)
}
/**
 * 将对象的 camelCase 键转化为 snake_case.
 * @param {Object} o 待转换的 camelCase 对象.
 * @returns 转换后的 snake_case 对象.
 */
export const keysToSnake = function (o: any) {
  if (isObject(o)) {
    const n = {}

    Object.keys(o).forEach((k: string) => {
      n[camelToUnderscore(k)] = keysToSnake(o[k])
    })

    return n
  } else if (isArray(o)) {
    return o.map((i: any) => {
      return keysToSnake(i)
    })
  }
  return o
}

/**
 * 将 cali 进行格式化.
 * @param {Object} cali 包含 x ,y, z, roll, pitch, yaw 的对象, 其中角度为角度制.
 * @param {String} angularUnit 指定输出角度的单位, 取值为 radian, degree.
 * @returns {Object} 格式化后的对象, 包含 cali, matrix4 字段.
 */
interface tf {
  x: number
  y: number
  z: number
  roll: number
  pitch: number
  yaw: number
}
export function getCaliMatrix(cali: tf, angularUnit: string) {
  const caliCopy: tf = { ...cali }
  caliCopy.roll = (cali.roll * Math.PI) / 180
  caliCopy.pitch = (cali.pitch * Math.PI) / 180
  caliCopy.yaw = (cali.yaw * Math.PI) / 180
  const trans = new Vector3(cali.x, cali.y, cali.z)
  const eul = new Euler(caliCopy.roll, caliCopy.pitch, caliCopy.yaw)
  if (angularUnit === 'degree') {
    caliCopy.roll = cali.roll
    caliCopy.pitch = cali.pitch
    caliCopy.yaw = cali.yaw
  }
  const quat = new Quaternion().setFromEuler(eul)
  const mat = new Matrix4().compose(trans, quat, new Vector3(1, 1, 1))
  const matArray = [new Array(4), new Array(4), new Array(4), new Array(4)]
  let k = 0
  for (let i = 0; i < 4; ++i) {
    for (let j = 0; j < 4; ++j) {
      matArray[j][i] = Math.round(mat.elements[k++] * 1e5) / 1e5
    }
  }
  return {
    cali: caliCopy,
    matrix4: matArray,
  }
}
/**
 * 将 matrix4 数组转换为位置和欧拉角表示的 tf 参数.
 * @param {array} matrix4 二维数组, 其中 matrix4[0] 为第一行.
 * @returns 转换后的 tf 参数, 包含 x,y,z,roll,pitch,yaw. 角度为角度制.
 */
export const matrix4ToTf = (matrix4: Array<any>): tf => {
  const threeMat4 = new Matrix4().set(...matrix4[0], ...matrix4[1], ...matrix4[2], ...matrix4[3])
  const threePos = new Vector3()
  const quaternion = new Quaternion()
  const threeScale = new Vector3()
  threeMat4.decompose(threePos, quaternion, threeScale)
  const euler = new Euler().setFromQuaternion(quaternion)
  return {
    x: threePos.x,
    y: threePos.y,
    z: threePos.z,
    roll: radToDeg(euler.x),
    pitch: radToDeg(euler.y),
    yaw: radToDeg(euler.z),
    // roll: euler.x,
    // pitch: euler.y,
    // yaw: euler.z,
  }
}

/**
 * 将包含位置和欧拉角的 tf 参数转换为 matrix4.
 * @param {Object} tf 包含位置和欧拉角的 tf 参数. 角度为角度制.
 * @returns 转换后的 matrix4.
 */
export function tfToMatrix4(tf: tf) {
  const euler = new Euler(degToRad(tf.roll), degToRad(tf.pitch), degToRad(tf.yaw))
  const quaternion = new Quaternion().setFromEuler(euler)
  const scale = new Vector3(1, 1, 1)
  const pos = new Vector3(tf.x, tf.y, tf.z)
  const threeMat4 = new Matrix4().compose(pos, quaternion, scale)
  const matrix4 = [new Array(4), new Array(4), new Array(4), new Array(4)]
  let k = 0
  for (let i = 0; i < 4; ++i) {
    for (let j = 0; j < 4; ++j) {
      matrix4[j][i] = threeMat4.elements[k++]
    }
  }
  return matrix4
}
/**
 * 是否统计矩形框的点
 * @param {{x: number, y: number, z: number}} tempV3 统计的点
 * @param {Array<{xMin: number, xMax: number, yMin: number, yMax: number, zMin: number, zMax: number, visible: boolean, statistics: boolean}>} boxList 统计的区域选择框
 * @return true 如果这个点在这些矩形框里 否则返回 false
 */
export function statisticalData(tempV3: Vector3, boxList: RegionBoxParamType[]) {
  let inRegion = false
  for (let i = 0; i < boxList.length; i++) {
    if (!boxList[i].visible) {
      continue
    }
    if (boxList[i].statistics) {
      if (inRegion) {
        continue
      }
      if (
        tempV3.x >= boxList[i].xMin &&
        tempV3.x <= boxList[i].xMax &&
        tempV3.y >= boxList[i].yMin &&
        tempV3.y <= boxList[i].yMax &&
        tempV3.z >= boxList[i].zMin &&
        tempV3.z <= boxList[i].zMax
      ) {
        inRegion = true
      }
    } else {
      if (
        tempV3.x >= boxList[i].xMin &&
        tempV3.x <= boxList[i].xMax &&
        tempV3.y >= boxList[i].yMin &&
        tempV3.y <= boxList[i].yMax &&
        tempV3.z >= boxList[i].zMin &&
        tempV3.z <= boxList[i].zMax
      ) {
        return false
      }
    }
  }
  return inRegion
}

/** 计算数组的标准差 */
export function calStdev(myArr: number[]) {
  const n = myArr.length
  const mean = myArr.reduce((a, b) => a + b) / n
  return Math.sqrt(myArr.map((x) => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / n)
}

// 获取浏览器缓存的值
export function getLocalStorage(key: string) {
  if (!key) return null
  const valueString = localStorage.getItem(key)
  if (valueString === 'undefined' || valueString === null) return null
  try {
    return JSON.parse(valueString)
  } catch {
    return valueString
  }
}
/**
 * 将度分秒(DMS)转换为小数度数(DD).
 *
 * @param {string} dms 输入的 DMS 格式数据. 如: 41°24'12.2"N 或者 2°10'26.5"E
 * @return {number} 转换后的度数.
 */
export function dms2dd(dms: string) {
  if (isNumeric(dms)) {
    return parseFloat(dms)
  }
  const [deg, minutes, seconds, direction] = dms.split(/[°'"]/)
  const sign = new Set(['W', 'S', 'w', 's']).has(direction) ? -1 : 1
  return parseFloat(deg) + parseFloat(minutes) / 60 + (parseFloat(seconds) / 3600) * sign
}
/**
 * 检查字符串是否可转换为数值.
 *
 * @param {string}} str 输入的数据.
 * @returns {boolean} 是否可以转为数字.
 */
function isNumeric(str: string | number) {
  if (typeof str === 'number') return true
  if (typeof str !== 'string') return false
  return !isNaN(str) && !isNaN(parseFloat(str))
}

/**
 * 按首字母排序
 * @param arr 需要排序的数组
 * @returns 排序后的数组
 */
export function sortByFirst(arr: any) {
  // 使用比较函数按首字母排序
  if (!arr) return []
  arr.sort(function (a: any, b: any) {
    // 将字符串转换为小写以确保不区分大小写
    const firstLetterA = typeof a === 'string' ? a.toLowerCase()[0] : a.toString().toLowerCase()[0]
    const firstLetterB = typeof b === 'string' ? b.toLowerCase()[0] : b.toString().toLowerCase()[0]

    if (firstLetterA < firstLetterB) {
      return -1
    } else if (firstLetterA > firstLetterB) {
      return 1
    } else {
      return 0
    }
  })
  return arr
}

/**
 * 获取3d点到2d的投影点
 * @param points 一个3d面上的点集合
 * @param extrinsic 外参矩阵
 * @param intrinsic 内参矩阵
 */
export function map3dpointsTo2d(_points: Array<Array<number>>, extrinsic: any, intrinsic: any) {
  // 矩阵堆叠
  let points = math.concat(_points, math.ones(math.size(_points)[0], 1), 1)

  const point3DCamera = math.multiply(extrinsic, math.transpose(points))
  const slicedPoints = math.subset(
    point3DCamera,
    math.index(math.range(0, 3), math.range(0, point3DCamera._size[1]))
  )

  points = math.transpose(math.multiply(intrinsic, slicedPoints))

  // 提取 points 的前两列
  const firstTwoColumns = math.subset(
    points,
    math.index(math.range(0, points._size[0]), math.range(0, 2))
  )

  // 提取 points 的第三列
  const thirdColumn = math.column(points, 2)
  const a = math.reshape(thirdColumn, [points._size[0], 1])
  // 将前两列除以变形后的第三列
  const result = math.dotDivide(firstTwoColumns, a)

  return result._data
}

export function excuteJsonData(fileRaw: any): Promise<{ status: number; data: any }> {
  return new Promise((resolve) => {
    if (fileRaw === undefined) resolve({ status: 500, data: null })
    else {
      const reader = new FileReader()
      reader.readAsText(fileRaw)
      reader.onload = (e: any) => {
        try {
          const opts = JSON.parse(e.target.result)
          resolve({
            status: 200,
            data: opts,
          })
        } catch (err) {
          ElMessage.error(`Parse file failed! Please check the file.${err}`)
          // return true
          resolve({
            status: 500,
            data: null,
          })
        }
      }
    }
  })
}

interface imageUrlType {
  url: string
  name: string
}
export async function downloadImages(imageUrls: imageUrlType[]) {
  const zip = new JSZip()

  // 假设这里有一个数组存储了图片的URL
  // const imageUrls = [
  //   'https://example.com/image1.jpg',
  //   'https://example.com/image2.jpg',
  //   'https://example.com/image3.jpg'
  // ];

  // 声明一个用于存储图片下载Promise的数组
  const downloadPromises: any[] = []

  // 循环遍历图片URL数组
  imageUrls.forEach((item) => {
    // 创建一个Promise来下载每个图片
    const downloadPromise = new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('GET', item.url, true)
      xhr.responseType = 'arraybuffer'

      xhr.onload = () => {
        if (xhr.status === 200) {
          // 将图片添加到压缩包
          zip.file(`${item.name}.jpg`, xhr.response)
          resolve()
        } else {
          reject(`下载图片 ${item.url} 失败`)
        }
      }

      xhr.onerror = () => {
        reject(`下载图片 ${item.url} 失败`)
      }

      xhr.send()
    })

    // 将每个下载Promise添加到数组中
    downloadPromises.push(downloadPromise)
  })

  try {
    // 等待所有图片下载完成
    await Promise.all(downloadPromises)

    // 生成压缩包
    const content = await zip.generateAsync({ type: 'blob' })

    // 创建一个下载链接
    const link = document.createElement('a')
    link.href = URL.createObjectURL(content)
    link.download = 'images.zip'

    // 模拟点击下载链接
    link.click()

    // 释放URL对象
    URL.revokeObjectURL(link.href)
  } catch (error) {
    console.error('下载图片失败:', error)
  }
}
