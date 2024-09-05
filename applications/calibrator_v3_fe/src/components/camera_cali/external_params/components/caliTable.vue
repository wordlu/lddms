<template>
  <el-table :data="cameraCaliStore.caliTable" border>
    <!-- 名称 -->
    <el-table-column prop="name" :label="t('cameraCali.name')"> </el-table-column>
    <!-- 图像误差 -->
    <el-table-column prop="imgErr" :label="t('cameraCali.imgErr')">
      <template #default="scope">
        <span v-if="scope.row.imgErr === null || scope.row.imgErr === undefined">--</span>
        <CaliResultText v-else :err-value="scope.row.imgErr"></CaliResultText>
      </template>
    </el-table-column>
    <!-- 点云误差 -->
    <el-table-column prop="pcErr" :label="t('cameraCali.pcErr')">
      <template #default="scope">
        <span v-if="scope.row.pcErr === null || scope.row.pcErr === undefined">--</span>
        <CaliResultText v-else :err-value="scope.row.pcErr"></CaliResultText>
      </template>
    </el-table-column>
    <!-- 预览原始数据 -->
    <!-- <el-table-column :label="t('cameraCali.viewOriginData')"></el-table-column> -->
    <!-- 预览标定数据 -->
    <el-table-column :label="t('cameraCali.view')">
      <template #default="scope">
        <el-button v-if="scope.row.hasGrid" circle size="small" @click="handleViewData(scope.row)">
          <Icon icon="clarity:eye-line"></Icon>
        </el-button>
        <span v-else>--</span>
      </template>
    </el-table-column>
    <!-- 参与计算 -->
    <el-table-column :label="t('cameraCali.participating')">
      <template #default="scope">
        <el-switch v-if="scope.row.hasGrid" v-model="scope.row.enabled"></el-switch>
        <span v-else>--</span>
      </template>
    </el-table-column>
    <!-- 操作 -->
    <el-table-column :label="t('cameraCali.operation')" align="center">
      <template #default="scope">
        <el-button circle @click="handleDeleteItem(scope.row)"
          ><Icon icon="fluent:delete-16-regular"
        /></el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useI18n } from 'vue-i18n'
import CaliResultText from '@/components/camera_cali/components/cali_result_text.vue'
import {
  // uploadCurPc,
  // submitCurData,
  removeCaliedDataById,
  // deleteCurPc,
  // clearCurImg,
} from '@/api_v1/camera_source'
import { getServerStatic } from '@/api_v1/data_source'
import { useCameraModuleStore } from '@/store/modules/camera_cali_module'
import { useIndexStore } from '@/store/modules'
import { csvToArray } from '@/utils'
import { matrix4ToTf } from '@/utils/threeControl'
import { hasPc } from '@/basic_data/point_cloud'

const { t } = useI18n()
const cameraCaliStore = useCameraModuleStore()
const indexStore = useIndexStore()
// 删除
const handleDeleteItem = async (curData: any) => {
  // console.log('id', id)
  const deleteRes = await removeCaliedDataById(curData.id)
  if ([200, 201].includes(deleteRes.status)) {
    cameraCaliStore.deleteCurData(curData)
  }
}
// 预览
const handleViewData = (item: any) => {
  if (indexStore.isSingle) {
    const itemName = `extrinsic-data-${item.id}`
    cameraCaliStore.imgSrc = `/cali/api/s1/v1/user/server_static/${item.postImgUrl}`
    if (hasPc(itemName)) {
      cameraCaliStore.showCurPcData(itemName)
    } else {
      getServerStatic(item.pcUrl).then(async (res) => {
        const curPoints = await csvToArray(res)
        const matrix4Rest = matrix4ToTf(item.pc_info.matrix4)
        cameraCaliStore.createExtrinsicData(itemName, matrix4Rest, curPoints)
        cameraCaliStore.showCurPcData(itemName)
      })
    }
  } else {
    // 预览标定图片
    cameraCaliStore.imgSrc = item.postImgUrl
    // 预览标定点云
    cameraCaliStore.showCurPcData(item.itemName)
  }
}
</script>
