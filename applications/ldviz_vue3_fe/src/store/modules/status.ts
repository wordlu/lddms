import { defineStore } from 'pinia'
import { store } from '@/store'
import { Status } from '@/store/types/status'

export const useStatusStore = defineStore('status', {
  state: (): Status => ({
    msg: 'hello',
  }),
  getters: {},
  actions: {},
})

// Need to be used outside the setup
export function useStatusStoreWithout() {
  return useStatusStore(store)
}
