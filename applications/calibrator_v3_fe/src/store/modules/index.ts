import { defineStore } from 'pinia'
import { store } from '@/store'
import { Index } from '@/store/types'

export const useIndexStore = defineStore('status', {
  state: (): Index => ({
    isSingle: false, // 是否是单机版
    configAreaVisible: true, // 是否展示侧边栏菜单
  }),
  getters: {},
  actions: {},
})

// Need to be used outside the setup
export function useIndexStoreWithout() {
  return useIndexStore(store)
}
