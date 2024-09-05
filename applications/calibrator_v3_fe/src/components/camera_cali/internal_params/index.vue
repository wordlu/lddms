<template>
  <TabContents>
    <template #params_setting>
      <ParamSettingArea
        ref="paramSettingAreaRef"
        @update-params-status="handleChangeParamsStatus"
        @update-camera-type="changeCameraType"></ParamSettingArea>
    </template>
    <template #cali_data>
      <div class="tool">
        <PcController ref="pcRef"></PcController>
      </div>
      <CaliDataArea></CaliDataArea
    ></template>
    <template #cali_result><CaliResultArea></CaliResultArea></template>
  </TabContents>
</template>
<script lang="ts" setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import TabContents from '@/components/camera_cali/components/TabContents.vue'
import ParamSettingArea from './components/paramSettingArea.vue'
import {
  setCameraPos,
  // setCameraUp,
} from '@/basic_data/point_cloud'
import { setCameraView } from '@/basic_data/scene_data'
import CaliDataArea from './components/caliDataArea.vue'
import CaliResultArea from './components/caliResultArea.vue'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import PcController from '@/components/pc_contorl/pcControllerNoTab.vue'

const pcRef = ref()

const paramSettingAreaRef = ref()
const cameraCaliStore = useCameraModuleStore()
//
const handleChangeParamsStatus = (status: boolean) => {
  if (!status) {
    cameraCaliStore.setCaliDataTabDisabled(true)
    cameraCaliStore.setCaliResultTabDisabled(true)
  } else {
    cameraCaliStore.setCaliDataTabDisabled(false)
    cameraCaliStore.setCaliResultTabDisabled(true)
  }
}

const changeCameraType = (type: string) => {
  cameraCaliStore.cameraType = type
}
onMounted(() => {
  cameraCaliStore.pageSign = 1
  cameraCaliStore.createInsChessBoardGroupList()
  setCameraView('mount')

  // azimuthalChange,polarChange
  setTimeout(() => {
    pcRef.value.azimuthalChange(0)
    pcRef.value.polarChange(180)
    setCameraPos(0, 0, -2)
  }, 0)
})

onBeforeUnmount(() => {
  cameraCaliStore.destroyInsChessBoardGroupList()
  setCameraView('unmount')
  setTimeout(() => {
    setCameraPos(0, 0, 30)
  }, 0)
})
</script>
