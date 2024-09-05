<script lang="ts" setup>
//导出
import { ref, defineEmits, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  titleLabel: {
    type: String,
    default: '',
  },
})

watch(
  () => props.visible,
  (newValue) => {
    dialogVisible.value = newValue
    if (!newValue) {
      fileType.value = 'json'
    }
  }
)
const dialogVisible = ref()
const fileType = ref('json')
const emit = defineEmits(['visibleChange', 'confirm'])
//取消
const cancelVisible = () => {
  emit('visibleChange', false)
}
//确定
const confirmVisible = () => {
  emit('confirm', fileType.value)
}
</script>
<template>
  <el-dialog
    v-model="dialogVisible"
    :title="props.titleLabel"
    width="30%"
    center
    :before-close="cancelVisible">
    <!-- 文件类型 -->
    <div class="content">
      <el-radio-group v-model="fileType" label="label position">
        <el-radio-button label="json">JSON</el-radio-button>
        <el-radio-button label="yaml">yaml</el-radio-button>
      </el-radio-group>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancelVisible">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="confirmVisible"> {{ t('common.confirm') }} </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
</style>
