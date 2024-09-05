<template>
  <div class="pl-4">
    <PcController ref="pcConRef" :is-polygon="true"></PcController>
  </div>
  <div class="pt-4 pb-4 pl-4">
    <el-button :disabled="csvNames.length > 0" @click="handleUploadCsv">
      {{ t('roi.loadCsvFile') }}
    </el-button>
    <el-button :disabled="!csvNames.length" @click="handleUploadResult">
      {{ t('lidar.loadResult') }}
    </el-button>
    <el-button :disabled="csvNames.length === 0" @click="handleRemoveCsv">
      {{ t('roi.deleteCsvFile') }}
    </el-button>
    <el-button class="ml-2" @click="exportDataVisible">{{ t('roi.exportAreas') }}</el-button>

    <!-- 默认颜色 -->
    <div class="pt-4">
      <el-text type="warning">{{ t('roi.default_value_color_text') }}</el-text>
      <span class="ml-4">
        <el-color-picker :model-value="defaultColorRef" @change="handleAreaChangeColor" />
      </span>
    </div>
    <!-- 不在任意范围内的点是否参与计算 -->
    <div>
      <el-text type="warning">{{ t('roi.default_value_text') }}</el-text>
      <el-switch v-model="areaCalRef" class="ml-4" @change="handleAreaCalChange"></el-switch>
    </div>
    <!--球体半径调整-->
    <div class="pt-2">
      <el-text type="warning">{{ t('roi.vertice_rad') }}</el-text>
      <el-input-number
        v-model="verticeRadRef"
        size="small"
        class="ml-4 mr-6"
        controls-position="right"
        :min="0.01"
        :max="10"
        :step="0.1"
        @change="handleAllGroundProps($event, 'roiDotRad')" />
      <!-- 顶点透明度调整 -->
      <el-text type="warning" class="mr-2">{{ t('roi.vertice_opc') }}</el-text>
      <el-input-number
        v-model="verticeOpcRef"
        size="small"
        class="ml-4"
        controls-position="right"
        :min="0.1"
        :max="1"
        :step="0.1"
        @change="handleAllGroundProps($event, 'roiDotOpc')" />
    </div>
    <div class="pt-2 flex">
      <el-text type="warning" class="mr-4">{{ t('common.pointOutRoi') }}</el-text>
      <Icon v-if="!hidePoint" icon="mdi:eye-off" class="icon ml-4" @click="handleHidePoint(true)" />
      <Icon v-else-if="inHiding" icon="mdi:eye-off" class="icon ml-4" style="color: gray" />
      <Icon v-else icon="mdi:eye" class="icon ml-4" @click="handleHidePoint(false)" />
    </div>
  </div>
  <uploadSourceItem
    ref="uploadSourceItemRef"
    :visible="uploadSourceItemVisibleRef"
    :colorPickerVisible="false"
    :colorPropFlag="true"
    @cancel="handleCancelSourceItem"
    @confirm-form="handleAddSourceItem"></uploadSourceItem>
  <el-table :data="areaList" border row-key="area_name" :expand-row-keys="expandRowKeys">
    <!-- 四个顶点 -->
    <el-table-column type="expand">
      <template #default="props">
        <div
          v-for="(child, index) in props.row.points"
          :key="index"
          :index="index"
          class="flex-1 mt-2">
          <el-input-number
            v-model="child.x"
            size="small"
            class="ml-4"
            controls-position="right"
            :step="0.01"
            @change="handleChangePos($event, props.row)" />
          <span class="label-span ml-4"></span>
          <el-input-number
            v-model="child.y"
            size="small"
            controls-position="right"
            :step="0.01"
            @change="handleChangePos($event, props.row)" />
        </div>
        <div class="flex-1 mt-2">
          <span class="label-span ml-4">
            {{ t('roi.zone_opc') }}
          </span>
          <span class="label-span ml-4"></span>
          <el-input-number
            v-model="props.row.zoneOpc"
            size="small"
            controls-position="right"
            :min="0.1"
            :max="1"
            :step="0.1"
            @change="handleChangeColorOrOpc($event, 'roiAreaOpc', props.row)" />
        </div>
        <div class="flex-1 mt-2">
          <span class="label-span ml-4">
            {{ t('roi.vertice_color') }}
          </span>
          <span class="label-span ml-4"></span>
          <el-color-picker
            v-model="props.row.dotColor"
            size="small"
            @change="handleChangeColorOrOpc($event, 'roiDotColor', props.row)" />
        </div>
      </template>
    </el-table-column>
    <el-table-column prop="area_name" :label="t('lidar.name')"></el-table-column>
    <!-- 平面的颜色 -->
    <el-table-column :label="t('roi.zone_color')" align="center">
      <template #default="scope">
        <el-color-picker
          v-model="scope.row.zoneColor"
          size="small"
          @change="handleChangeColorOrOpc($event, 'roiAreaColor', scope.row)" />
      </template>
    </el-table-column>
    <el-table-column :label="t('roi.cal')" align="center">
      <template #default="scope">
        <el-switch
          v-model="scope.row.area_included"
          @change="(val:boolean)=>handleSwitchChangeIncluded(val,scope.row)"></el-switch>
      </template>
    </el-table-column>
    <!-- 操作 -->
    <el-table-column :label="t('camera.operation')">
      <template #default="scope">
        <el-button @click="handleRemoveItem(scope.row)">
          <Icon icon="fluent:delete-16-regular" />
        </el-button>
      </template>
    </el-table-column>
  </el-table>
  <download_file
    ref="downLoadRef"
    file-name="roi_area"
    @update-download-value="exportData"></download_file>
  <UploadFileDialog
    ref="uploadFileDialogRef"
    :title="t('lidar.loadResult')"
    accept-file-type=".yaml"
    :file-num-limit="1"
    :dialogVisible="resultData.dialogVisible"
    :progressVal="resultData.progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></UploadFileDialog>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import PcController from '@/components/pc_contorl/pcControllerNoTab.vue'
