<template>
  <canvas id="img-canvas" width="500" height="300"> </canvas>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue'
let CTX: CanvasRenderingContext2D | null = null // canvas上下文
const RADIUS = 2 // 画布上点的大小

defineExpose({ drawPoints })

onMounted(() => {
  // 获取 Canvas 元素
  const canvas = document.getElementById('img-canvas')
  CTX = canvas.getContext('2d')
})

function drawPoints(points: Array<{ x: number; y: number }>) {
  CTX.clearRect(0, 0, 500, 300) // 清空Canvas
  points.forEach((p) => {
    drawCircle(p[0], p[1])
  })
}

function drawCircle(x: number, y: number) {
  CTX.beginPath() // 开始路径
  CTX.arc(x, y, RADIUS, 0, 2 * Math.PI) // 绘制一个圆点
  CTX.fillStyle = 'red' // 填充颜色，可以是任何颜色或者使用渐变等
  CTX.fill() // 填充圆点
}
</script>
