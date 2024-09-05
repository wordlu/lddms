<template>
  <el-table
    ref="singleTableRef"
    :data="props.caliTable"
    border
    highlight-current-row
    @current-change="handleCurrentChange">
    <!-- 名称 -->
    <el-table-column prop="id" label="id"> </el-table-column>
    <!-- <el-table-column prop="name" :label="t('cameraCali.name')"> </el-table-column> -->
    <!-- 图像误差 -->
    <el-table-column :label="t('cameraCali.imgErr')">
      <template #default="scope">
        <span v-if="scope.row.imgErr === null || scope.row.imgErr === undefined">--</span>
        <CaliResultText v-else :err-value="scope.row.imgErr"></CaliResultText>
      </template>
    </el-table-column>
    <!-- 点云误差 -->
    <!-- <el-table-column prop="pcErr" :label="t('cameraCali.pcErr')"> </el-table-column> -->

    <el-table-column :label="t('cameraCali.image')">
      <template #default="scope">
        <!-- 原始图像 -->
        <el-tooltip :content="t('cameraCali.originImage')">
          <el-button circle size="small" @click.stop="handleViewPicture(scope.row.orgImgUrl)">
            <Icon icon="cib:origin"></Icon>
          </el-button>
        </el-tooltip>
        <!-- 标定图像 -->
        <el-tooltip :content="t('cameraCali.postImage')">
          <el-button
            v-if="scope.row.hasGrid"
            circle
            size="small"
            @click.stop="handleViewPicture(scope.row.postImgUrl)">
            <Icon icon="bi:grid"></Icon>
          </el-button>
          <span v-else>--</span>
        </el-tooltip>
        <!-- 去畸变图像 -->
        <el-tooltip v-if="scope.row.undistImgUrl" :content="t('cameraCali.undistImage')">
          <el-button circle size="small" @click.stop="handleViewPicture(scope.row.undistImgUrl)">
            <Icon icon="bi:square"></Icon>
          </el-button>
        </el-tooltip>
      </template>
    </el-table-column>
    <!-- 参与计算 -->
    <el-table-column :label="t('cameraCali.participating')" width="88px">
      <template #default="scope">
        <el-switch v-if="scope.row.hasGrid" v-model="scope.row.enabled"></el-switch>
        <span v-else>--</span>
      </template>
    </el-table-column>
    <!-- 操作 -->
    <el-table-column :label="t('cameraCali.operation')" align="center" width="72px">
      <template #default="scope">
        <el-button circle @click="handleDeleteItem(scope.row.id)"
          ><Icon icon="fluent:delete-16-regular"
        /></el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import CaliResultText from '@/components/camera_cali/components/cali_result_text.vue'
import emitt from '@/utils/eventBus'
import { Icon } from '@iconify/vue'
import { useI18n } from 'vue-i18n'
import type { IntrinsicTableItemType } from '@/components/camera_cali/@types'
import { ElTable } from 'element-plus'
const { t } = useI18n()

const currentRow = ref()
const singleTableRef = ref<InstanceType<typeof ElTable>>()

const props = defineProps({
  caliTable: {
    type: Array<IntrinsicTableItemType>,
    default: [],
  },
  currId: {
    type: Number,
    default: -1,
  },
})
const handleCurrentChange = (val: IntrinsicTableItemType | undefined) => {
  currentRow.value = val
  if (val) {
    emits('highLightId', val.id)
  }
  // const {id} = val ||
}
//
const emits = defineEmits<{
  (e: 'updateParamsStatus', value: boolean): void
  (e: 'deleteItem', value: number): void
  (e: 'changeItemEnabled', val: boolean, id: number): void
  (e: 'viewPicture', val: string): void
  (e: 'highLightId', val: number): void
}>()
const handleDeleteItem = (id: number) => {
  if (currentRow.value?.id === id) {
    currentRow.value = undefined
  }
  emits('deleteItem', id)
}
//
const handleViewPicture = (picUrl: string) => {
  emits('viewPicture', picUrl)
}

const handleHighLightRow = (findFullIdx: string) => {
  const findRow = props.caliTable.find((item) => {
    return findFullIdx === `intrinsic${item.id}`
  })
  if (findRow) {
    currentRow.value = findRow
    singleTableRef.value!.setCurrentRow(findRow)
    handleViewPicture(findRow.postImgUrl)
  }
}

onBeforeUnmount(() => {
  emitt.off('intrinsic_highlight')
})

watch(
  () => props.currId,
  (newValue) => {
    const itemName = `intrinsic${newValue}`
    handleHighLightRow(itemName)
  },
  { deep: true }
)

onMounted(() => {
  emitt.on('intrinsic_highlight', (data: string) => {
    handleHighLightRow(data)
  })
})
</script>