import { Icon } from '@iconify/vue'
import { useI18n } from 'vue-i18n'
import {
  removeScenePcData,
  setScenePcDataByProto,
  scenePcs,
  removeAllPc,
} from '@/basic_data/point_cloud'
import {
  createRoiAreaItem,
  removeAllRoiArea,
  changeGroundProps,
  removeGround,
  changeAllGroundProps,
} from '@/basic_data/roi_area'
import { pcSelector, polygonHelper } from '@/basic_data/scene_data'
import { ElMessage } from 'element-plus'
import { csvToArray, exportYamlFile, findValue, getRandomMaxColor, readFileAsync } from '@/utils'
import { readFile } from '@/utils/fileReader'
import yaml from 'js-yaml'
import { pcdLoadFunc } from '@/basic_data/scene_data'
import { matrix4ToTf } from '@/utils/threeControl'
import uploadSourceItem from '@/components/lidar/components/uploadSourceItem.vue'
import UploadFileDialog from '@/components/camera_cali/components/uploadFileDialog.vue'

import type { UploadFile } from 'element-plus'
import emitt from '@/utils/eventBus'
import { convexHull, Point as v2Point } from '@/utils/algo'
import { pointRegionChecker } from '@/utils/pointInQuad'
import download_file from './download_file.vue'
import { downloadFile } from '@/utils/download'

