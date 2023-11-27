import { ElMessageBox } from 'element-plus'
import type { Action } from 'element-plus'
import i18n from '@/lang'

export function openMessageBox(title:string,message:string){
  ElMessageBox.alert(message, title, {
    confirmButtonText:  i18n.global.t(`common['确认']`),
    callback: (action: Action) => {}
  })
}