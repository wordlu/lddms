<script lang="ts" setup>
//加载
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import type { UploadProps, UploadUserFile } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

const { t } = useI18n()
//传值
const props = defineProps({
  titleLabel: {
    type: String,
    default: '',
  },
  visible: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['visibleChange', 'ConfirmResult'])

const uploadDataRef = ref()
// 上传的文件
const uploadFileList = ref<UploadUserFile[]>([])
const dialogVisible = ref(props.visible)

watch(
  () => props.visible,
  (newValue) => {
    dialogVisible.value = newValue
    if (!newValue) {
      UpLoadCancel()
    }
  }
)

//上传列表
const loadFileChange = (uploadFile: any) => {
  uploadFileList.value.push(uploadFile)
}
const loadFileRemove: UploadProps['onRemove'] = (file?: any) => {
  const length = uploadFileList.value.length
  for (let i = 0; i < length; i++) {
    if (uploadFileList.value[i].uid == file.uid) {
      uploadFileList.value.splice(i, 1)
    }
  }
}
// 还原
const UpLoadCancel = () => {
  dialogVisible.value = false
  uploadFileList.value = []
}
//取消
const cancel = () => {
  emit('visibleChange', false)
}
const UpLoadConfirm = async () => {
  //   判断上传的数据
  if (uploadFileList.value.length) {
    emit('ConfirmResult', uploadFileList.value)
  } else {
    ElMessage.warning(t('radar.noDataUp'))
  }
}
</script>
<template>
  <!-- 上传 -->
  <el-dialog
    v-model="dialogVisible"
    :title="props.titleLabel"
    width="30%"
    :before-close="cancel"
    center>
    <div class="radar-up">
      <el-upload
        ref="uploadDataRef"
        v-model:file-list="uploadFileList"
        drag
        action=""
        :limit="1"
        :multiple="false"
        :auto-upload="false"
        :accept="'.json'"
        :on-change="loadFileChange"
        :on-remove="loadFileRemove">
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          {{ t('common.dragMsg') }} <em>{{ t('common.clickHere') }}</em>
        </div>
      </el-upload>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="UpLoadConfirm">
          {{ t('common.confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.radar-up {
  width: 100%;
  height: auto;
  padding: 0 1.5rem;
}
.dialog-footer {
  display: flex;
  justify-content: center;
}
</style>