const { t } = useI18n()
const resultData = reactive({
  // 上传组件展示状态
  dialogVisible: false,
  // 上传进度
  progressVal: 0,
})
const expandRowKeys = ref<string[]>([]) // 列表展开行的集合
const csvNames = ref<Array<string>>([])
const pcConRef = ref()
const uploadSourceItemVisibleRef = ref<boolean>(false)
const uploadFileDialogRef = ref()
const uploadSourceItemRef = ref()
const defaultColorRef = ref<string>('#F52505')
const verticeRadRef = ref<number>(0.1)
const verticeOpcRef = ref<number>(0.3)
const downLoadRef = ref()
const hidePoint = ref<boolean>(false) // 是否隐藏划定ROI范围外的点云
const inHiding = ref<boolean>(false) // 记录是否正在执行隐藏过程，如果点云很大且ROI很多，隐藏过程会比较耗时

interface AreaTableItem {
  roiId: string
  points: v2Point[]
  area_name: string
  zoneColor: string
  zoneOpc: number
  dotRadius: number
  dotColor: string
  dotOpc: number
  area_included: boolean
}

const areaList = ref<AreaTableItem[]>([])

const updateAllLoadResult = (result: any) => {
  areaList.value = []
  removeAllRoiArea()
  const { roi_areas, viz_config, default_included_value } = result
  defaultColorRef.value = viz_config.default_color
  verticeRadRef.value = viz_config.area_points_radius
  verticeOpcRef.value = viz_config.area_point_material_opacity
  areaCalRef.value = default_included_value
  roi_areas.forEach((item: any) => {
    const { area_points_positions: tempPoints, viz_config: config, area_name, area_included } = item
    const v2Points: v2Point[] = []
    tempPoints.forEach((tempItem: any) => {
      v2Points.push({
        x: tempItem[0],
        y: tempItem[1],
      })
    })
    const vizConfig = {
      zoneColor: config.area_included_color,
      zoneOpc: config.area_material_opacity,
      dotRadius: viz_config.area_points_radius,
      dotColor: config.area_point_material_color,
      dotOpc: viz_config.area_point_material_opacity,
    }
    updateNewRoiViz(area_name, v2Points, vizConfig, area_included)
  })

  timeOutCal()
}
const handleUploadFileList = async (fileList: UploadFile[]) => {
  if (!fileList.length || !fileList[0].raw) return
  console.log('fileList', fileList)
  if (fileList[0].name.includes('yaml')) {
    const resStr = await readFile(fileList[0].raw, 'text')
    // console.log('resStr', resStr.target.result)
    const yamlData = yaml.load(resStr.target.result)
    // console.log('yamlData', yamlData)
    // const res = loadYamlFile(fileList[0].raw)
    // console.log('res', res)
    updateAllLoadResult(yamlData)
  }
  handleCloseDialog()
  // const res = await excuteJsonData(fileList[0].raw)
  // if (res.status === 200 && res?.data) {
  //   advancedForm.checkerboard_is_placed_in_vertical =
  //     res.data.find_pc_chessboard.checkerboard_is_placed_in_vertical
  //   advancedForm.downsampling_size = res.data.find_pc_chessboard.downsampling_size
  //   advancedForm.with_intensity_calculate = res.data.find_pc_chessboard.with_intensity_calculate
  //   handleCloseDialog()
  // }
}

const handleCloseDialog = () => {
  resultData.dialogVisible = false
  resultData.progressVal = 0
  uploadFileDialogRef.value.onErrorHandler()
}
const handleUploadResult = () => {
  // uploadFileDialogRef.value.
  resultData.progressVal = 0
  resultData.dialogVisible = true
}

//
const handleUploadCsv = () => {
  uploadSourceItemVisibleRef.value = true
}
//
const areaCalRef = ref<boolean>(false)

// 取消
const handleCancelSourceItem = () => {
  uploadSourceItemVisibleRef.value = false
  uploadSourceItemRef.value.UpLoadCancel()
}

const handleRemoveCsv = () => {
  const csvName = csvNames.value[0]
  removeScenePcData(csvName)
  csvNames.value = []
}

const transformV2ToArr = (points: v2Point[]) => {
  const result = [] as number[][]
  points.forEach((item) => {
    result.push([item.x, item.y])
  })
  return result
}

