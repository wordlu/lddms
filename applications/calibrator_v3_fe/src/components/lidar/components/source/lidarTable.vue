<script setup lang="ts">
import { reactive, ref } from 'vue'
import { Icon } from '@iconify/vue'
import sourceBtnArea from './sourceBtnArea.vue'
import { useLidarModule } from '@/store/modules/lidar_module'
import PcModal from './pcModal.vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'
import { downLoadPcdFile, MediaBaseURL } from '@/api_v1/data_source'

const { t } = useI18n()

const pcNameRef = ref<string>('')
const pcModalRef = ref()
const lidarStore = useLidarModule()
const expandRowKeys = ref<string[]>([]) // 记录展开行

// 颜色策略选项
const colorPropOptions = reactive([
  {
    value: 'x',
    label: 'x',
  },
  {
    value: 'y',
    label: 'y',
  },
  {
    value: 'z',
    label: 'z',
  },
  {
    value: 'intensity',
    label: 'intensity',
  },
  {
    value: 'fix',
    label: 'fix',
  },
])
//处理设置点云显示隐藏
const updateVisible = (index: number, row: any) => {
  const flag = !row.visible
  lidarStore.setVisibleAction(row.name, index, flag)
}
// 修改tf参数
const setTfParam = (value: any, prop: string, name: string) => {
  lidarStore.setTfPropAction(name, prop, value)
}

// 更新颜色
const updateColor = (index: any, row: any) => {
  lidarStore.updateColorAction(index, row)
}

//颜色策略更改
const colorPropChange = (index: number, row: any) => {
  lidarStore.setColorPropAction(index, row)
}
//导出单个
const exportSingle = (_: any, row: any) => {
  // console.log('index', index, row)
  //
  // const pcName = row.name
  // ElMessageBox.prompt(t('common.inputFileName'), t('common.fileNameTip'), {
  //   confirmButtonText: t('common.confirm'),
  //   cancelButtonText: t('common.cancel'),
  //   inputValue: pcName,
  //   // inputPattern: /^\s*$/,
  // })
  //   .then(({ value }) => {
  //     lidarStore.exportSingleCsv(pcName, value || pcName)
  //     // csvWriter(fileName, header, finArr)
  //     // CsvExportor.downloadCsv(finArr, { header: headerCell }, fileName)
  //   })
  //   .catch((error) => {
  //     console.log('error', error)
  //     ElMessage({
  //       type: 'info',
  //       message: t('common.cancel'),
  //     })
  //   })
  pcNameRef.value = String(row.name)
  pcModalRef.value.setDialogVisible(true)
}
//初始化tf
const clearTFParam = (index: number, row: any) => {
  const tf = { x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 }
  lidarStore.setTfParamAction(row.name, index, tf)
  lidarStore.setShowAxes(row.name, false)
}
//处理删除
const handleDelete = (index: number, row: any) => {
  //
  const joinCalied = row?.caliJoined || false
  if (joinCalied) {
    ElMessage.warning(t('lidar.beforedelRemoveCali'))
  } else {
    lidarStore.deleteItemAction(index, row)
  }
}

const handleDownLoad = async (type: string, fileName: string) => {
  pcModalRef.value.setDialogVisible(false)
  if (type === 'csv') {
    lidarStore.exportSingleCsv(pcNameRef.value, fileName || pcNameRef.value)
  } else if (type === 'pcd') {
    const item = lidarStore.exportPcdPoints(pcNameRef.value)
    if (!item) return

    const myForm = new FormData()
    myForm.append('points_file', item?.rawFileValue)
    myForm.append('name', fileName || pcNameRef.value)
    myForm.append('points', JSON.stringify(item.points))
    const res = await downLoadPcdFile(myForm)
    // console.log('res', res)
    const { pcd_url = '', status } = res
    if ([200, 201].includes(status)) {
      const loadUrl = `${MediaBaseURL}${pcd_url}`
      console.log('loadUrl', loadUrl)
      window.open(loadUrl)
    }
  }
}
</script>

