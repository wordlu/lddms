<template>
  <el-table :data="props.boxList" :expand-row-keys="expandKey" row-key="id">
    <!-- 可以展开设置的选区 -->
    <el-table-column type="expand">
      <template #default="scope">
        <el-form label-width="120px" size="small" inline>
          <el-form-item label="x" prop="x">
            <el-input-number
              v-model="scope.row.x"
              min="-300"
              step="0.1"
              :disabled="statResult.start"
              @input="(val: number) => boxParamsChange({ x: +val }, scope.row.id)"></el-input-number>
          </el-form-item>
          <el-form-item label="y" prop="y">
            <el-input-number
              v-model="scope.row.y"
              autocomplete="off"
              min="-300"
              step="0.1"
              :disabled="statResult.start"
              @input="(val: number) => boxParamsChange({ y: +val }, scope.row.id)"></el-input-number>
          </el-form-item>
          <el-form-item label="z" prop="z">
            <el-input-number
              v-model="scope.row.z"
              autocomplete="off"
              min="-20"
              step="0.1"
              :disabled="statResult.start"
              @input="(val: number) => boxParamsChange({ z: +val }, scope.row.id)"></el-input-number>
          </el-form-item>
          <el-form-item label="Lx" prop="lx">
            <el-input-number
              v-model="scope.row.lx"
              autocomplete="off"
              size="small"
              min="0"
              step="0.1"
              :disabled="statResult.start"
              @input="(val: number) => boxParamsChange({ lx: +val }, scope.row.id)"></el-input-number>
          </el-form-item>
          <el-form-item label="Ly" prop="ly">
            <el-input-number
              v-model="scope.row.ly"
              autocomplete="off"
              min="0"
              step="0.1"
              :disabled="statResult.start"
              @input="(val: number) => boxParamsChange({ ly: +val }, scope.row.id)"></el-input-number>
          </el-form-item>
          <el-form-item label="Lz" prop="lz">
            <el-input-number
              v-model="scope.row.lz"
              autocomplete="off"
              min="0"
              step="0.1"
              :disabled="statResult.start"
              @input="(val: number) => boxParamsChange({ lz: +val }, scope.row.id)"></el-input-number>
          </el-form-item>
        </el-form>
      </template>
    </el-table-column>
    <!-- 名称 -->
    <el-table-column :label="t('setting.name')" align="center" width="150">
      <template #default="scope">
        <span v-if="!scope.row.isUpdata" @dblclick="changeNameType(scope.row)">
          {{ scope.row.name }}
        </span>
        <el-input
          v-if="scope.row.isUpdata"
          v-model="scope.row.name"
          :disabled="statResult.start"
          @input="(val: string) => changeName(val, scope.row)"
          @blur="changeNameType(scope.row)" />
      </template>
    </el-table-column>
    <!-- 颜色 -->
    <el-table-column align="center" :label="t('setting.color')">
      <template #default="scope">
        <el-color-picker
          v-model="scope.row.color"
          size="small"
          :disabled="statResult.start"
          @change="(val: string) => colorChange(val, scope.row)"></el-color-picker>
      </template>
    </el-table-column>
    <!-- 统计 -->
    <el-table-column :label="t('setting.statistics')" align="center">
      <template #default="scope">
        <el-switch
          :disabled="statResult.start"
          :value="scope.row.statistics"
          @change="(val: boolean) => setStatistics(val, scope.row)"></el-switch>
      </template>
    </el-table-column>
    <!-- 操作 -->
    <el-table-column align="center" :label="t('setting.operation')">
      <template #default="scope">
        <!-- 显示与隐藏 -->
        <el-button
          :class="'iconfont ' + (scope.row.visible ? 'iconxianshi' : 'iconyincang')"
          circle
          size="small"
          :disabled="statResult.start"
          @click="setVisible(scope.row)">
          <Icon v-if="!scope.row.visible" icon="ant-design:eye-invisible-outlined" />
          <Icon v-else icon="gridicons:visible" />
        </el-button>
        <!-- 删除 -->
        <el-button size="small" circle :disabled="statResult.start" @click="deleteBox(scope.row)">
          <Icon icon="fluent:delete-16-regular" />
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Icon } from '@iconify/vue'
import { RegionBoxParamType } from '@/store/types/region_stat'

const { t } = useI18n()

const props = defineProps<{
  boxList: RegionBoxParamType
}>()
const emits = defineEmits<{
  (e: 'setBoxSize', value: any, id: string): void
  (e: 'deleteBox', boxId: string): void
  (e: 'setVisible', boxId: string): void
  (e: 'setStatistics', boxId: string, value: boolean): void
  (e: 'changeNametype', boxId: string): void
  (e: 'changeName', boxId: string, value: string): void
  (e: 'changeColor', boxId: string, value: string): void
}>()

// 记录当前展开行,否则每次更新boxList会折叠
const expandKey = ref<string[]>([])

// 区域选择框数组
const statResult = reactive({ start: 0 })
const boxParamsChange = (val: any, boxId: string) => {
  emits('setBoxSize', val, boxId)
}

// 设置名称列的类型,是否是可修改状态
const changeNameType = (row: { id: string }) => {
  emits('changeNametype', row.id)
}

// 修改数据名称
const changeName = (value: string, row: { id: string }) => {
  emits('changeName', row.id, value)
}

// 设置框的颜色
const colorChange = (value: string, row: { id: string }) => {
  emits('changeColor', row.id, value)
}

const setStatistics = (val: boolean, row: { id: string; statistics: boolean }) => {
  emits('setStatistics', row.id, val)
}

// 切换可见性
const setVisible = (row: { id: string }) => {
  emits('setVisible', row.id)
}

// 删除区域选择框
const deleteBox = (row: { id: string }) => {
  emits('deleteBox', row.id)
}
</script>