const exportDataVisible = () => {
  downLoadRef.value.setDialogVisible(true)
}

//
const exportData = (type: string, file: string) => {
  // console.log('hello')
  const exportData = {} as any
  exportData.roi_areas = areaList.value.map((item) => {
    return {
      area_name: item.area_name,
      area_points_positions: transformV2ToArr(item.points),
      area_included: item.area_included,
      viz_config: {
        area_material_color: item.zoneColor, // 四边形模型的颜色
        area_material_opacity: item.zoneOpc, // 四边形模型的透明度
        area_point_material_color: item.dotColor, // 四个顶点的颜色
        area_included_color: item.zoneColor, // 当前
      },
    }
  })
  exportData.viz_config = {
    area_points_radius: verticeRadRef.value, // 顶点的半径
    area_point_material_opacity: verticeOpcRef.value, // 四个顶点的透明度
    default_color: defaultColorRef.value, //
  }
  exportData.default_included_value = areaCalRef.value

  if (type === 'json') {
    const fileName = `${file}.json` || 'roi_area.json'
    downloadFile(JSON.stringify(exportData, null, 2), fileName, 'application/json')
  } else if (type === 'yaml') {
    const fileName = file || 'roi_area'
    exportYamlFile(exportData, fileName)
  }
  downLoadRef.value.setDialogVisible(false)
  // ElMessageBox.prompt(t('common.inputFileName'), t('common.fileNameTip'), {
  //   confirmButtonText: t('common.confirm'),
  //   cancelButtonText: t('common.cancel'),
  // })
  //   .then(({ value }) => {
  //     const fileName = `${value}.json` || 'roi.json'
  //     downloadFile(JSON.stringify(exportData, null, 2), fileName, 'application/json')
  //     // csvWriter(fileName, header, finArr)
  //     // CsvExportor.downloadCsv(finArr, { header: headerCell }, fileName)
  //   })
  //   .catch(() => {
  //     ElMessage({
  //       type: 'info',
  //       message: t('common.cancel'),
  //     })
  //   })
}
//
const handleAreaCalChange = () => {
  // console.log('hello world')
  timeOutCal()
}

const handleAreaChangeColor = (color: any) => {
  defaultColorRef.value = color
  timeOutCal()
}

