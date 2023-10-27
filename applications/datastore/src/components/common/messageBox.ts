import { ElMessageBox } from 'element-plus'
import type { Action } from 'element-plus'

export function openMessageBox(title:string,message:string){
  ElMessageBox.alert(message, title, {
    // if you want to disable its autofocus
    // autofocus: false,
    confirmButtonText: '确定',
    callback: (action: Action) => {}
  })
}