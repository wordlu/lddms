<template>
  <div>
    <el-descriptions :column="1" border>
      <el-descriptions-item :label="t('common.data')">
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
      <el-descriptions-item :label="t('lidar.groundPoints')">
        <el-button
          type="primary"
          size="small"
          :disabled="props.lidarName === ''"
          @click="handleSetGround"
          >{{ t('lidar.setPoints') }}</el-button
        >
        <el-button
          type="primary"
          size="small"
          :disabled="props.lidarName === ''"
          @click="resetGroundPointsClick"
          >{{ t('lidar.resetPoints') }}</el-button
        >
        <el-button
          type="primary"
          size="small"
          :disabled="props.lidarName === '' || !caliData.groundState"
          @click="togglePlaneVisible(true)"
          >{{ t('lidar.show') }}</el-button
        >
        <el-button
          type="primary"
          size="small"
          :disabled="props.lidarName === '' || !caliData.groundState"
          @click="togglePlaneVisible(false)"
          >{{ t('lidar.hide') }}</el-button
        >
      </el-descriptions-item>
      <el-descriptions-item :label="t('lidar.targetDetection')">
        <div>
          <el-button
            :disabled="props.lidarName === '' || !caliData.groundState"
            @click="handleAddTarget">
            {{ t('lidar.addTarget') }}
          </el-button>
          <el-button :disabled="handleUploadTargetsState" @click="handleUploadTargets">
            {{ t('lidar.uploadTarget') }}
          </el-button>
        </div>
        <div>
          <el-table :data="caliData.targetTable" style="width: 100%">
            <el-table-column type="index" :index="indexMethod" />
            <el-table-column :label="t('radar.visible')" align="center">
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
            <el-table-column :label="t('radar.operation')" width="120">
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
        <el-button
          type="primary"
          :disabled="handleFinishState"
          plain
          size="small"
          @click="handleFinish"
          >{{ t('common.finish') }}</el-button
        >
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>
<script setup lang="ts">
import { Icon } from '@iconify/vue'

import { reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  postSetSourceGround,
  postSetObjectGround,
  uploadSourceTargetsIdx,
  uploadDestTargetsIdx,
} from '@/api_v1/data_source'
import {
  pcSelector,
  setSceneGround,
  removeTarget,
  addSceneTarget,
  clearPlane,
  setTargetVisible,
} from '@/basic_data/scene_data'

import { useLidarModule } from '@/store/modules/lidar_module'
import { ElMessage } from 'element-plus'

const handleUploadTargetsState = computed(() => {
  // if (!caliData.targetTable.length) return true
  const targetTableDisabled = !caliData.targetTable.length
  return targetTableDisabled || !props.lidarName || !caliData.groundState
})

const handleFinishState = computed(() => {
  if (!caliData.targetTable.length) return true
  const targetTableDisabled = caliData.targetTable.some((item) => !item.result.length)
  return targetTableDisabled || !props.lidarName || !caliData.groundState || !caliData.targetState
})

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

const resetGroundPointsClick = () => {
  caliData.groundIdx = new Set()
  caliData.groundRes = {
    error: 0,
    inlierNum: 0,
    outlierNum: 0,
    centroid: 0,
    norm: 0,
  }
  caliData.groundState = false
  clearPlane()
}

const togglePlaneVisible = (vis: boolean) => {
  clearPlane()
  if (vis) {
    // 更新画布
    setSceneGround({
      centroid: caliData.groundRes.centroid,
      norm: caliData.groundRes.norm,
      xLen: 10,
      yLen: 10,
    })
  }
  // togglePlaneVisible(vis)
  // LidarAlignAndCaliStore.toggleTargetCaliPlaneVisible(vis)
}
//
// index
const indexMethod = (index: number) => {
  return index
}
//设置目标可见性
const updateVisible = (index: number, row: any) => {
  const flag = !row.visible
  caliData.targetTable[index].visible = flag
  setTargetVisible(index, flag)
  // if (flag) {
  //   addSceneTarget(caliData.targetTable[index].result)
  // } else {
  //   removeTarget(index)
  // }
}
// 同步创建多个目标点
const createTableTargets = () => {
  if (!caliData.targetTable.length) return
  caliData.targetTable.forEach((item: any) => {
    if (Array.isArray(item.result) && item.result.length) {
      addSceneTarget(item.result)
    }
  })
}

//删除目标
const targetDelete = (index: number) => {
  if (caliData.targetTable[index].result.length) {
    removeTarget(index)
  }
  // caliData.targetTable.splice(index, 1)
  caliData.targetTable = caliData.targetTable.filter((item, idx) => {
    return idx !== index
  })
  caliData.targetState = false
}
// 添加数据
const handleAddTarget = () => {
  const selIdx = pcSelector?.selIdx
  if (selIdx?.size == 0) {
    ElMessage.error(`please select first`)
    return
  }
  caliData.targetTable.push({
    idx: selIdx,
    visible: true,
    result: [],
  })
  // 清空选区
  pcSelector?.clearSelection()
}
// 上传数据
const handleUploadTargets = async () => {
  removeTarget()
  const params = caliData.targetTable.map((item) => [...item.idx])
  let res: any
  if (props.lidarType === 'source') {
    res = await uploadSourceTargetsIdx(params)
  } else if (props.lidarType === 'dest') {
    res = await uploadDestTargetsIdx(params)
  }
  if (res.status === 200 || res.status === 201) {
    caliData.targetTable.forEach((val: any, idx: number) => {
      const curData = res.data[idx]
      val.result = [planeParamsCvt(curData[0]), planeParamsCvt(curData[1])]
    })
    // 更新画布
    caliData.targetTable.forEach((val) => {
      addSceneTarget(val.result)
    })
    // 更新目标板状态
    caliData.targetState = true
  } else {
    caliData.targetState = false
    ElMessage.error(res.msg)
    return
  }
}
// 完成
const handleFinish = () => {
  emits('finish', props.lidarType, props.lidarName)
  // caliData.targetState = false
  // caliData.groundState = false
  // removeTarget()
  // clearPlane()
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
    caliData.groundIdx = new Set()
    caliData.groundState = false
    caliData.groundRes = {
      error: 0,
      inlierNum: 0,
      outlierNum: 0,
      centroid: 0,
      norm: 0,
    }
    return
  }
}

// 更新数据源
const setPcCloud = () => {
  if (props.lidarName === '') return
  lidarStore.setLidarNeedCali([props.lidarName], true)
}

const resetAllData = () => {
  caliData.groundIdx = new Set()
  caliData.groundState = false
  caliData.groundRes = {
    error: 0,
    inlierNum: 0,
    outlierNum: 0,
    centroid: 0,
    norm: 0,
  }
  caliData.targetTable = [] as any[]
  caliData.targetState = false
}

defineExpose({ setPcCloud, createTableTargets, togglePlaneVisible, resetAllData })
</script>