// 添加
const handleAddSourceItem = async (fileList: UploadFile[], prop: any) => {
  let curMatrix4 = []
  let findMatrix4 = false
  let points: any = []
  let itemLen = 0
  let hasPcdCsv = false
  for (let i = 0; i < fileList.length; i++) {
    // 处理json
    if (fileList[i].name.includes('json')) {
      try {
        const fileContent = await readFileAsync(fileList[i])
        const mat4 = findValue(JSON.parse(fileContent), 'matrix4')
        if (mat4 !== undefined) {
          findMatrix4 = true
          curMatrix4 = mat4
        }
      } catch (error) {
        findMatrix4 = false
        curMatrix4 = []
        ElMessage.error('load data error. ' + error)
      }
    }
    // 处理 csv
    if (fileList[i].name.endsWith('.csv')) {
      const fileContent = await readFileAsync(fileList[i])
      const curPoints = await csvToArray(fileContent)
      if (curPoints.length) {
        itemLen++
      }
      points = points.concat(curPoints)
    }
    if (fileList[i].name.endsWith('.pcd')) {
      const res = await pcdLoadFunc(fileList[i])
      // @ts-ignore
      if (res?.status === 200 && res?.points) {
        // @ts-ignore
        if (res?.points.length) {
          hasPcdCsv = true
          itemLen++
        }
        // @ts-ignore
        points = points.concat(res?.points)
      }
    }
  }
  if (!findMatrix4) {
    curMatrix4 = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
  }
  const tf = matrix4ToTf(curMatrix4)
  if (points.length) {
    const item = {
      name: prop.name,
      colorProp: prop.colorProp,
      id: 'xxxx',
      visible: true,
      tf: tf,
      tfParent: '',
      color: prop.color,
      rawFileValue: itemLen === 1 && !hasPcdCsv ? fileList[0].raw : undefined,
    }

    csvNames.value.push(item.name)
    // lidarStore.updateSourceTableItem(item, points)
    const list = {
      name: item.name,
      visible: true,
      color: defaultColorRef.value,
      colorProp: 'fixed',
    }
    setScenePcDataByProto({
      ...list,
      data: points,
      fields: 'x,y,z,intensity',
      types: 'f32,f32,f32,u8',
      sameEndian: true,
      tf: tf,
    })
    handleCancelSourceItem()
    // timeOutCal()
  } else {
    ElMessage.error('no points was found')
    return
  }
}
//
const handleCreatePlateData = (aabb: any) => {
  // console.log('handleCreatePlateData', data)
  const x = aabb?.x || 0
  const y = aabb?.y || 0
  const lx = aabb?.lx || 0
  const ly = aabb?.ly || 0
  const points = [] as v2Point[]
  //
  const p1 = {
    x: x + lx / 2,
    y: y + ly / 2,
  }
  //
  const p2 = {
    x: x + lx / 2,
    y: y - ly / 2,
  }
  //
  const p3 = {
    x: x - lx / 2,
    y: y - ly / 2,
  }
  //
  const p4 = {
    x: x - lx / 2,
    y: y + ly / 2,
  }
  points.push(p1)
  points.push(p2)
  points.push(p3)
  points.push(p4)
  const color = getRandomMaxColor()
  const area_name = new Date().toLocaleTimeString()

  const vizConfig = {
    zoneColor: color,
    zoneOpc: 0.3,
    dotRadius: verticeRadRef.value,
    dotColor: color,
    dotOpc: verticeOpcRef.value,
  }
  updateNewRoiViz(area_name, points, vizConfig, true)
  pcConRef.value.selModeChange('move')
  pcSelector?.clearSelection()
  timeOutCal()
}

// 创建新的ROI_Item
const updateNewRoiViz: (
  area_name: string,
  points: v2Point[],
  vizConfig: any,
  area_included: boolean
) => void = (area_name, points, vizConfig, area_included) => {
  const createData = {
    area_name,
    points,
    vizConfig,
  }
  // 3D区域中更新
  const temp = createRoiAreaItem(createData)
  // 表格中新增ROI_Item
  areaList.value.push({
    roiId: temp.roiId,
    points: temp.points,
    area_name: createData.area_name,
    zoneColor: createData.vizConfig.zoneColor,
    zoneOpc: createData.vizConfig.zoneOpc,
    dotRadius: createData.vizConfig.dotRadius,
    dotColor: createData.vizConfig.dotColor,
    dotOpc: createData.vizConfig.dotOpc,
    area_included: area_included,
  })
  changeGroundProps('roiIncluded', area_included, temp.roiId)
}

const handleSwitchChangeIncluded = (value: any, row: any) => {
  changeGroundProps('roiIncluded', value, row.roiId)
  timeOutCal()
}

const handleChangePos = (_: any, row: any) => {
  changeGroundProps('roiDotsPosArr', row.points, row.roiId)
  timeOutCal()
}

const handleChangeColorOrOpc = (value: string, keyName: string, row: any) => {
  changeGroundProps(keyName, value, row.roiId)
  if (['roiAreaColor'].includes(keyName)) {
    timeOutCal()
  }
}

const handleAllGroundProps = (value: any, keyName: string) => {
  changeAllGroundProps(keyName, value)
  if (keyName === 'roiDotRad') {
    polygonHelper.setDotRadius(value)
  }
}

