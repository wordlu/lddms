<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { UploadProps, UploadFile } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { getRandomMaxColor } from '@/utils'
// import { modelFormType } from '@/store/types/lidar_module_control'
const { t } = useI18n()
//传值
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  tableDataNames: {
    type: Array<string>,
    default: () => {
      return []
    },
  },
  colorPropFlag: {
    type: Boolean,
    default: false,
  },
  limitFlag: {
    type: Boolean,
    default: false,
  },
  // 点击蒙层自动关闭
  dialogCloseOnClickModal: {
    type: Boolean,
    default: false,
  },
  // 默认关闭敲击键盘关闭
  dialogCloseOnPressEscape: {
    type: Boolean,
    default: false,
  },
  // 默认不展示关闭按钮
  dialogShowClose: {
    type: Boolean,
    default: false,
  },
  dialogDestroyOnClose: {
    type: Boolean,
    default: true,
  },
})
const emit = defineEmits(['confirmForm', 'cancel'])

const uploadFormRef = ref<FormInstance>()
const uploadDataRef = ref()
// 上传的文件
const uploadFileList = ref<UploadFile[]>([])
// const dialogVisible = ref(props.visible)

// watch(
//   () => props.visible,
//   (newValue) => {
//     dialogVisible.value = newValue
//     if (!newValue) {
//       UpLoadCancel()
//     }
//   }
// )
//上传表单
const form = reactive<any>({
  name: '',
  // colorProp: 'fix',
  // color: getRandomColor(),
  color: getRandomMaxColor(),
  pos: {
    x: 0,
    y: 0,
    z: 0,
  },
  opacity: 1,
})
//表单--名字重复检查方法
const checkName = (rule?: any, value?: any, callback?: any) => {
  // for (let i = 0; i < props.tableData.length; i++) {
  //   if (props.tableData[i].name == value) {
  //     callback(new Error('name has already used'))
  //   }
  // }
  if (!value || props.tableDataNames.includes(value))
    return callback(new Error('name has already used'))
  return callback()
}
//表单规则
const radarUpRules = reactive<FormRules>({
  name: [
    {
      required: true,
      message: 'Please input name',
      trigger: 'blur',
    },
    {
      validator: checkName,
      trigger: 'blur',
    },
  ],
})

// 颜色策略选项
const colorPropOptions = reactive([
  {
    value: 'x',
    label: 'x',
  },
  {
    value: 'y',
    label: 'y',
  },
  {
    value: 'z',
    label: 'z',
  },
  {
    value: 'intensity',
    label: 'intensity',
  },
  {
    value: 'fix',
    label: 'fix',
  },
])
//上传列表
const loadFileChange = (uploadFile: any) => {
  uploadFileList.value.push(uploadFile)
  if (props.limitFlag) {
    form.name = uploadFileList.value[0].name.split('.')[0]
  } else {
    form.name = uploadFileList.value[0].name.split('.')[0] + '_press'
  }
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
  form.name = ''
  form.colorProp = 'fix'
  // form.color = getRandomColor()
  form.color = getRandomMaxColor()
  form.pos = {
    x: 0,
    y: 0,
    z: 0,
  }
  form.opacity = 1
  form.includedEnabled = true

  //   uploadFileList.value = []
}
//取消
const cancel = () => {
  emit('cancel')
}
defineExpose({ UpLoadCancel })
const UpLoadConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid) => {
    if (valid) {
      //   判断上传的数据
      //   if (uploadFileList.value.length) {
      emit('confirmForm', form)
      //   } else {
      //     ElMessage.warning(t('lidar.noDataUp'))
      //   }
    } else {
      ElMessage.error('error')
    }
  })
}
</script>
<template>
  <!-- 上传 -->
  <el-dialog
    :model-value="props.visible"
    :title="t('common.uploadPointMsg')"
    width="30%"
    :close-on-click-modal="props.dialogCloseOnClickModal"
    :close-on-press-escape="props.dialogCloseOnPressEscape"
    :show-close="props.dialogShowClose"
    :destroy-on-close="props.dialogDestroyOnClose">
    <!-- <div class="lidar-up">
      <el-upload
        ref="uploadDataRef"
        v-model:file-list="uploadFileList"
        drag
        action=""
        :limit="props.limitFlag ? 1 : 100"
        :multiple="props.limitFlag ? false : true"
        :auto-upload="false"
        :accept="props.limitFlag ? '.csv, .pcd,' : '.pcd,.csv,.json,'"
        :on-change="loadFileChange"
        :on-remove="loadFileRemove">
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          {{ t('common.dragMsg') }} <em>{{ t('common.clickHere') }}</em>
        </div>
      </el-upload>
    </div> -->
    <el-form
      ref="uploadFormRef"
      label-width="100px"
      :label-position="'right'"
      :model="form"
      :rules="radarUpRules">
      <el-form-item :label="t('lidar.name')" prop="name" :label-width="100">
        <div class="w-60">
          <el-input v-model="form.name" autocomplete="off" />
        </div>
      </el-form-item>
      <!-- <el-form-item v-if="!props.colorPropFlag" :label="t('common.colorProp')" :label-width="100">
        <el-select v-model="form.colorProp">
          <el-option
            v-for="(color, Cindex) in colorPropOptions"
            :key="Cindex"
            :label="color.label"
            :value="color.value" />
        </el-select>
      </el-form-item> -->
      <el-form-item :label="t('lidar.color')" prop="color" :label-width="100">
        <el-color-picker v-model="form.color" />
      </el-form-item>
      <!-- <el-form-item label="posX" prop="posX" :label-width="100">
        <el-input-number v-model="form.pos.x" controls-position="right" />
      </el-form-item>
      <el-form-item label="posY" prop="posY" :label-width="100">
        <el-input-number v-model="form.pos.y" controls-position="right" />
      </el-form-item> -->
      <el-form-item label="includedEnabled" prop="includedEnabled" :label-width="100">
        <el-switch v-model="form.includedEnabled"></el-switch>
      </el-form-item>
      <el-form-item label="opacity" prop="opacity" :label-width="100">
        <el-input-number
          v-model="form.opacity"
          :min="0.1"
          :max="1"
          controls-position="right"
          :step="0.1" />
      </el-form-item>
      <!-- <el-form-item label="posX" prop="posX" :label-width="100">
        <el-input-number v-model="form.pos.z" controls-position="right" />
      </el-form-item> -->
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="UpLoadConfirm(uploadFormRef)">
          {{ t('common.confirm') }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.lidar-up {
  width: 100%;
  height: auto;
  padding: 0 1.5rem;
}
</style>
