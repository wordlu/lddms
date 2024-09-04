<template>
  <div>
    <!-- 路径 -->
    <div class="flex space-x-2 items-center mt-4">
      <span class="recordLabel">{{ t('common.recordPath') }}:</span>
      <el-select-v2
        v-model="pathValue"
        :disabled="recording"
        :options="optionsList"
        :placeholder="t('common.getPath')"
        @click="remoteMethod" />
    </div>
    <!-- 录制格式 -->
    <div class="flex space-x-2 items-center mt-4">
      <span class="recordLabel">{{ t('common.recordType') }}:</span>
      <div class="w-52">
        <el-input v-model="recordType" readonly />
      </div>
    </div>
    <!-- 录制对象 -->
    <div class="flex space-x-4 mt-4">
      <span class="recordLabel">{{ t('common.recordObj') }}:</span>
      <!--待优化2023.9.19 mec更改跟多点位差不多的逻辑可以合用一个 -->
      <div v-if="flag">
        <el-checkbox-group v-model="checkedOptions">
          <div v-for="(item, index) in mecOption" :key="index">
            <el-checkbox :label="item.value" :disabled="mecOptionDisableFlag(item)">
              {{ item.label }}
              <span
                v-if="item.value === 'img' && !pcControlStore.fusionVideoName"
                style="margin-left: 3px; display: inline-block">
                <el-popover :width="30" title="Notice" placement="bottom">
                  <template #reference>
                    <Icon icon="ion:help-sharp" />
                  </template>
                  {{ t('common.recordSelectMsg') }}
                </el-popover>
              </span>
            </el-checkbox>
          </div>
        </el-checkbox-group>
      </div>
      <!-- 多点位 -->
      <div v-else>
        <el-checkbox-group v-model="checkedOptions">
          <div v-for="(item, index) in PclOption" :key="index">
            <el-checkbox :label="item.value" :disabled="optionDisableFlag(item)">
              {{ item.label }}
              <span
                v-if="item.value === 'video' && !pcControlStore.fusionVideoName"
                style="margin-left: 3px; display: inline-block">
                <el-popover :width="30" title="Notice" placement="bottom">
                  <template #reference>
                    <Icon icon="ion:help-sharp" />
                  </template>
                  {{ t('common.recordSelectMsg') }}
                </el-popover>
              </span>
            </el-checkbox>
          </div>
        </el-checkbox-group>
      </div>
      <div>
        <el-button v-if="!recording" type="primary" @click="handleRecord(true)">{{
          t('common.startRecord')
        }}</el-button>
        <el-button v-else type="danger" @click="stopRecordHandle">{{
          t('common.stopRecord')
        }}</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
import WsClient from '@/basic_data/web_socket'
import { usePcControlStore } from '@/store/modules/pc_control'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { ref, defineExpose, defineEmits } from 'vue'
// import path from 'path/posix' 可能会用http方法请求路径
const { t } = useI18n()
const pcControlStore = usePcControlStore()
const flag = pcControlStore.selectDeviceValue.includes('mec')

const emit = defineEmits(['recording'])
interface ListItem {
  value: string
  label: string
}
//目前只有一种类型，以后可能多种
const recordType = ref<string>('rosbag')
const pathValue = ref('')
const recording = ref<boolean>(false)
//录制路径选项
const optionsList = ref<ListItem[]>([])
const checkedOptions = ref([])
// 单点位 多点位录制选项
const mecOption = ref([
  {
    label: t('common.mecOriginal'),
    value: 'pcl',
    check: false,
  },
  {
    label: t('common.perceivedTarget'),
    value: 'obj',
    check: false,
  },
  {
    label: t('common.video'),
    value: 'img',
    check: false,
  },
])
const PclOption = ref([
  {
    label: t('common.perceivedTarget'),
    value: 'obj',
    check: false,
  },
  {
    label: t('common.video'),
    value: 'video',
    check: false,
  },
])
//防抖函数
type CallbackFn = (item?: any) => void

let timer: any = null
const debounce = (Callback: CallbackFn, delay = 1000) => {
  timer != null ? clearTimeout(timer) : null
  timer = setTimeout(() => {
    Callback && Callback() //当有值才会执行
  }, delay)
}
// focus获取焦点时获取路径
const remoteMethod = () => {
  WsClient.sendCmd('getPath', {
    viewClientName: sessionStorage.getItem('viewClientName'),
    dataSourceName: pcControlStore.selectDeviceValue,
    type: 'command',
  })
  // 获取数据源成功的回调
  WsClient.addListener('getPathSucceed', (data: any) => {
    if (data.path) {
      optionsList.value = data.path.map((item: any) => {
        return {
          label: item,
          value: item,
        }
      })
    }
  })
}

const startRecordHandle = () => {
  emit('recording', true)
  // 发送启动数据采集
  WsClient.sendCmd('startRecord', {
    dataSourceName: pcControlStore.selectDeviceValue,
    path: pathValue.value,
    fileType: recordType.value,
    dataType: checkedOptions.value,
    video: pcControlStore.fusionVideoName,
  })
}
const stopRecordHandle = () => {
  emit('recording', false)
  recording.value = false
  checkedOptions.value = []
  // 发送停止数据采集
  WsClient.sendCmd('stopRecord', {
    dataSourceName: pcControlStore.selectDeviceValue,
    path: pathValue.value,
    fileType: recordType.value,
    dataType: checkedOptions.value,
  })
}
const handleRecord = (params: boolean) => {
  if (pathValue.value && checkedOptions.value.length) {
    recording.value = params
    startRecordHandle()
  } else {
    if (!pathValue.value || checkedOptions.value.length === 0) {
      ElMessage.warning(t('common.recordPointMsg'))
    }
  }
}
//多点位选项判断
const optionDisableFlag = (item: any) => {
  if (recording.value) {
    return true
  } else if (item.value === 'video' && !pcControlStore.fusionVideoName) {
    const index = checkedOptions.value.length > 0 ? checkedOptions.value.indexOf('video') : -1
    index != -1 ? checkedOptions.value.splice(index, 1) : ''
    return true
  } else {
    return false
  }
}
//mec点位选项判断
const mecOptionDisableFlag = (item: any) => {
  if (recording.value) {
    return true
  } else if (item.value === 'img' && !pcControlStore.fusionVideoName) {
    const index = checkedOptions.value.length > 0 ? checkedOptions.value.indexOf('video') : -1
    index != -1 ? checkedOptions.value.splice(index, 1) : ''
    return true
  } else {
    return false
  }
}
const flagRecording = () => {
  if (recording.value) {
    stopRecordHandle()
  }
}
defineExpose({ flagRecording })
</script>

<style lang="scss" scoped></style>
