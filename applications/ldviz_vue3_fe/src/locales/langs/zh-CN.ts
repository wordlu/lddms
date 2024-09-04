import { genMessage } from '../helper'

const modules: Record<string, Record<string, object>> = import.meta.glob('./zh-CN/**/*.ts', {
  eager: true,
})

export default {
  ...genMessage(modules, 'zh-CN'),
}
