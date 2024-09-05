<template>
  <div>
    <el-descriptions :column="1" border>
      <el-descriptions-item label="数据名称">
        {{ props.lidarName }}
      </el-descriptions-item>
      <!-- <el-descriptions-item label="可见性">
        <el-button type="primary" size="small" :disabled="props.lidarName === ''"
          >隐藏选择</el-button
        >
        <el-button type="primary" size="small" :disabled="props.lidarName === ''"
          >隐藏未选择</el-button
        >
        <el-button type="primary" size="small" :disabled="props.lidarName === ''"
          >显示所有</el-button
        >
      </el-descriptions-item> -->
      <!-- <el-descriptions-item label="地面点">
        <el-button
          type="primary"
          size="small"
          :disabled="props.lidarName === ''"
          @click="handleSetGround"
          >设置地面点</el-button
        >
        <el-button type="primary" size="small" :disabled="props.lidarName === ''"
          >清除地面点</el-button
        >
        <el-button type="primary" size="small" :disabled="props.lidarName === ''"
          >显示地面点</el-button
        >
        <el-button type="primary" size="small" :disabled="props.lidarName === ''"
          >隐藏地面点</el-button
        >
      </el-descriptions-item> -->
      <el-descriptions-item :label="t('lidar.targetDetection')">
        <div>
          <el-button @click="handleAddTarget">
            {{ t('lidar.addTarget') }}
          </el-button>
          <el-button @click="handleUploadTargets">
            {{ t('lidar.uploadTarget') }}
          </el-button>
        </div>
        <div>
          <el-table :data="caliData.targetTable" style="width: 100%">
            <el-table-column type="index" :index="indexMethod" />
            <el-table-column :label="t('lidar.visible')" align="center">
              <template #default="scope">
                <el-button circle @click="updateVisible(scope.$index, scope.row)">
                  <Icon
                    :icon="
                      scope.row.visible
                        ? 'clarity:eye-show-line'
                        : 'icon-park-outline:preview-close'
                    "
                /></el-button>
              </template>
            </el-table-column>
            <el-table-column prop="xAve" :label="t('lidar.xAve')"></el-table-column>
            <el-table-column prop="yAve" :label="t('lidar.yAve')"></el-table-column>
            <el-table-column prop="zAve" :label="t('lidar.zAve')"></el-table-column>
            <el-table-column :label="t('lidar.operation')" width="120">
              <template #default="scope">
                <el-button link type="primary" size="small" @click="targetDelete(scope.$index)">{{
                  t('camera.delete')
                }}</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-descriptions-item>
      <el-descriptions-item :label="t('common.finish')">
        <el-button type="primary" plain size="small" @click="handleFinish">{{
          t('common.finish')
        }}</el-button>
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>
<script setup lang="ts">
import { Icon } from '@iconify/vue'

import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  postSetSourceGround,
  postSetObjectGround,
  uploadSourceTargetsIdx,
  uploadDestTargetsIdx,
} from '@/api_v1/data_source'
import { pcSelector, setSceneGround, removeTarget, addSceneTarget } from '@/basic_data/scene_data'

