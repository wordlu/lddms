<template>
  <TabContents :caliResultTabVisible="false">
    <template #params_setting>
      <ParamSettingArea @update-params-status="handleChangeParamsStatus"></ParamSettingArea>
    </template>
    <template #cali_data>
      <div class="tool">
        <PcController ref="pcRef"></PcController>
      </div>
      <CaliDataArea></CaliDataArea>
    </template>
  </TabContents>
</template>
<script setup lang="ts">
import ParamSettingArea from './components/paramSettingArea.vue'
import CaliDataArea from './components/caliDataArea.vue'
import TabContents from '@/components/camera_cali/components/TabContents.vue'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import PcController from '@/components/pc_contorl/pcControllerNoTab.vue'

import { onMounted, onBeforeUnmount, ref } from 'vue'
import { deletAllMapData } from '@/api_v1/camera_source'
// import SetPointSize from '@/components/components/setPointSize.vue'
const pcRef = ref()
const cameraCaliStore = useCameraModuleStore()
const handleChangeParamsStatus = (status: boolean) => {
  if (!status) {
    cameraCaliStore.setCaliDataTabDisabled(true)
    cameraCaliStore.setCaliResultTabDisabled(true)
  } else {
    cameraCaliStore.setCaliDataTabDisabled(false)
    cameraCaliStore.setCaliResultTabDisabled(true)
  }
}
onMounted(async () => {
  // pcRef.value.selModeChange('move')
  cameraCaliStore.pageSign = 3
  const res = await deletAllMapData()
  if ([200, 201].includes(res.status)) {
    cameraCaliStore.removeAllMapData()
  }
})
onBeforeUnmount(() => {
  cameraCaliStore.removeAllMapData()
})
</script>
