import { defineStore } from 'pinia'
import { store } from '@/store'
import wsClient from '@/basic_data/web_socket'
import { PlayerType } from '@/store/types/pc_player'

// 每一帧之间的平均间隔,用来计算倍速播放的延迟时间
let intervalTime = 0
let timer: any = null

export const usePlayerStore = defineStore('player', {
  state: (): PlayerType => ({
    // 播放进度条(时间数组)
    processData: [],
    // 当前播放的帧索引
    curPlayIdx: 0,
    // 是否正在播放
    isPlay: false,
    // 点云播放速度
    playSpeed: 1,
    // 是否自动播放
    autoPlay: false,
    // 是否循环播放
    loopPlay: true,
  }),
  getters: {
    // 当前点云的总帧数,从0开始
    totalFrameNum: (state) => {
      return state.processData.length - 1
    },
  },
  actions: {
    // 设置进度条时间数据
    setProcessData(dateList: Date[]) {
      this.processData = dateList
      intervalTime =
        (dateList[dateList.length - 1].getTime() - dateList[0].getTime()) / dateList.length
    },
    // 设置当前播放的索引帧
    setCurPlayIdx(index: number) {
      this.curPlayIdx = index
    },
    // 获取下一帧的index
    getNextPlayIdx() {
      // 如果不存在进度条时间戳数组,则直接返回
      if (this.processData.length === 0) {
        return -1
      }
      // 如果播放值最后一帧且不是循环播放,暂停在最后一帧
      if (this.curPlayIdx >= this.processData.length - this.playSpeed && !this.loopPlay) {
        this.setCurPlayIdx(this.processData.length - 1)
        this.isPlay = false
        return -1
      }
      // 否则获取下一帧数据,如果时最后一帧,则循环播放第一帧
      // let nextIdx = this.curPlayIdx + 1
      let nextIdx = this.curPlayIdx + this.playSpeed
      //todo error
      if (nextIdx >= this.processData.length) {
        nextIdx = 0
      }
      return nextIdx
    },
    // 获取上一帧的index
    getPrevPlayIdx() {
      if (this.processData.length === 0) {
        return -1
      }
      // 如果播放至第一帧了且不是循环播放,则暂停在第一帧
      if (this.curPlayIdx <= 0 && !this.loopPlay) {
        this.setCurPlayIdx(0)
        return -1
      }
      // 循环播放至第一帧则跳转至最后一帧播放
      let prevIdx = this.curPlayIdx - 1
      if (prevIdx < 0) {
        prevIdx = this.processData.length - 1
      }
      return prevIdx
    },
    // 获取下一帧数据
    getNextAction() {
      const nextIdx = this.getNextPlayIdx()
      if (nextIdx < 0) {
        return
      }
      // if (nextIdx !== this.processData.length - 1) {
      //   const time = new Date().getTime().toString()
      //   sessionStorage.setItem(`startTime`, time)
      // }
      this.getTargetAction(nextIdx)
    },
    // 获取上一帧的数据
    getPrevAction() {
      const prevIdx = this.getPrevPlayIdx()
      if (prevIdx < 0) {
        return
      }
      this.getTargetAction(prevIdx)
    },
    // 获取指定帧对应的点云
    getTargetAction(curIdx: number, reset?: boolean) {
      const last = sessionStorage.getItem(`startTime`) ? sessionStorage.getItem(`startTime`) : 0
      const curr = sessionStorage.getItem(`endTime`) ? sessionStorage.getItem(`endTime`) : 0
      if (reset) {
        sessionStorage.setItem('startTime', '0')
        sessionStorage.setItem('endTime', '0')
      }
      if (this.curPlayIdx !== curIdx) {
        this.curPlayIdx = curIdx
      }
      let space = 0
      space = Number(curr) - Number(last)
      //补时差
      space = intervalTime - space > 0 ? intervalTime - space : 0
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(() => {
        const time = new Date().getTime().toString()
        sessionStorage.setItem(`startTime`, time)
        wsClient.sendCmd('getPcByIndex', { index: curIdx })
      }, space)
    },
    // 清空播放相关数据
    clearData() {
      this.processData = []
      this.curPlayIdx = 0
      this.isPlay = false
    },
  },
})

// Need to be used outside the setup
export function usePlayerStoreWithout() {
  return usePlayerStore(store)
}
