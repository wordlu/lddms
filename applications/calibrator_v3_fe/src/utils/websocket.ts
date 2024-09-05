// @typescript-eslint/no-explicit-any: false

/**
 * @file 创建 websocket 类连接到后端。
 */
import { ElMessage } from 'element-plus'
import Emitter from './emitter'
import { ComMsg } from '@/basic_data/proto/com_msg'
import { image } from '@/basic_data/proto/image'
import { PointCloud as pcMsg } from '@/basic_data/proto/point_cloud'
import { DataBlockIndices as dbIndicesProto } from '@/basic_data/proto/data_block_idx'
import { ObjectList as ObjectListMsg } from '@/basic_data/proto/object_list'

// ws监听事件类型
interface EventMap {
  connected: () => void
  error: (error?: string) => void
  pbfFileOpened: () => void
  pbfFileClosed: () => void
  openFile: () => void
  closeFile: () => void
  pcDataRec: (status: { pc: Uint8Array }) => void
  nextFrame: () => void
  objectListRec: (status: { pc: Uint8Array }) => void
  dbIndicesRec: (processData: Date[], name?: string) => void
  getImgSrc: (data?: string, name?: string) => void
  listerSucceed: (data: string[]) => void
  getPathSucceed: (data: string[]) => void
  getVideoListSucceed: (data: string[]) => void
  subscribeSucceed: () => void
  unsubscribeSucceed: () => void
  startRecord: () => void
  stopRecord: () => void
  dataSourceClose: () => void
}

export default class WsClient {
  private ws: WebSocket | null = null
  emitter: any

  constructor() {
    this.emitter = Emitter
  }

  addListener<E extends keyof EventMap>(event: E, cb: EventMap[E]) {
    this.emitter.$off(event, cb)
    this.emitter.$on(event, cb)
  }

  removeListener<E extends keyof EventMap>(event: E, cb: EventMap[E]) {
    this.emitter.$off(event, cb)
  }

  connect(url: string) {
    this.ws = new WebSocket(url)
    this.ws.binaryType = 'arraybuffer'
    this.ws.onopen = () => {
      this.sendCmd('getConnectStatus', {})
    }
    this.ws.onmessage = (ev) => {
      const buf = new Uint8Array(ev.data)
      const recMsg = ComMsg.fromBinary(buf)
      // @ts-expect-error
      if (recMsg.msg === 'json') {
        // json 数据
        // @ts-expect-error
        const recData = JSON.parse(recMsg.strData)
        this.parseServerJson(recData)
        //错误处理
        if (recData.status == 700) {
          const message = recData.message
          ElMessage.error(message)
          this.emitter.$emit('dataSourceClose')
        }
      } else if (recMsg.msg === 'P') {
        // 点云数据
        this.parsePc(recMsg.binData)
      } else if (recMsg.msg === 'O') {
        //目标对象
        this.parseObjectList(recMsg.binData)
      } else if (recMsg.msg === 'I') {
        const base64Data = image.fromBinary(recMsg.binData)
        const imgUrl =
          'data:image/jpg;base64,' +
          base64Data.data.reduce((data, byte) => data + String.fromCharCode(byte), '')
        const name = base64Data.name.replace(/\//g, '')
        this.emitter.$emit('getImgSrc', imgUrl, name)
      } else if (recMsg.msg === 'END_FRAME') {
        const time = new Date().getTime().toString()
        sessionStorage.setItem(`endTime`, time)
        //每一帧请求的结束标识
        this.emitter.$emit('nextFrame')
      } else if (recMsg.msg === 'FI') {
        // 索引帧
        const dbIndices = dbIndicesProto.fromBinary(recMsg.binData)
        // 目前后端传上来的时间戳以 ns 为单位, 而 Date 构造函数中使用的是 ms
        const processData: any[] = []
        dbIndices.indices.forEach((item) => {
          processData.push(new Date(Number(item.timestamp / BigInt(1e6))))
        })
        //离线图片名字
        // const name =dbIndices.indices[0].name.replace(/\//g,'')
        // name参数离线文件图片播放时用---可能废弃
        this.emitter.$emit('dbIndicesRec', processData)
      } else {
        recMsg
      }
    }
    this.ws.onclose = () => {
      this.emitter.$on('close')
    }
    this.ws.onerror = () => {
      ElMessage.error('ws连接失败')
    }
  }

  // 断开连接
  disconnect() {
    if (this.ws) {
      this.ws.close()
    }
  }

  // 私有函数, 发送一个命令,
  // param 必须是 {string: string} 这样的字典. 可以为 {}.
  sendCmd(cmd: string, param: any) {
    const command = {
      type: 'command',
      cmd,
      ...param,
    }
    // websocket协议传输使用指定的格式,创建comMsg消息
    const payload = {
      msg: 'json',
      strData: JSON.stringify(command),
      binData: new Uint8Array(),
    }
    const comMsg = ComMsg.create(payload)
    // 转译成Uint8Array格式发送
    const sendMsg = ComMsg.toBinary(comMsg)
    this.ws?.send(sendMsg)
  }

  // 私有函数，解析服务器发送的 json 数据
  parseServerJson(data: any) {
    const type = data.type
    const status = data.status
    if (status === 400 && data.cmd === 'getConnectStatus') {
      // 错误请求
      const message = data.message
      this.emitter.$emit('error', message)
      return
    }

    if (type === 'commandResponse') {
      // 命令返回值
      const cmd = data.cmd
      // 状态不是200,则不成功,返回错误
      if (status !== 200) {
        if (cmd === 'setClientType') {
          this.disconnect()
        }
        return this.emitter.$emit('error', data.message)
      }

      switch (cmd) {
        // 获取连接状态命令
        case 'getConnectStatus':
          this.emitter.$emit('connected')
          break
        // 打开文件命令
        case 'openPbfFile':
          this.emitter.$emit('pbfFileOpened')
          break
        // 关闭文件命令
        case 'closePbfFile':
          this.emitter.$emit('pbfFileClosed')
          break
        // 获取客户端类型
        case 'setClientType':
          // this.emitter.$emit('allowClientPass')
          break
        // 获取数据源
        case 'listOnlineSources':
          this.emitter.$emit('listerSucceed', data.sources)
          break
        // 订阅数据源
        case 'subscribeOnlineSource':
          this.emitter.$emit('subscribeSucceed')
          break
        // 取消订阅数据源
        case 'unsubscribeOnlineSource':
          this.emitter.$emit('unsubscribeSucceed')
          break
        /**
         * 其他消息
         * 开始/停止录制: startRecord/stopRecord
         */
        default:
          this.emitter.$emit(cmd)
      }
    }
    if (type === 'command') {
      const cmd2 = data.cmd
      if (cmd2 === 'getPath') {
        //  获取路径
        if (status === 200) {
          this.emitter.$emit('getPathSucceed', data)
        } else {
          this.emitter.$emit('error', data.message)
        }
      }
      if (cmd2 === 'getVideoStreamUrls') {
        //  获取路径
        if (status === 200) {
          this.emitter.$emit('getVideoListSucceed', data)
        } else {
          this.emitter.$emit('error', data.message)
        }
      }
    }
  }

  // 私有函数，解析点云数据
  parsePc(data: Uint8Array) {
    const pc = pcMsg.fromBinary(data)
    this.emitter.$emit('pcDataRec', pc)
  }
  // 私有函数, 解析目标列表数据
  parseObjectList(data: Uint8Array) {
    const objectList = ObjectListMsg.fromBinary(data)
    this.emitter.$emit('objectListRec', objectList)
  }
}
