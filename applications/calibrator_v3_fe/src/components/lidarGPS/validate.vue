<script setup lang="ts">
// 验证页面
import { Vector3 } from 'three'
import { ref, reactive } from 'vue'
import { dms2dd } from '@/utils'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
const { t } = useI18n()

const props = defineProps<{
  gpsOffset: any
  gpsScale: number
  gpsAltitudeMean: any
  lidarZMean: any
  l2gMat: any
  g2lMat: any
  hasMatrix: boolean
}>()

const emits = defineEmits<{
  (e: 'load', params: any): void
}>()

defineExpose({ clear })

//导入结果
const loadDialogVis = ref(false)
//表单
interface FormType {
  x: number
  y: number
  z: number
  longitude: string | number
  latitude: string | number
  altitude: string | number
}
const Form: FormType = reactive({
  x: 0,
  y: 0,
  z: 0,
  longitude: '0',
  latitude: '0',
  altitude: '0',
})
const formRef = ref<FormInstance>()
const rules = reactive<FormRules>({
  x: [
    { required: true, message: t('gps.numberField'), trigger: 'blur' },
    { pattern: /^[1-9][0-9]*|^(-[1-9])[0-9]*$/, message: t('gps.numberField'), trigger: 'blur' },
  ],
  y: [
    { required: true, message: t('gps.numberField'), trigger: 'blur' },
    { pattern: /^[1-9][0-9]*|^(-[1-9])[0-9]*$/, message: t('gps.numberField'), trigger: 'blur' },
  ],
  z: [
    { required: true, message: t('gps.numberField'), trigger: 'blur' },
    { pattern: /^[1-9][0-9]*|^(-[1-9])[0-9]*$/, message: t('gps.numberField'), trigger: 'blur' },
  ],
  longitude: [
    { required: true, message: 'Please input longitude', trigger: 'blur' },
    {
      pattern: /^(-?\d+(\.\d+)?$)|(\d{1,3}[:°]\d{1,2}[:'′]?\d{1,2}(\.\d+)?["″][EW])$/,
      message: t('gps.longitudeField'),
      trigger: 'blur',
    },
  ],
  latitude: [
    { required: true, message: 'Please input latitude', trigger: 'blur' },
    {
      pattern: /^(-?\d+(\.\d+)?$)|(\d{1,2}[:°]\d{1,2}[:'′]?\d{1,2}(\.\d+)?["″][NS])$/,
      message: t('gps.latitudeField'),
      trigger: 'blur',
    },
  ],
  altitude: [
    { required: true, message: t('gps.numberField'), trigger: 'blur' },
    { pattern: /^[1-9][0-9]*|^(-[1-9])[0-9]*$/, message: t('gps.numberField'), trigger: 'blur' },
  ],
})
const loadDialogAction = () => {
  loadDialogVis.value = true
}
const loadDataChange = (flag: boolean) => {
  loadDialogVis.value = flag
}
//加载弹窗传过来的数据
const loadDataResult = (list: any) => {
  if (list === null) {
    ElMessage.error('please select a json file.')
    return
  }
  const reader = new FileReader()
  reader.readAsText(list[0].raw)
  reader.onload = (e: any) => {
    try {
      const opts = JSON.parse(e.target.result)
      emits('load', opts)
      loadDialogVis.value = false
    } catch (err) {
      ElMessage.error(`Parse file failed! Please check the file.${err}`)
      return true
    }
  }
}
// const UpLoadConfirm = async (formEl: FormInstance | undefined) => {
//   if (!formEl) return
//   await formEl.validate((valid, fields) => {
//     if (valid) {
//       'submit!', { ...Form }
//     } else {
//       ElMessage.error(fields)
//     }
//   })
// }
//雷达转gps
const lidarTransformGps = () => {
  // UpLoadConfirm(formRef.value)
  const curPoint = new Vector3(Form.x, Form.y, 1)
  const curMappedGps = curPoint.applyMatrix3(props.l2gMat)
  Form.longitude = curMappedGps.x / props.gpsScale + props.gpsOffset[0]
  Form.latitude = curMappedGps.y / props.gpsScale + props.gpsOffset[1]
  Form.altitude = props.gpsAltitudeMean + (Form.z - props.lidarZMean)
}
//gps转雷达
const gpsTransformLidar = () => {
  // gps 数据转换
  let longitude = dms2dd(String(Form.longitude))
  let latitude = dms2dd(String(Form.latitude))
  longitude = (longitude - props.gpsOffset[0]) * props.gpsScale
  latitude = (latitude - props.gpsOffset[1]) * props.gpsScale
  const curGps = new Vector3(longitude, latitude, 1)
  const curMappedPoint = curGps.applyMatrix3(props.g2lMat)
  Form.x = curMappedPoint.x
  Form.y = curMappedPoint.y
  Form.z = props.lidarZMean + (Number(Form.altitude) - props.gpsAltitudeMean)
}

// 清空表格数据
function clear() {
  Form.x = 0
  Form.y = 0
  Form.z = 0
  Form.longitude = '0'
  Form.latitude = '0'
  Form.altitude = '0'
}
</script>

<template>
  <div class="validate navBar">
    <div class="flex flex-wrap header">
      <!-- 导入结果 -->
      <el-button type="primary" size="small" @click="loadDialogAction">{{
        t('radar.loadResult')
      }}</el-button>
    </div>
    <el-divider content-position="center">{{ t('gps.convert') }}</el-divider>
    <div class="list-input">
      <el-form ref="formRef" :model="Form" :rules="rules" label-width="120px" status-icon>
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
          <el-input v-model="Form.altitude" />
        </el-form-item>
      </el-form>
    </div>
    <div class="flex">
      <!-- 转换按钮 雷达转gps-->
      <el-button type="primary" :disabled="!hasMatrix" size="small" @click="lidarTransformGps">{{
        t('gps.lidar2Gps2')
      }}</el-button>
      <!-- gps转雷达 -->
      <el-button type="primary" :disabled="!hasMatrix" size="small" @click="gpsTransformLidar">{{
        t('gps.gps2Lidar')
      }}</el-button>
    </div>
    <el-divider content-position="center">{{ t('gps.check') }}</el-divider>
    <slot name="calculate"></slot>
    <!-- <calculate :validate-flag="true"></calculate> -->
    <LoadData
      :titleLabel="t('radar.loadResult')"
      :visible="loadDialogVis"
      @visible-change="loadDataChange"
      @confirm-result="loadDataResult" />
  </div>
</template>

<style lang="scss" scoped>
.validate {
  width: 100%;
  height: 720px;
  overflow-y: scroll;
}

.validate::-webkit-scrollbar {
  display: none;
}
</style>
