<template>
  <div class="config-page">
    <el-divider> websocket {{ t('common.config') }} </el-divider>
    <Ip-port
      :connect="pcControlStore.wsConnected"
      :ip="pcControlStore.ip"
      :port="pcControlStore.port"
      :disabled="pcControlStore.wsConnected"
      @set-connect="setConnect"
      @dis-connect="disConnect" />
    <div v-if="pcControlStore.wsConnected" class="wrap">
      <!-- 开关 -->
      <el-divider>{{ t('common.selectionMethod') }} </el-divider>
      <span class="el-switch__label mr-2"> {{ t('common.selectionMethod') }}: </span>
      <el-switch
        v-model="pcControlStore.isRealTime"
        :disabled="pcControlStore.switchDisabled"
        :active-text="t('common.realTimeData')"
        :inactive-text="t('common.fileData')"
        style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
        @change="switchChange" />
      <div>
        <el-divider>
          {{ pcControlStore.isRealTime ? t('common.equipmentConnect') : t('common.fileData') }}
        </el-divider>
        <!-- 实时数据  数据源发送订阅总消息  选项控制电源发送开关 -->
        <div v-if="pcControlStore.isRealTime && pcControlStore.realTimeSource" class="realSource">
          <!-- 有实时数据源 -->
          <div v-if="pcControlStore.realTimeSource.length > 0">
            <div
              v-for="item in pcControlStore.realTimeSource"
              :key="item.value"
              class="flex justify-between mt-4">
              <span class="realLabelFont">{{ item.label }}</span>
              <span class="realSwitch">
                <el-switch
                  v-model="item.checked"
                  class="ml-2"
                  style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                  @change="realSourceChange(item.checked, item.value)" />
              </span>
            </div>
          </div>
          <!-- 实时数据无设备 -->
          <div v-else class="realNoData flex justify-center">
            {{ t('common.equipmentMsg') }}
          </div>
          <!-- mec 融合服务器各自对应的选项 -->
          <div v-if="pcControlStore.selectDeviceValue && realDevice">
            <!-- 显示 -->
            <el-divider>{{ t('common.show') }}</el-divider>
            <div v-if="pcControlStore.selectDeviceValue.includes('mec')">
              <div class="realSource_options_one">
                <div
                  v-for="(item, index) in realMecOptions"
                  :key="index"
                  class="flex justify-between mt-2">
                  <span class="realLabelFont">{{ item.label }}</span>
                  <span class="realSwitch">
                    <el-switch
                      v-model="item.check"
                      class="ml-2"
                      style="--el-switch-on-color: #13ce66"
                      :disabled="
                        pcControlStore.dataType ? pcControlStore.dataType !== item.value : false
                      "
                      @change="dataTypeAction(item.check, item.value)" />
                  </span>
                </div>
              </div>
            </div>
            <!-- 融合服务只有一个降采样开关 -->
            <div v-else>
              <div class="realSource_options_one">
                <div
                  v-for="(item, index) in realPclOption"
                  :key="index"
                  class="flex justify-between mt-2">
                  <span class="realLabelFont">{{ item.label }}</span>
                  <span class="realSwitch">
                    <el-switch
                      v-model="item.check"
                      class="ml-2"
                      style="--el-switch-on-color: #13ce66"
                      @change="dataTypeAction(item.check, item.value)" />
                  </span>
                </div>
              </div>
            </div>
            <!-- v1.0.0-v1.1.3 单点位跟多点位视频方式不同，成都项目后（2023.9.20）都是以接收jpg格式展示 -->
            <div class="realSource_options_one">
              <el-select
                v-model="fusionVideo"
                :placeholder="t('common.video')"
                clearable
                :disabled="flagRecordFlag"
                @change="videoChange"
                @clear="videoClear">
                <el-option
                  v-for="item in videoOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
            </div>
            <el-divider>{{ t('common.recordMsg') }}</el-divider>
            <recordShow ref="RecordRef" @recording="recordingChange"></recordShow>
          </div>
        </div>

        <!-- 文件模式 侧边栏展示 -->
        <div v-else class="flex space-x-2">
          <span>{{ t('common.path') }}:</span>
          <p class="el-switch__label w-1/2 truncate ..." :title="pcControlStore.filePath">
            {{ pcControlStore.filePath }}
          </p>
          <el-button
            type="primary"
            size="small"
            :disabled="fileDisabled || pcControlStore.filePath != ''"
            @click="openFileDialog">
            {{ t('common.open') }}
          </el-button>
          <el-button
            type="primary"
            size="small"
            :disabled="!pcControlStore.filePath"
            @click="closeFile">
            {{ t('common.close') }}
          </el-button>
        </div>
      </div>
    </div>
    <div class="btn">
      <el-dialog
        v-model="showFileDialog"
        width="30%"
        center
        class="fileDialog"
        :lock-scroll="false"
        :modal="false"
        :destroy-on-close="true"
        :before-close="handleClose">
        <template #header>
          <span class="text-white"> {{ t('common.selectFile') }}</span>
          <div class="file-header-border"></div>
        </template>
        <SelectFile @confirm="openFileAction" />
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import IpPort from './config/IpPort.vue'
import WsClient, { setWsClient } from '@/basic_data/web_socket'
import { setBaseUrl } from '@/utils/http'
import { setStorageItems } from '@/utils/storage'
import { usePcControlStore } from '@/store/modules/pc_control'
import { computed, ref, reactive, defineEmits, watch } from 'vue'
import { usePlayerStore } from '@/store/modules/pc_player'
import SelectFile from '@/components/common/SelectFile.vue'
import recordShow from './config/recordShow.vue'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const pcControlStore = usePcControlStore()

