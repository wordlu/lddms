<template>
  <!-- <el-text class="w-10px" truncated>{{ props.content }}</el-text> -->
  <el-tooltip effect="dark" :content="props.content" placement="top-start">
    <span
      :style="{ width: `${props.widthLimit}px`, height: `${heightLimit}px` }"
      class="content"
      :class="props.moreClass">
      {{ props.content }}
    </span>
  </el-tooltip>
</template>

<script setup lang="ts">
const props = defineProps({
  widthLimit: {
    type: Number,
    default: 55,
  },
  heightLimit: {
    type: Number,
    default: 24,
  },
  content: {
    type: String,
    default: '',
  },
  moreClass: {
    type: String,
    default: 'mr-2',
  },
})
</script>
<style scoped>
.content {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
}
</style>
