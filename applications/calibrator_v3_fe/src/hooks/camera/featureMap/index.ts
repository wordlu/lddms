import { ref, computed } from 'vue'

interface FeaturePoint {
  id: number
  name: string
  enabled?: boolean
  _3d: Array<number>
  _2d: Array<number>
}

let SET_ID = 0 // 记录特征点id

export function useFeaturePoints() {
  const manualPoints = ref<Array<FeaturePoint>>([]) // 记录手动添加的特征点
  const featurePoints = ref<Array<FeaturePoint>>([]) // 记录导入的特征点

  const current_page = ref<number>(1)
  const total_count = ref<number>(0)
  const page_size = ref<number>(8)

  // 页面上展示的特征点
  const visibleData = computed(() => {
    const _end = current_page.value * page_size.value
    const all_points = manualPoints.value.concat(featurePoints.value)
    total_count.value = all_points.length
    return all_points.slice(_end - page_size.value, _end)
  })

  // 手动添加一个特征点
  function setManualPoint(_3d, _2d) {
    SET_ID++
    manualPoints.value.unshift({
      id: SET_ID,
      name: '特征点' + SET_ID,
      enabled: true,
      _3d,
      _2d,
    })
  }

  // 导入特征点文件,设置特征点
  function setFeaturePoints(data: { world: any[]; image: any[]; error: any[] }) {
    const points = []
    const { world, image, error } = data
    for (let i = 0; i < world.length; i++) {
      points.unshift({
        id: SET_ID,
        name: '特征点' + SET_ID,
        enabled: true,
        _3d: world[i],
        _2d: image[i],
        error: (error[i][0] + error[i][1]).toFixed(3) / 2,
      })
      SET_ID++
    }
    featurePoints.value = points
    total_count.value = points.length
  }

  // 点击"计算"按钮之后,特征点误差赋值
  function setFeatureError(err_list) {
    let _index = 0
    manualPoints.value.forEach((item) => {
      if (item.enabled && err_list[_index]) {
        item.error = ((err_list[_index][0] + err_list[_index][1]) / 2).toFixed(3)
        _index++
      }
    })
    featurePoints.value.forEach((item) => {
      if (item.enabled && err_list[_index]) {
        item.error = ((err_list[_index][0] + err_list[_index][1]) / 2).toFixed(3)
        _index++
      }
    })
  }

  function deletePoint(index: number) {
    const mapLen = manualPoints.value.length
    if (index < mapLen) {
      manualPoints.value.splice(index, 1)
      return true
    } else {
      featurePoints.value.splice(index - mapLen, 1)
    }
  }

  // 删除所有数据
  function clearPoints() {
    manualPoints.value = []
    featurePoints.value = []
    total_count.value = 0
    current_page.value = 1
    SET_ID = 0
  }

  return {
    manualPoints,
    featurePoints,
    visibleData,
    current_page,
    page_size,
    total_count,
    setManualPoint,
    setFeaturePoints,
    setFeatureError,
    clearPoints,
    deletePoint,
  }
}
