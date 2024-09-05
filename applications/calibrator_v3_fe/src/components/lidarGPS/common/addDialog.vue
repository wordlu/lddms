<script lang="ts" setup>
//添加
import { ref, reactive, watch, defineEmits } from 'vue'
import { useI18n } from 'vue-i18n'
import type { FormInstance, FormRules } from 'element-plus'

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
const visibleFlag = ref(false)
const formSize = ref('default')
const Form = reactive({
  x: 0,
  y: 0,
  z: 0,
  longitude: '0',
  latitude: '0',
  altitude: '0',
})
const formRef = ref<FormInstance>()
const rules = reactive<FormRules>({
  x: [{ required: true, message: t('gps.numberField'), trigger: 'blur' }],
  y: [{ required: true, message: t('gps.numberField'), trigger: 'blur' }],
  z: [{ required: true, message: t('gps.numberField'), trigger: 'blur' }],
  longitude: [
    { required: true, message: 'Please input longitude', trigger: 'blur' },
    {
      pattern: /^(-?\d+(\.\d+)?$)|(\d{1,3}[:°]\d{1,2}[:'′]?\d{1,2}(\.\d+)?["″][EW])$/,
      // pattern: /^([0-9]{1,3})[:|°]([0-9]{1,2})[:|'|′]?([0-9]{1,2}(?:\.[0-9]+){0,1})?["|″]([E|W])$/,
      message: t('gps.longitudeField'),
      trigger: 'blur',
    },
  ],
  latitude: [
    { required: true, message: 'Please input latitude', trigger: 'blur' },
    {
      pattern: /^(-?\d+(\.\d+)?$)|(\d{1,2}[:°]\d{1,2}[:'′]?\d{1,2}(\.\d+)?["″][NS])$/,
      // pattern: /^([0-9]{1,2})[:|°]([0-9]{1,2})[:|'|′]?([0-9]{1,2}(?:\.[0-9]+){0,1})?["|″]([N|S])$/,
      message: t('gps.latitudeField'),
      trigger: 'blur',
    },
  ],
  altitude: [{ required: true, message: t('gps.numberField'), trigger: 'blur' }],
})

watch(
  () => props.visible,
  (newValue) => {
    visibleFlag.value = newValue
    if (!newValue) {
      UpLoadCancel(formRef.value)
    }
  }
)

// 还原
const UpLoadCancel = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.resetFields()
}
//取消
const cancel = () => {
  visibleFlag.value = false
  emit('visibleChange', false)
}
const UpLoadConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid, fields) => {
    if (valid) {
      'submit!', { ...Form }
      emit('ConfirmResult', { ...Form })
    } else {
      'error submit!', fields
    }
  })
}
</script>
<template>
  <!-- 上传 -->
  <el-dialog
    v-model="visibleFlag"
    :title="props.titleLabel"
    width="520"
    :before-close="cancel"
    center>
    <div class="radar-up">
      <el-form
        ref="formRef"
        :model="Form"
        :rules="rules"
        label-width="120px"
        :size="formSize"
        status-icon>
        <el-form-item label="x" prop="x">
          <el-input v-model="Form.x" type="number" />
        </el-form-item>
        <el-form-item label="y" prop="y">
          <el-input v-model="Form.y" type="number" />
        </el-form-item>
        <el-form-item label="z" prop="z">
          <el-input v-model="Form.z" type="number" />
        </el-form-item>
        <el-form-item :label="t('gps.longitude')" prop="longitude">
          <el-input v-model="Form.longitude" />
        </el-form-item>
        <el-form-item :label="t('gps.latitude')" prop="latitude">
          <el-input v-model="Form.latitude" />
        </el-form-item>
        <el-form-item :label="t('gps.altitude')" prop="altitude">
          <el-input v-model="Form.altitude" type="number" />
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="UpLoadConfirm(formRef)">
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
