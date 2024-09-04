<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePointCloudStore } from '@/store/modules/point_cloud'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const pointCloudStore = usePointCloudStore()

const selCurPage = ref<number>(1)
const selPageSize = ref<number>(16)

// 选中点的总数
const selTotal = computed((): number => {
  return pointCloudStore.selectPoints.length
})

// 表格中显示的选择点数据
const showSelTable = computed(() => {
  const startIdx = (selCurPage.value - 1) * selPageSize.value
  const endIdx = selCurPage.value * selPageSize.value
  return pointCloudStore.selectPoints.slice(startIdx, endIdx)
})

const formatNum = (value: number) => {
  let _float = value.toString().split('.')
  if (!_float[1] || _float[1].length < 3) {
    return value
  }
  return value.toFixed(3)
}
const downloadCsv = () => {
  let result = []
  let title = pointCloudStore.curPcFieldList
  result.push(title.join(','))
  pointCloudStore.selectPoints.map((item) => {
    let items: any = []
    pointCloudStore.curPcFieldList.map((prop: string) => {
      items.push(item[prop])
    })
    result.push(items.join(','))
  })
  //设置表头和格式
  let csvData = 'data:text/csv;charset=utf-8,\uFEFF' + result.join('\n')
  //调用下载方法
  createDownLoadClick(csvData, `points.csv`)
}
const createDownLoadClick = (content: any, fileName: string) => {
  const link = document.createElement('a')
  link.href = encodeURI(content)
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <!-- 选择的点表格 -->
  <div class="wrap">
    <div class="my-4">
      <el-button type="primary" @click="downloadCsv">
        {{ t('common.download') }}
      </el-button>
    </div>
    <div class="data">
      <el-table :data="showSelTable" :border="true" height="440" style="width: 100%">
        <el-table-column
          v-for="column in pointCloudStore.curPcFieldList"
          :key="column"
          :label="column">
          <template #default="scope">
            {{ formatNum(scope.row[column]) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 表格分页 -->
    <el-pagination
      v-model:currentPage="selCurPage"
      hide-on-single-page
      layout="prev, pager, next"
      :page-size="selPageSize"
      :total="selTotal" />
  </div>
</template>

<style scoped lang="scss">
.wrap {
  padding: 0 12px;
}
.data {
  flex: 1;
  overflow: auto;
}
</style>