import { useLidarModule } from '@/store/modules/lidar_module'
import { ElMessage } from 'element-plus'
const lidarStore = useLidarModule()
const { t } = useI18n()
//
const props = defineProps({
  // 雷达名称
  lidarName: {
    type: String,
    default: '',
  },
  // 地面板状态
  groudState: {
    type: Boolean,
    default: false,
  },
  lidarType: {
    type: String,
    default: '',
  },
})
// 传递给父组件的方法
const emits = defineEmits<{
  (e: 'finish', type: string, name: string): void
}>()
// 定义缓存数据
const caliData = reactive({
  groundIdx: new Set(),
  groundState: false,
  groundRes: {
    error: 0,
    inlierNum: 0,
    outlierNum: 0,
    centroid: 0,
    norm: 0,
  },
  targetTable: [] as any[],
  targetState: false,
})
//
// index
const indexMethod = (index: number) => {
  return index
}
//设置目标可见性
const updateVisible = (index: number, row: any) => {
  const flag = !row.visible
  caliData.targetTable[index].visible = flag
  if (flag) {
    addSceneTarget(caliData.targetTable[index].result)
  } else {
    removeTarget(index)
  }
}
//删除目标
const targetDelete = (index: number) => {
  if (caliData.targetTable[index].result.length) {
    removeTarget(index)
  }
  caliData.targetTable = caliData.targetTable.splice(index, 1)
}
// 添加数据
const handleAddTarget = () => {
  const selIdx = pcSelector?.selIdx
  // const res: any = pcSelector?.selIdxPoint()
  if (selIdx?.size == 0) {
    ElMessage.error(`please select first`)
    return
  }
  const meanValue = lidarStore.preCalculateSelect()
  caliData.targetTable.push({
    idx: selIdx,
    visible: true,
    result: [],
    xAve: meanValue.x.toFixed(5),
    yAve: meanValue.y.toFixed(5),
    zAve: meanValue.z.toFixed(5),
  })
  // 清空选区
  pcSelector?.clearSelection()
}
// 上传数据
const handleUploadTargets = () => {
  ElMessage.success('上传成功')
}
// const handleUploadTargets = async () => {
//   removeTarget()
//   const params = caliData.targetTable.map((item) => [...item.idx])
//   let res: any
//   if (props.lidarType === 'source') {
//     res = await uploadSourceTargetsIdx(params)
//   } else if (props.lidarType === 'dest') {
//     res = await uploadDestTargetsIdx(params)
//   }
//   if (res.status === 200 || res.status === 201) {
//     caliData.targetTable.forEach((val: any, idx: number) => {
//       const curData = res.data[idx]
//       val.result = [planeParamsCvt(curData[0]), planeParamsCvt(curData[1])]
//     })
//     // 更新画布
//     caliData.targetTable.forEach((val) => {
//       addSceneTarget(val.result)
//     })
//     // 更新目标板状态
//     caliData.targetState = true
//   } else {
//     ElMessage.error(res.msg)
//     return
//   }
// }
// 完成
const handleFinish = () => {
  emits('finish', props.lidarType, props.lidarName)
}
/**
 * 将后端获取的平面参数转成前端的数据格式.
 * @param {Ojbect} bePlane 后端获取的平面参数.
 */
const planeParamsCvt = (bePlane: any) => {
  return {
    error: bePlane.error,
    inlierNum: bePlane.inlier_points_num,
    outlierNum: bePlane.outlier_points_num,
    centroid: bePlane.center,
    norm: bePlane.norm,
  }
}
// 设置地面点
const handleSetGround = async () => {
  if (!props.lidarType) return
  const selIdx = pcSelector!.selIdx
  // 清空选区
  pcSelector?.clearSelection()
  let res: any
  if (props.lidarType === 'source') {
    res = await postSetSourceGround(selIdx)
  } else if (props.lidarType === 'dest') {
    res = await postSetObjectGround(selIdx)
  }
  updateRes(res, selIdx)
}
const updateRes = (res: any, selIdx: any) => {
  if (res?.status === 200 || res?.status) {
    // 创建
    caliData.groundIdx = selIdx
    caliData.groundRes = planeParamsCvt(res.data)
    caliData.groundState = true
    ElMessage.success(
      `inlier number:: ${res.data.inlier_points_num}, outlier number: ${res.data.outlier_points_num}`
    )
    // 更新画布
    setSceneGround({
      centroid: res.data.center,
      norm: res.data.norm,
      xLen: 10,
      yLen: 10,
    })
  } else {
    ElMessage.error(res.msg)
    return
  }
}

// 更新数据源
const setPcCloud = () => {
  if (props.lidarName === '') return
  lidarStore.setLidarNeedCali([props.lidarName], true)
}

defineExpose({ setPcCloud })
</script>
