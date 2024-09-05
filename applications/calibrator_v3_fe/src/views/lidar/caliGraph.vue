<template>
  <el-container class="wrapper">
    <el-container class="content">
      <!-- 矩阵图谱展示区域 -->
      <el-main>
        <div id="tree-chart" class="chart"></div>
      </el-main>
      <!-- 数据操作区域 -->
      <el-aside id="pannel-box" ref="asideRef" width="620px" class="disable-selector">
        <el-tabs :model-value="'params'" type="border-card">
          <el-tab-pane :label="t('lidar.dataSource')" name="params">
            <DataSource @update-node="updateNode"></DataSource>
          </el-tab-pane>
        </el-tabs>
      </el-aside>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { ElAside } from 'element-plus'
import DataSource from '@/components/cali_graph/DataSource.vue'
import { useI18n } from 'vue-i18n'
import * as echarts from 'echarts/core'
import { GraphChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([GraphChart, TitleComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const { t } = useI18n()

const COLOR_MAP = [
  '#5470c6',
  '#91cc75',
  '#fac858',
  '#ee6666',
  '#73c0de',
  '#3ba272',
  '#fc8452',
  '#9a60b4',
  '#ea7ccc',
]

let basicChart: any = null // 保存矩阵关系图谱
let chartOptions = {
  title: {
    text: t('caliGraph.graph'),
    textStyle: {
      color: '#ffffff',
      fontWeight: 'normal',
      fontSize: 16,
    },
  },
  legend: [
    {
      data: ['1', '2', '3', '4'],
    },
  ],
  series: [
    {
      name: 'Les Miserables',
      type: 'graph',
      layout: 'force',
      force: {
        repulsion: 260,
      },
      roam: true,
      label: {
        show: true,
      },
      edgeLength: [10, 50],
      symbolSize: 36,
      itemStyle: {
        color: (params: Object) => {
          return COLOR_MAP[params.data.level % 9]
        },
      },
    },
  ],
}

onMounted(() => {
  createChart()
})

function createChart() {
  const chartDom = document.getElementById('tree-chart')
  basicChart = echarts.init(chartDom)

  basicChart.setOption(chartOptions)
}

function updateNode(data: any) {
  chartOptions.series[0].data = data.data
  chartOptions.series[0].links = data.maps
  basicChart.setOption(chartOptions)
}
</script>

<style lang="scss" scoped>
.wrapper {
  height: 100%;
  background-color: #051826;
}

#pannel-box {
  background-color: #18314b;
}
.chart {
  height: 100%;
}
</style>
