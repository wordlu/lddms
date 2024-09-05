import { defineStore } from 'pinia'
import { store } from '@/store'
// scene,
import {
  controls,
  pcSelector,
  polygonHelper,
  setDivSelectionHelperAbled,
} from '@/basic_data/scene_data'
// import { scenePcs, scenePcFieldInfos, setSelectPoints } from '@/basic_data/point_cloud'
import { PcControl } from '@/store/types/pc_control'
// import { usePointCloudStore } from '@/store/modules/point_cloud'

export const usePcControlStore = defineStore('PcControl', {
  state: (): PcControl => ({
    // 设置工具栏
    curPanelTab: 'ConfigSetting',
    // 点云操作模式: 移动&3种框选模式,默认移动模式
    selMode: 'move',
    // 方位角
    azimuthal: null,
    // 极角
    polar: null,
    // 棋盘格
    checkerboard: false,

    divHelperEnabled: false,
  }),
  getters: {},
  actions: {
    //选择模式下的辅助按钮
    setSelAssist(mode: string) {
      pcSelector?.setMode(mode)
    },
    // 改变选择模式
    setSelMode(mode: string) {
      if (!mode) return
      if (mode === 'polygon') {
        // 设置多边形选择器
        controls.enabled = false
        polygonHelper.setEnable(true)
      } else if (mode !== 'move') {
        // 框选模式:禁用控制器,使能选择器
        controls.enabled = false
        pcSelector?.setEnable(true)
        this.divHelperEnabled = true
        setDivSelectionHelperAbled(true)
      } else {
        // 移动模式:使能控制器,禁用选择器
        controls.enabled = true
        pcSelector?.setEnable(false)
        polygonHelper?.setEnable(false)
        this.divHelperEnabled = false
        setDivSelectionHelperAbled(false)
      }
      this.selMode = mode
    },
  },
})

// Need to be used outside the setup
export function usePcControlStoreWithout() {
  return usePcControlStore(store)
}