const timeOutCal = () => {
  setTimeout(() => {
    handleCalculate()
  }, 0)
}
const handleCalculate = () => {
  // 1, 获取全部 坐标z为0的的 点以及点的位置
  const findItem = scenePcs.find((item) => item.name === csvNames.value[0])
  if (findItem) {
    const retSet = findItem.getPosZisZeroPointInfo() as Set<any>
    const csvPoints = [] as any[]
    if (retSet.size) {
      for (let val of retSet.values()) {
        csvPoints.push(val.points)
      }

      const result = pointRegionChecker.checkPointsInRegions(
        csvPoints,
        areaList.value,
        areaCalRef.value
      )

      // 比如我们声明了六个点, [{x1,y1, 点的索引} {}]
      const pointsArr = Array.from(retSet).map((item, idx) => {
        return {
          sign: item.sign,
          colorRender: result[idx].status
            ? generateColor(result[idx].color)
            : defaultColorRef.value,
        }
      })
      findItem.setColorByArrIds(pointsArr)
    }
  }
}

const generateColor = (color: string) => {
  return color === null || !color ? '#04F740' : color
}
const handleRemoveItem = (row: any) => {
  removeGround(row.roiId)
  areaList.value = areaList.value.filter((item) => item.roiId !== row.roiId)
  timeOutCal()
}
onBeforeUnmount(() => {
  emitt.off('area_list_add')
  removeAllRoiArea()
  removeAllPc()
  // emitt.off('updateTableDataPos')
})
//
const handleUpdateTableData = (data: any) => {
  const { roiId, points } = data
  const findItem = areaList.value.find((item) => item.roiId === roiId)
  if (!findItem) return
  findItem.points = points
  timeOutCal()
}
//
onMounted(() => {
  const controlRef = pcConRef.value
  emitt.on('area_list_add', (data: any) => {
    handleCreatePlateData(data)
  })
  emitt.on('updateTableDataPos', (data: any) => {
    // handleCreatePlateData(data)
    // console.log('data', data)
    handleUpdateTableData(data)
  })

  // 监听创建多边形区域完成
  polygonHelper.addListener('created', (data: any) => {
    handleCreatePolygon(data)
    controlRef.selModeChange('move')
  })
})

function handleCreatePolygon(data: any) {
  const zoneColor = getRandomMaxColor()
  const area_name = new Date().toLocaleTimeString()
  const vizConfig = {
    zoneColor,
    zoneOpc: 0.3,
    dotRadius: 0.5,
    dotColor: zoneColor,
    dotOpc: 0.8,
  }
  const createData = {
    area_name,
    points: data.vertices,
    vizConfig,
  }
  // 3D区域中更新
  const temp = createRoiAreaItem(createData)
  // 表格中新增ROI_Item
  areaList.value.unshift({
    roiId: temp.roiId,
    points: temp.points,
    area_name: createData.area_name,
    zoneColor: createData.vizConfig.zoneColor,
    zoneOpc: createData.vizConfig.zoneOpc,
    dotRadius: createData.vizConfig.dotRadius,
    dotColor: createData.vizConfig.dotColor,
    dotOpc: createData.vizConfig.dotOpc,
    area_included: true,
  })
  expandRowKeys.value = [area_name]
  timeOutCal()
  // changeGroundProps('roiIncluded', true, temp.roiId)
}

// 处理隐藏/显示划定ROI区域外的点云
function handleHidePoint(val: boolean) {
  if (inHiding.value) return
  const findItem = scenePcs.find((item) => item.name === csvNames.value[0])
  if (!findItem) return
  inHiding.value = true

  const zones: any = []
  areaList.value.forEach((i) => {
    if (i.area_included) {
      zones.push(i.points)
    }
  })

  if (val) {
    findItem.hidePointsByPolygons(zones).then((res) => {
      hidePoint.value = val
      inHiding.value = false
    })
  } else {
    findItem.showHidePoints()
    hidePoint.value = val
    inHiding.value = false
  }
}
</script>

<style scoped lang="scss">
.icon {
  color: $color-primary;
  font-size: 20px;
  cursor: pointer;
}
</style>
