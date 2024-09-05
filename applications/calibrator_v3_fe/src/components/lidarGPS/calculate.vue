<script setup lang="ts">
import addDialog from './common/addDialog.vue'
import exportResult from './common/exportResult.vue'
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { useI18n } from 'vue-i18n'
import LoadData from './common/loadData.vue'

const activeNames = ref<string[]>(['1'])

const { t } = useI18n()

const props = defineProps({
  validateFlag: {
    type: Boolean,
    default: false,
  },
  rawPoints: {
    type: Array,
    default: () => [],
  },
  hasMatrix: {
    type: Boolean,
    default: false,
  },
})

const emits = defineEmits<{
  (e: 'add', result: any): void
  (e: 'load', result: any): void
  (e: 'export-data'): void
  (e: 'export-res', type: string): void
  (e: 'delete-data', index: number): void
  (e: 'calculate'): void
  (e: 'delete'): void
  (e: 'check'): void
}>()
//添加数据
const addDialogVis = ref(false)
//加载数据
const loadDataVis = ref(false)
//导出结果
const exportResultVis = ref(false)
//添加
const addDialogHandle = () => {
  addDialogVis.value = true
}
const addDialChange = (flag: boolean) => {
  addDialogVis.value = flag
}
const addDialogResult = (result: any) => {
  emits('add', result)
  addDialChange(false)
}
//加载
const loadData = () => {
  loadDataVis.value = true
}
const loadDataChange = (flag: boolean) => {
  loadDataVis.value = flag
}
//加载弹窗传过来的数据
const loadDataResult = (result: any) => {
  emits('load', result)
  loadDataChange(false)
}
//导出数据
const exportData = () => {
  emits('export-data')
}
//删除所有按钮
const delAllData = () => {
  emits('delete')
}
//计算按钮
const calculateHandle = () => {
  emits('calculate')
}
//导出结果
const exportResultHandle = () => {
  exportResultVis.value = true
}
const exportVisChange = (flag: boolean) => {
  exportResultVis.value = flag
}
function confirmExport(type: string) {
  emits('export-res', type)
  exportResultVis.value = false
}
//表格获取误差
function getError(err: Array<number>) {
  if (err && err.length !== 0) {
    const curErr = Math.hypot(err[0], err[1] ** 2)
    return curErr.toFixed(4)
  }
  return '-'
}
//表格删除
const deleteTab = (idx: number) => {
  emits('delete-data', idx)
}
//验证
const checkHandle = () => {
  emits('check')
}
//table index
const indexMethod = (index: number) => {
  return index
}
</script>

<template>
  <div class="calculate-content navBar">
    <div class="flex flex-wrap header">
      <!-- 上传数据 -->
      <el-button type="primary" size="small" @click="addDialogHandle">{{
        t('gps.addData')
      }}</el-button>
      <!-- 加载 -->
      <el-button type="primary" size="small" @click="loadData">{{ t('gps.loadData') }}</el-button>
      <!--导出数据  -->
      <el-button type="primary" size="small" @click="exportData">{{
        t('gps.exportData')
      }}</el-button>
      <!-- 删除所有数据 -->
      <el-button type="primary" size="small" @click="delAllData">
        {{ t('gps.clearAllData') }}
      </el-button>
    </div>
    <div v-if="!props.validateFlag" class="flex flex-wrap header">
      <!-- 计算 -->
      <el-button
        type="primary"
        size="small"
        :disabled="rawPoints.length == 0"
        @click="calculateHandle">
        {{ t('gps.calculate') }}
      </el-button>
      <!-- 导出结果 -->
      <el-button type="primary" size="small" @click="exportResultHandle">
        {{ t('gps.exportResult') }}
      </el-button>
    </div>
    <div v-else class="flex flex-wrap header">
      <!-- 验证 -->
      <el-button type="primary" size="small" :disabled="!hasMatrix" @click="checkHandle">
        {{ t('gps.check') }}
      </el-button>
    </div>
    <!-- 表格 -->

    <el-collapse v-model="activeNames" accordion>
      <el-collapse-item :title="t('camera.data')" name="1">
        <div class="table_style">
          <el-table :data="rawPoints" style="width: 100%">
            <el-table-column type="expand" width="30">
              <template #default="scope">
                <div class="flex justify-around">
                  <span>x: {{ scope.row.x }}</span>
                  <span>y: {{ scope.row.y }}</span>
                  <span>z: {{ scope.row.z }}</span>
                </div>
                <div class="flex justify-around">
                  <span>lo: {{ scope.row.longitude }}</span>
                  <span>la: {{ scope.row.latitude }}</span>
                  <span>al: {{ scope.row.altitude }}</span>
                </div>
                <div></div>
              </template>
            </el-table-column>
            <el-table-column :label="t('gps.index')" :index="indexMethod" type="index" width="62" />
            <el-table-column label="x" prop="x" :align="'center'" />
            <el-table-column label="y" prop="y" :align="'center'" />
            <el-table-column :label="t('gps.error')" :align="'center'">
              <template #default="scope">
                {{ getError(scope.row.lidarErr) }}
              </template>
            </el-table-column>
            <el-table-column :label="t('gps.operation')" width="76">
              <template #default="scope">
                <el-button circle @click="deleteTab(scope.$index)">
                  <Icon icon="icon-park-twotone:clear" />
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-collapse-item>
      <el-collapse-item :title="t('gps.details')" name="2">
        <div class="specifics_style">
          <slot name="specifics"></slot>
          <!-- <specifics /> -->
        </div>
      </el-collapse-item>
    </el-collapse>

    <addDialog
      :titleLabel="t('gps.addData')"
      :visible="addDialogVis"
      @visible-change="addDialChange"
      @confirm-result="addDialogResult" />
    <LoadData
      :titleLabel="t('gps.loadData')"
      :visible="loadDataVis"
      @visible-change="loadDataChange"
      @confirm-result="loadDataResult" />
    <exportResult
      :visible="exportResultVis"
      :titleLabel="t('gps.selDownloadType')"
      @visible-change="exportVisChange"
      @confirm="confirmExport" />
  </div>
</template>

<style lang="scss" scoped>
.calculate-content {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  .header {
    width: 100%;
    height: 3rem;
  }
}
.table_style {
  max-height: 600px;
  overflow-y: scroll;
}

.table_style::-webkit-scrollbar {
  display: none;
}

.specifics_style {
  height: 600px;
  overflow-y: scroll;
}

.specifics_style::-webkit-scrollbar {
  display: none;
}
</style>
