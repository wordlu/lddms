import { defineStore } from 'pinia'
import { store } from '@/store'
import { scene, controls, pcSelector, switchSceneAxis } from '@/basic_data/scene_data'
import { scenePcs, scenePcFieldInfos, setSelectPoints } from '@/basic_data/point_cloud'
import { sceneObjectListArray, setScenePcObjDataByProto } from '@/basic_data/object_cloud'
import { PcControl } from '@/store/types/pc_control'
import { usePointCloudStore } from '@/store/modules/point_cloud'
import { usePlayerStore } from '@/store/modules/pc_player'
import { useRegionStatStore } from '@/store/modules/region_stat'
import WsClient from '@/basic_data/web_socket'

export const usePcControlStore = defineStore('PcControl', {
  state: (): PcControl => ({
    wsConnected: false, // ws是否连接
    dataSourceError: false, //数据源断开
    ip: '', // ws&http请求的ip和port
    port: 0,
    // 点云数据来源,是否是实时模式: true-实时模式|false-文件模式
    isRealTime: true,
    // 打开文件的路径值
    filePath: '',
    fileOpened: false,
    // 实时数据源
    realTimeSource: [],
    // 选中实时数据源的值,为空时表示未订阅数据,不为空表示正在订阅数据源
    selectDeviceValue: '',
    //实时数据源 点云开关  控制点云发送
    dataType: '',
    // 实时数据源是否连接
    dataConnected: false,
    //视频
    videoShow: false,
    videoUrl: '',
    //融合服务视频
    fusionVideoName: '',
    //图片
    pictureShow: false,
    pictureSrc: '',
    pictureName: '',
    // 当前选中的控制面板,默认属性查看,为统计分析时禁用数据切换按钮
    //默认面板为配置
    curPanelTab: 'ConfigSetting',
    // 点云操作模式: 移动&3种框选模式,默认移动模式
    selMode: 'move',
    // 方位角
    azimuthal: null,
    // 极角
    polar: null,
    // 棋盘格
    checkerboard: false,
  }),
  getters: {
    // 是否禁用数据来源切换按钮,当打开文件或者开始订阅数据源时禁用
    switchDisabled: (state) => {
      return state.dataConnected || state.fileOpened
    },
    // 是否展示播放器控制器: 实时模式下不展示,单帧点云(pcd&csv)不展示
    showPlayerBar: (state) => {
      if (state.isRealTime) return false // 实时模式下不展示
      if (!state.filePath) return false // 文件模式,不存在点云不展示
      if (state.selMode !== 'move') return false // 框选模式下不展示
      return true
    },
  },
  actions: {
    setCheckerboard(value: boolean) {
      this.checkerboard = value
      switchSceneAxis(value)
    },
    //设置实时数据源是mec还是融合服务
    setSelectDeviceValue(name: string) {
      this.selectDeviceValue = name
    },
    setDataType(name: string) {
      this.dataType = name
    },
    //选择模式下的辅助按钮
    setSelAssist(mode: string) {
      pcSelector?.setMode(mode)
    },
    // 改变选择模式
    setSelMode(mode: string) {
      if (!mode) return
      if (mode !== 'move') {
        // 框选模式:禁用控制器,使能选择器
        controls.enabled = false
        pcSelector?.setEnable(true)
      } else {
        // 移动模式:使能控制器,禁用选择器
        controls.enabled = true
        pcSelector?.setEnable(false)
      }
      this.selMode = mode
    },
    //对象点云删除
    deleteSceneObjPoint() {
      setScenePcObjDataByProto({ name: 'ld_object_lists', objects: [] })
      sceneObjectListArray.splice(0, sceneObjectListArray.length)
    },
    //移除指定 的点云数据
    deleteScenePoint(name?: string) {
      let curPointIdx = -1
      const pcStore = usePointCloudStore()
      // 存在名称时,删除指定点云
      if (name) {
        curPointIdx = scenePcs.findIndex((item) => item.name === name)
      } else {
        // 不存在名称时,删除当前点云
        curPointIdx = pcStore.curPointIdx
      }
      if (curPointIdx > -1) {
        // 从场景中移除指定点云
        scene.remove(scenePcs[curPointIdx])
        scenePcs.splice(curPointIdx, 1)
        // 移除点云的属性表头
        scenePcFieldInfos.splice(curPointIdx, 1)
        //todo 移除选中的点云数据 []
        setSelectPoints()
        pcSelector?.clearSelection()
        // 移除单帧点云统计信息
        usePointCloudStore().resetSelInfo()
        pcStore.curPointIdx = -1
      }
    },

    // 关闭文件
    closeFile() {
      // 发送关闭文件命令 & 设置文件打开标识
      WsClient.sendCmd('closePbfFile', {})
      WsClient.sendCmd('closeFile', {})
      this.fileOpened = false
      this.filePath = ''
      this.selMode = 'move'
      this.pictureSrc = ''
      this.pictureShow = false
      this.pictureName = ''
      // 删除当前点云
      this.deleteScenePoint()
      //todo 删除目标框
      this.deleteSceneObjPoint()
      // 置空播放数据
      usePlayerStore().clearData()
      // 置空选择框
      useRegionStatStore().clearData()
    },
    // 断开数据源连接,如果指定了sourceName,取消指定设备
    closeDataSource(sourceName?: string) {
      if (this.dataConnected) {
        WsClient.sendCmd('unsubscribeOnlineSource', {
          viewClientName: sessionStorage.getItem('viewClientName'),
          dataSourceName: sourceName || this.selectDeviceValue,
          type: 'command',
        })
      }
    },
    //关闭实时点云
    closeRealPoint() {
      this.selMode = 'move'
      // 删除当前点云
      this.deleteScenePoint()
      //todo 删除目标点云
      this.deleteSceneObjPoint()
      // 置空播放数据
      usePlayerStore().clearData()
      // 置空选择框
      useRegionStatStore().clearData()
    },
    //实时数据订阅类型
    setConnectDataAction(connectData: boolean) {
      if (connectData) {
        WsClient.sendCmd('pushingData', {
          viewClientName: sessionStorage.getItem('viewClientName'),
          dataSourceName: this.selectDeviceValue,
          dataType: this.dataType,
        })
      } else {
        WsClient.sendCmd('unpushingData', {
          viewClientName: sessionStorage.getItem('viewClientName'),
          dataSourceName: this.selectDeviceValue,
          dataType: this.dataType,
        })
        this.setDataType('')
        this.closeRealPoint()
      }
    },
    // 订阅指定数据源
    // subscribeSource(sourceName?: string) {
    //   WsClient.sendCmd('subscribeOnlineSource', {
    //     viewClientName: sessionStorage.getItem('viewClientName'),
    //     dataSourceName: sourceName || this.selectDeviceValue,
    //   })
    //   this.setConnectDataAction(true)

    //   // 赋值
    //   if (this.pictureShow && this.fusionVideoName) {
    //     // mec url字段没要求 融合服务器url需要对应的value值
    //     WsClient.sendCmd('getImage', {
    //       viewClientName: sessionStorage.getItem('viewClientName'),
    //       dataSourceName: this.selectDeviceValue,
    //       stream: {
    //         id: window.fusionVideoId,
    //         url: this.fusionVideoName,
    //       },
    //       type: 'command',
    //     })
    //   }
    // },
  },
})

// Need to be used outside the setup
export function usePcControlStoreWithout() {
  return usePcControlStore(store)
}