<template>
  <div>
    <!-- 按钮组 -->
    <sourceBtnArea></sourceBtnArea>
  </div>
  <div class="pt-4">
    <!-- 表格 -->
    <el-table :data="lidarStore.sourceTable" border row-key="name" :expand-row-keys="expandRowKeys">
      <el-table-column type="expand">
        <template #default="props">
          <div class="flex-1">
            <!-- <tf :name="props.row.name" :tf="props.row.tf"  @params-change="tfChange"/> -->
            <div class="flex-1 pl-12">
              <span class="label-span">x:</span>
              <el-input-number
                v-model="props.row.tf.x"
                size="small"
                class="ml-4"
                controls-position="right"
                :step="0.01"
                @change="setTfParam($event, 'x', props.row.name)"></el-input-number>
              <span class="label-span ml-6">y:</span>
              <el-input-number
                v-model="props.row.tf.y"
                size="small"
                class="ml-4"
                controls-position="right"
                :step="0.01"
                @change="setTfParam($event, 'y', props.row.name)"></el-input-number>
              <span class="label-span ml-4">z:</span>
              <el-input-number
                v-model="props.row.tf.z"
                size="small"
                class="ml-4"
                controls-position="right"
                :step="0.01"
                @change="setTfParam($event, 'z', props.row.name)"></el-input-number>
            </div>
            <div class="mt-2 pl-11">
              <span class="label-span">roll:</span>
              <el-input-number
                v-model="props.row.tf.roll"
                size="small"
                class="ml-2"
                controls-position="right"
                :step="0.1"
                @change="setTfParam($event, 'roll', props.row.name)"></el-input-number>
              <span class="label-span ml-2">pitch:</span>
              <el-input-number
                v-model="props.row.tf.pitch"
                size="small"
                class="ml-2"
                controls-position="right"
                :step="0.1"
                @change="setTfParam($event, 'pitch', props.row.name)"></el-input-number>
              <span class="label-span ml-2">yaw:</span>
              <el-input-number
                v-model="props.row.tf.yaw"
                size="small"
                class="ml-2"
                controls-position="right"
                :step="0.1"
                @change="setTfParam($event, 'yaw', props.row.name)"></el-input-number>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="name" :label="t('lidar.name')"></el-table-column>
      <!-- 可见性 -->
      <el-table-column :label="t('lidar.visible')" align="center">
        <template #default="scope">
          <el-button circle @click="updateVisible(scope.$index, scope.row)">
            <Icon
              :icon="
                scope.row.visible ? 'clarity:eye-show-line' : 'icon-park-outline:preview-close'
              "
          /></el-button>
        </template>
      </el-table-column>
      <!-- 颜色 -->
      <el-table-column :label="t('lidar.color')" align="center">
        <template #default="scope">
          <el-color-picker
            v-model="scope.row.color"
            size="small"
            @change="updateColor(scope.$index, scope.row)" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.colorProp')" :label-width="100">
        <template #default="scope">
          <el-select
            v-model="scope.row.colorProp"
            @change="colorPropChange(scope.$index, scope.row)">
            <el-option
              v-for="(color, Cindex) in colorPropOptions"
              :key="Cindex"
              :label="color.label"
              :value="color.value" />
          </el-select>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column :label="t('lidar.operation')" width="150">
        <template #default="scope">
          <div class="flex-1">
            <el-button circle @click="exportSingle(scope.$index, scope.row)"
              ><Icon icon="uil:file-export"
            /></el-button>
            <el-button circle @click="clearTFParam(scope.$index, scope.row)"
              ><Icon icon="icon-park-twotone:clear"
            /></el-button>
            <el-button circle @click="handleDelete(scope.$index, scope.row)"
              ><Icon icon="fluent:delete-16-regular"
            /></el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <PcModal
      ref="pcModalRef"
      :file-name="pcNameRef"
      @update-download-type="handleDownLoad"></PcModal>
  </div>
</template>
