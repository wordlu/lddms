<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import * as echarts from 'echarts/core'
import {
  DatasetComponent,
  TooltipComponent,
  GridComponent,
  VisualMapComponent,
  TransformComponent,
  LegendComponent,
  TitleComponent,
} from 'echarts/components'
import { ScatterChart } from 'echarts/charts'
import { UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'
import { EChartsOption } from 'echarts/types/dist/shared'

const { t } = useI18n()

const CHART_TEXT_COLOR = '#fff'
interface CHART_DATA_TYPE {
  originPoints: {
    xy: number[]
    gps: number[]
  }
  mapPoints: {
    xy: number[]
    gps: number[]
  }
}

echarts.use([
  LegendComponent,
  TitleComponent,
  DatasetComponent,
  TooltipComponent,
  GridComponent,
  VisualMapComponent,
  TransformComponent,
  ScatterChart,
  CanvasRenderer,
  UniversalTransition,
])

let myChart: any = null
let options: EChartsOption = {
  xAxis: {
    min: (value) => Math.floor(value.min),
    max: (value) => Math.ceil(value.max),
    axisLabel: {
      color: CHART_TEXT_COLOR,
    },
  },
  yAxis: {
    min: (value) => Math.floor(value.min),
    max: (value) => Math.ceil(value.max),
    axisLabel: {
      color: CHART_TEXT_COLOR,
    },
  },
  legend: {
    textStyle: {
      color: CHART_TEXT_COLOR,
    },
  },
  series: [
    {
      symbolSize: 20,
      symbol: 'circle',
      color: '#5a5aff',
      name: 'origin',
      data: [
        // {
        //   name: 1,
        //   value: [10.0, 8.04],
        //   label: {
        //     show: true,
        //     position: 'top',
        //     formatter: (d: any) => {
        //       return d.name
        //     },
        //     color: '#5a5aff',
        //   },
        // },
      ],
      type: 'scatter',
    },
    {
      symbolSize: 20,
      symbol: 'triangle',
      color: '#0f0',
      name: 'mapped',
      data: [],
      // data: [[10.0, 12.04]],
      type: 'scatter',
    },
  ],
  title: {
    left: 'right',
    text: 'Lidar Data',
    subtext: '',
    textStyle: {
      color: CHART_TEXT_COLOR,
    },
  },
}
let chart_data: CHART_DATA_TYPE

const props = defineProps<{
  gpsScale: number
  gpsOffset: any
}>()

defineExpose({ dispose, setData })

const drawn = ref<boolean>(false) // 是否计算过,控制"切换按钮"
const plotLidar = ref<boolean>(true) // 当前是否绘制雷达xy数据

onMounted(() => {
  initEchart()
})

// 点击切换按钮,切换xy和gps的显示
const toggleClick = () => {
  plotLidar.value = !plotLidar.value
  // 设置charts标题
  if (plotLidar.value) {
    if (!Array.isArray(options.title)) {
      options.title.text = `lidar Data`
      options.title.subtext = ''
    }
  } else {
    if (!Array.isArray(options.title)) {
      options.title.text = `gps Data`
      const strOffset = props.gpsOffset.map((item: any) => item.toFixed(2))
      options.title.subtext = `offset: (${strOffset}), scale: ${props.gpsScale}`
    }
  }

  // 设置charts数据
  if (Array.isArray(options.series)) {
    options.series[0].data = chart_data.originPoints[plotLidar.value ? 'xy' : 'gps']
    options.series[1].data = chart_data.mapPoints[plotLidar.value ? 'xy' : 'gps']
  }
  myChart.setOption(options)
}

function initEchart() {
  const chart = document.getElementById('Emain')
  myChart = echarts.init(chart)
  // chart && (myChart = echarts.init(chart))
  // setData()
}

function setData(data: CHART_DATA_TYPE) {
  if (!myChart) {
    initEchart()
  }
  chart_data = data

  if (Array.isArray(options.series)) {
    options.series[0].data = data.originPoints.xy
    options.series[1].data = data.mapPoints.xy
  }
  drawn.value = true
  myChart.setOption(options)
}

function dispose() {
  myChart?.clear()
  myChart?.dispose()
  myChart = null
}
</script>

<template>
  <div class="scatter navBar">
    <div class="header">
      <el-button type="primary" :disabled="!drawn" @click="toggleClick">
        {{ t('gps.toggle') }}
      </el-button>
    </div>
    <div id="Emain" class="ech-canvas"></div>
  </div>
</template>
<style lang="scss" scoped>
.scatter {
  width: 100%;
  height: 100%;
  overflow: auto;
  .header {
    width: 100%;
    height: 4rem;
    display: flex;
    justify-content: flex-end;
  }
  .ech-canvas {
    width: 100%;
    height: calc(100% - 4rem);
    background-color: rgba(0, 0, 0, 0.4);
  }
}
</style>
