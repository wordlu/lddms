<template>
  <span v-if="props.errValue >= 200" class="danger_text">
    {{ props.errValue.toFixed(4) }}
  </span>
  <span v-else-if="props.errValue < 50" class="normal_text">
    {{ props.errValue.toFixed(4) }}
  </span>
  <span v-else class="warning_text">
    {{ props.errValue.toFixed(4) }}
  </span>
</template>
<script setup lang="ts">
const props = defineProps({
  errValue: {
    type: Number,
    default: 0,
  },
})
</script>
<style scoped>
.danger_text {
  color: #f20b0b;
}
.warning_text {
  color: #ff9300;
}
.normal_text {
  color: #00f91a;
}
</style>
