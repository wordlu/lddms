import { genMessage } from '../helper'

const modules: Record<string, Record<string, object>> = import.meta.glob('./en/**/*.ts', {
  eager: true,
})

export default {
  ...genMessage(modules, 'en'),
}
