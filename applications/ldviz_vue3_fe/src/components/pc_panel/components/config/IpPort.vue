<template>
  <div class="flex justify-around">
    <div>
      <span>Ip：</span>
      <el-input
        v-model="ip"
        :formatter="(val) => `${val}`"
        class="input"
        size="small"
        :disabled="props.connect" />
      <span class="has-margin">Port：</span>
      <el-input v-model="port" class="input" size="small" :disabled="props.connect" />
    </div>
    <span :class="['connect_status', props.connect ? 'connect_green' : 'connect_red']"></span>
    <el-button
      v-if="!props.connect"
      type="primary"
      size="small"
      :disabled="props.disabled"
      @click="connectClick">
      {{ t('common.connect') }}
    </el-button>
    <el-button v-else type="danger" size="small" @click="disConnect">
      {{ t('common.disconnect') }}
    </el-button>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

const emits = defineEmits<{
  (e: 'setConnect', ip: string, port: number | string): void
  (e: 'disConnect'): void
}>()

const props = defineProps<{
  connect: boolean
  disabled: boolean
  ip: string
  port: string | number
}>()

const ip = ref<string>(props.ip)
const port = ref<number | string>(props.port)

// 点击连接按钮
const connectClick = () => {
  if (!ip.value || !port.value) return
  emits('setConnect', ip.value, port.value)
}
const disConnect = () => {
  emits('disConnect')
}
</script>
<style scoped lang="scss">
.input {
  width: 136px;
}
.has-margin {
  margin-left: 20px;
}
.connect_status {
  width: 20px;
  height: 20px;
  display: inline-block;
  border-radius: 10px;
}
.connect_green {
  background-color: #13ce66;
}
.connect_red {
  background-color: #ff4949;
}
</style>
