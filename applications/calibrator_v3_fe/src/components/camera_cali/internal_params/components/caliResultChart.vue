<template>
  <div id="intrinsic_result"></div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import type { IntrinsicTableItemType } from '@/components/camera_cali/@types'
import * as echarts from 'echarts/core'
import { GridComponent, GridComponentOption } from 'echarts/components'
import { BarChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
echarts.use([GridComponent, BarChart, CanvasRenderer])

type EChartsOption = echarts.ComposeOption<GridComponentOption>

const chartRef = ref()
const props = defineProps({
  caliTable: {
    type: Array<IntrinsicTableItemType>,
    default: [],
  },
  currId: {
    type: Number,
    default: -1,
  },
})

const emits = defineEmits<{
  (e: 'highLightId', val: number): void
}>()
const initChart = () => {
  const myDom = document.getElementById('intrinsic_result')
  chartRef.value = echarts.init(myDom!)
  chartRef.value.on('click', function (params: any) {
    // console.log('params??', params)
    const { name } = params
    if (name) {
      emits('highLightId', Number(name))
    }
  })
}

const updateOption = (validDatas: Array<IntrinsicTableItemType>, curID: number) => {
  const seriesItem = {} as any
  // const seriedData = validDatas.filter((item) => item.enabled && item.hasGrid)
  seriesItem.type = 'bar'
  seriesItem.data = validDatas.map((item) => {
    return {
      value: item.imgErr,
      itemStyle: {
        color: item.id === curID ? '#a90000' : '#66B2FF',
      },
    }
  })

  const option: EChartsOption = {
    xAxis: {
      type: 'category',
      data: validDatas.map((item) => item.id),
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        ...seriesItem,
      },
    ],
  }
  option && chartRef.value.setOption(option, true)
}

watch(
  () => [props.caliTable, props.currId],
  () => {
    const validDatas = props.caliTable.filter((item) => item.enabled && item.hasGrid)
    updateOption(validDatas, props.currId)
  },
  {
    deep: true,
  }
)

onMounted(() => {
  initChart()
})
</script>

<style scoped lang="scss">
#intrinsic_result {
  width: 500px;
  height: 400px;
}
</style>
