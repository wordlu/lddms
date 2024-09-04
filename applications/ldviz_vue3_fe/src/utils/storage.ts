export const getStorage = (itemName: string) => {
  let storage
  try {
    storage = JSON.parse(localStorage.getItem(itemName) || '{}')
  } catch {
    storage = {}
  }
  // 设置默认值:固定颜色自动赋色
  if (storage.isFixColor === undefined) storage.isFixColor = true
  if (storage.autoColorRange === undefined) storage.autoColorRange = true
  return storage
}

export const setStorageItems = (itemName: string, data: any) => {
  localStorage.setItem(itemName, data)
}