// const sysStorage = getStorage('system_settings')
const emits = defineEmits(['clearCanvas'])
// 文件模式禁用切换框选
const fileDisabled = computed(() => pcControlStore.curPanelTab === 'attribute')
const RecordRef = ref() // 实例化
// 点云播放store
const playerStore = usePlayerStore()
// 控制文件选择对话框
const showFileDialog = ref<boolean>(false)
//设置mec 融合服务对应的选项
interface labelType {
  label: string
  value: string
  check: boolean
}
const realMecOptions = reactive<Array<labelType>>([
  {
    label: t('common.mecOriginal'),
    value: 'rawpcl',
    check: false,
  },
  {
    label: t('common.perceivedTarget'),
    value: 'pclobj',
    check: false,
  },
])
const realPclOption = reactive<Array<labelType>>([
  {
    label: t('common.perceivedTarget'),
    value: 'pclobj',
    check: false,
  },
])
//数据源是否启动
let realDevice = ref<boolean>(false)

// 多点位选择的视频值----成都项目后改为视频通用的选项值
const fusionVideo = ref<string>('')
let videoOptions = ref<Array<labelType>>([])
// 录制中or 视频禁用判断
const flagRecordFlag = ref<boolean>(true)
// 数据源非正常退出处理
watch(
  () => pcControlStore.dataSourceError,
  (newV) => {
    if (newV) {
      realSourceChange(false, '')
    }
  }
)
// websocket连接
const setConnect = (ip: string, port: number | string) => {
  console.log(111)
  pcControlStore.ip = ip
  pcControlStore.port = port
  setStorageItems('system_settings', JSON.stringify({ ip, port }))
  setWsClient(`ws://${ip}:${port}/ws`)
  // 设置请求路径,默认为本机
  setBaseUrl(`http://${ip}:${port}`)
}
// 断开连接
const disConnect = () => {
  if (!pcControlStore.isRealTime) {
    // 文件模式下关闭文件
    closeFile()
  } else {
    // 实时模式下断开数据源连接
    pcControlStore.selectDeviceValue ? realSourceChange(false, '') : ''
  }
  WsClient.disconnect()
  const ip = location.hostname,
    port = location.port || '21811'
  pcControlStore.ip = ip
  pcControlStore.port = port
  pcControlStore.wsConnected = false
  setBaseUrl(`http://${ip}:${port}`)
}
// 文件|实时数据开关切换事件,设置展示方式动作 isRealTime:true实时 false文件
const switchChange = (isRealTime: boolean) => {
  pcControlStore.isRealTime = isRealTime
  pcControlStore.deleteScenePoint()
  if (isRealTime) {
    //发送总订阅消息
    WsClient.sendCmd('listOnlineSources', {})
  }
  if (pcControlStore.selectDeviceValue && !isRealTime) {
    realSourceChange(false, '')
  }
}
//数据源（mec|| fusion）打开时获取视频列表--------------------
const getVideoListAction = () => {
  WsClient.sendCmd('getVideoStreamUrls', {
    viewClientName: sessionStorage.getItem('viewClientName'),
    dataSourceName: pcControlStore.selectDeviceValue,
    type: 'command',
  })
  // 获取数据源成功的回调
  WsClient.addListener('getVideoListSucceed', (data: any) => {
    // TODO mec发过来的是['192.168.1.2']融合服务器发过来是[{label:'',value:''}]
    videoOptions.value = data.urlArray.map((item: any) => {
      if (!item.value) {
        item.value = item.label
      }
      item.checked = false
      return item
    })
  })
}
//实时数据 ------------  数据源打开---------------------
const realSourceChange = (checked: boolean, name: string) => {
  realDevice.value = checked
  if (checked) {
    pcControlStore.setSelectDeviceValue(name)
    //发送总订阅消息
    WsClient.sendCmd('subscribeOnlineSource', {
      viewClientName: sessionStorage.getItem('viewClientName'),
      dataSourceName: name,
    })
    //获取视频接口数据
    getVideoListAction()
  } else {
    //判断是否录制还开启
    RecordRef.value?.flagRecording()
    //取消数据源订阅
    WsClient.sendCmd('unsubscribeOnlineSource', {
      viewClientName: sessionStorage.getItem('viewClientName'),
      dataSourceName: name,
      type: 'command',
    })
    //取消相关选项操作
    realMecOptions.forEach((element) => {
      element.check = false
    })
    realPclOption.forEach((element) => {
      element.check = false
    })
    if (pcControlStore.dataType) {
      dataTypeAction(false, '')
    }
    //取消数据源设置
    dataTypeAction(false, '')
    //融合服务器取消
    videoClear()
  }
}
// dataType mec或者融合服务器下选择一项的开关
const dataTypeAction = (checked: boolean, name: string) => {
  if (checked) {
    pcControlStore.setDataType(name)
    pcControlStore.setConnectDataAction(checked)
    //选点云可以展示视频
    flagRecordFlag.value = false
  } else {
    /**模式限定  只有实时数据时可以框选****陆博v1.1.0提出的要求
     * 不需要的话注释掉，然后工具栏去掉disabled
     */
    pcControlStore.selMode === 'select' ? pcControlStore.setSelMode('move') : ''
    //关闭操作+清空
    pcControlStore.setConnectDataAction(checked)
    //不选点云清除视频+视频不可用
    videoClear()
    flagRecordFlag.value = true
    setTimeout(() => {
      pcControlStore.closeRealPoint()
      emits('clearCanvas', true)
    }, 1000)
  }
}
//获取融合服务视频   请求的id
const getID = () => {
  let id = ''
  videoOptions.value.forEach((option) => {
    if (option.value == pcControlStore.fusionVideoName) {
      id = option.label
    }
  })
  // window.fusionVideoId = id
  return id
}
// 请求图片
const videoChange = (item: any) => {
  if (item) {
    // 先停再切
    pcControlStore.fusionVideoName !== item ? stopGetImage() : ''
    // 赋值
    pcControlStore.pictureShow = true
    pcControlStore.fusionVideoName = item
    // mec url字段没要求 融合服务器url需要对应的value值
    const urlMsg = item
    WsClient.sendCmd('getImage', {
      viewClientName: sessionStorage.getItem('viewClientName'),
      dataSourceName: pcControlStore.selectDeviceValue,
      stream: {
        id: getID(),
        url: urlMsg,
      },
      type: 'command',
    })
  }
}
//停止请求图片
const stopGetImage = () => {
  const urlMsg = fusionVideo.value
  WsClient.sendCmd('stopGetImage', {
    viewClientName: sessionStorage.getItem('viewClientName'),
    dataSourceName: pcControlStore.selectDeviceValue,
    stream: {
      id: getID(),
      url: urlMsg,
    },
    type: 'command',
  })
}
//停止请求+清除图片
const videoClear = () => {
  stopGetImage()
  setTimeout(() => {
    pcControlStore.pictureShow = false
    pcControlStore.fusionVideoName = ''
    pcControlStore.pictureSrc = ''
    fusionVideo.value = ''
  }, 1000)
}
//处理录制状态
const recordingChange = (flag: boolean) => {
  flagRecordFlag.value = flag
}
// 选择文件按钮事件
const openFileDialog = () => {
  showFileDialog.value = true
}
// 关闭文件点云
const closeFile = () => {
  setTimeout(() => {
    pcControlStore.closeFile()
  }, 1000)
}
const handleClose = () => {
  showFileDialog.value = false
}
// 打开文件动作
const openFileAction = (path: string) => {
  const type = path.substring(path.lastIndexOf('.') + 1)
  showFileDialog.value = false
  pcControlStore.filePath = path
  // 将文件打开标记为关闭, 成功打开文件后会在对应的回调中置为 true
  pcControlStore.fileOpened = false
  // 如果是自动播放则, 将播放按钮按下, 否则不按下
  playerStore.isPlay = playerStore.autoPlay
  //如果有图片，设置图片弹窗true
  // pcControlStore.pictureShow = path.includes('Img') ? true : false
  if (path.endsWith('.bag')) {
    WsClient.sendCmd('openFile', { filePath: path, fileType: type })
  } else {
    //提示不是bag文件
    ElMessage.error(t('common.selectFile'))
    pcControlStore.filePath = ''
  }
}
</script>

<style lang="scss" scoped>
.config-page {
  width: 100%;
  height: 80vh;
  padding: 1rem;
  box-sizing: border-box;
}
.realSource_options_one {
  padding: 0.5rem;
  background-color: #efeff1;
  border-radius: 5px;
  border: 1px solid #dedfe0;
  margin-bottom: 1rem;
  .el-select {
    width: 100%;
  }
}
:deep(.el-dialog) {
  background-color: #303133;
  color: #efeff1;
  border-radius: 1rem;
}
:deep(.el-dialog__header) {
  padding-left: 0px;
  padding-right: 0px;
  padding-bottom: 0px;
  margin: 0;
}
.file-header-border {
  margin-top: 10px;
  border-style: solid;
  border-bottom-width: 4px;
  border-color: #efeff1;
}
</style>
