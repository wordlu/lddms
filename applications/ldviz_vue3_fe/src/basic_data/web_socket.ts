// import { wsClient } from '@/basic_data/web_socket'
import WsClientClass from '@/utils/websocket'
import { ElMessage } from 'element-plus'
import { setScenePcDataByProto } from './point_cloud'
import { setScenePcObjDataByProto } from './object_cloud'
import { usePcControlStoreWithout } from '@/store/modules/pc_control'
import { usePlayerStoreWithout } from '@/store/modules/pc_player'
import { useStatusStoreWithout } from '@/store/modules/region_stat'

const pcControlStore = usePcControlStoreWithout()
const playerStore = usePlayerStoreWithout()
const regionStatStore = useStatusStoreWithout()

const wsClient = new WsClientClass()

;(window as any).RENDER_LIMIT = localStorage.getItem('RENDER_LIMIT') || 10 // 浏览器图像点云的渲染上限
;(window as any).RENDER_NUM = 0 // 记录当前渲染的数量，收到消息+1，处理完成-1

let tempImageUrl = '' // 用来存储图片数据的blob对象url, 在收到下一帧对图像时revokeObjectURL掉

// 连接成功回调函数
wsClient.addListener('connected', () => {
  // 每次链接设置一个随机ws名称
  const name = Math.random().toString(36).substring(2)
  sessionStorage.setItem('viewClientName', name)
  pcControlStore.wsConnected = true
  pcControlStore.dataSourceError = false
  // 向ws发送该名称
  wsClient.sendCmd('setClientType', {
    clientType: 'viewClient',
    name,
  })
  //进入配置页面 默认是实时状态
  wsClient.sendCmd('listOnlineSources', {})
})

// 出现错误回调函数
wsClient.addListener('error', (err) => {
  ElMessage.error(err)
})
//todo 数据源断开
wsClient.addListener('dataSourceClose', () => {
  pcControlStore.dataSourceError = true
  pcControlStore.wsConnected = false
  wsClient.disconnect()
})

// pbf文件打开回调,未来会被废弃
wsClient.addListener('pbfFileOpened', () => {
  pcControlStore.fileOpened = true
})
// pbf文件关闭回调,未来会被废弃
wsClient.addListener('pbfFileClosed', () => {
  pcControlStore.fileOpened = false
})

// 文件打开i回调
wsClient.addListener('openFile', () => {
  pcControlStore.fileOpened = true
})

wsClient.addListener('closeFile', () => {
  pcControlStore.fileOpened = false
})

// 接收点云回调函数
wsClient.addListener('pcDataRec', (pc) => {
  // 是否异步更新画布: 框选模式下不更新画布,移动模式下更新
  if (pcControlStore.selMode !== 'move') {
    ;(window as any).RENDER_NUM--
    return
  }
  // 更新场景点云
  setScenePcDataByProto(pc)
  // 统计点云数据
  regionStatStore.statFrameAction()
  ;(window as any).RENDER_NUM--
})
//收到每一帧结束符后调用
wsClient.addListener('nextFrame', () => {
  // 获取下一帧数据
  if (playerStore.isPlay) {
    playerStore.getNextAction()
  }
})
//通过接口判断有没有图片
wsClient.addListener('getImgSrc', (data: Uint8Array) => {
  // 如果是一帧空的图像不做处理
  if (data.byteLength === 0) {
    return
  }
  if (tempImageUrl) {
    window.URL.revokeObjectURL(tempImageUrl)
  }
  // 创建blob对象,转换成url
  tempImageUrl = window.URL.createObjectURL(new Blob([data], { type: 'image/jpeg' }))
  // const url = uint8ArrayToBase64(data)
  //离线文件选择
  !pcControlStore.pictureShow ? (pcControlStore.pictureShow = true) : ''
  pcControlStore.pictureSrc = tempImageUrl
  pcControlStore.pictureName = ''
  ;(window as any).RENDER_NUM--
})
// 接收目标点云回调函数
wsClient.addListener('objectListRec', (pc) => {
  // 是否异步更新画布: 框选模式下不更新画布,移动模式下更新
  if (pcControlStore.selMode !== 'move') {
    return
  }
  // 更新场景点云
  setScenePcObjDataByProto(pc, playerStore.curPlayIdx, playerStore.playSpeed)
  // 统计点云数据
  // regionStatStore.statFrameAction()
})

// 收到索引帧回调,设置索引帧数组&当前帧
wsClient.addListener('dbIndicesRec', (processData, name) => {
  playerStore.setProcessData(processData)
  playerStore.curPlayIdx = 0
  pcControlStore.pictureName = name ? name : ''
})

// 获取实时数据源成功的回调
wsClient.addListener('listerSucceed', (data) => {
  const options = (data || []).map((item) => ({
    value: item,
    label: item,
    checked: false,
  }))
  // todo
  pcControlStore.realTimeSource = options
})

// 订阅数据源成功回调
wsClient.addListener('subscribeSucceed', () => {
  pcControlStore.dataConnected = true
})
// 取消订阅数据源成功回调
wsClient.addListener('unsubscribeSucceed', () => {
  pcControlStore.dataConnected = false
  pcControlStore.selectDeviceValue = ''
})
wsClient.sendCmd('pushingData', {
  viewClientName: sessionStorage.getItem('viewClientName'),
  dataSourceName: pcControlStore.selectDeviceValue,
  dataType: pcControlStore.dataType,
})

export default wsClient

export const setWsClient = (url: string) => {
  wsClient.connect(url)
}
