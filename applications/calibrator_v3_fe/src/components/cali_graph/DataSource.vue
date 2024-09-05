<template>
  <div class="container">
    <div class="btn_area">
      <el-button type="primary" size="small" @click="handleCreateNode">
        {{ t('caliGraph.createPole') }}
      </el-button>
      <el-button type="primary" size="small" @click="addGlobalData">
        {{ t('caliGraph.addGlobalData') }}
      </el-button>
      <el-button type="primary" size="small" @click="exportGlobalData">
        {{ t('caliGraph.exptGlobalCali') }}
      </el-button>
      <el-button type="primary" size="small" @click="handleDeleteAll">
        {{ t('lidar.delAllData') }}
      </el-button>
    </div>
    <div class="basic_tree_nodes">
      <el-table :data="nodeData">
        <!-- 雷达名称 -->
        <el-table-column :label="t('caliGraph.poleName')" prop="name"></el-table-column>
        <!-- 雷达类别 -->
        <el-table-column :label="t('caliGraph.upperPole')" prop="preNodeName">
          <template #default="scope">
            <span>
              {{ scope.row.preNodeName || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column :label="t('caliGraph.isCenter')" prop="isCenter">
          <template #default="scope">
            <span>
              {{ scope.row.isCenter ? t('caliGraph.yes') : '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column :label="t('lidar.operation')">
          <template #default="scope">
            <div class="flex">
              <Icon icon="iconamoon:edit" class="icon" @click="toEdit(scope.row)" />
              <Icon icon="uil:file-export" class="icon ml-2" @click="exportMatrix(scope.row)" />
              <Icon
                icon="mi:delete"
                class="icon ml-2 delete"
                @click="handleDelete(scope.$index, scope.row)" />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
  <nodeConfig
    ref="nodeConfigRef"
    :node-all="nodeAll"
    :has-center="hasCenter"
    @add-node="handleAddNode"></nodeConfig>

  <UploadFileDialog
    ref="uploadFileDialogRef"
    accept-file-type=".json"
    :file-num-limit="100"
    :dialogVisible="dialogVisible"
    :progressVal="progressVal"
    @send-cancel="handleCloseDialog"
    @update-file-list="handleUploadFileList"></UploadFileDialog>
</template>
<script lang="ts" setup>
import nodeConfig from './nodeConfig.vue'
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import UploadFileDialog from './uploadFileDialog.vue'
import { useNodeData } from '@/hooks/caliGraph'
import { useI18n } from 'vue-i18n'

const emits = defineEmits<{
  (e: 'update-node', data: any): void
}>()
const { t } = useI18n()

const nodeConfigRef = ref()

const {
  nodeData,
  nodeAll,
  hasCenter,
  addNode,
  handleFile,
  deleteNode,
  deleteAllNode,
  exportGlobalData,
  exportMatrix,
} = useNodeData()

const dialogVisible = ref<boolean>(false)
const progressVal = ref<number>(0)

const editNode = ref<any>({}) // 当前正在编辑的杆位节点

function handleCloseDialog() {
  dialogVisible.value = false
}
function handleUploadFileList(files) {
  const fileData = []
  let completeFile = 0
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const reader = new FileReader()

    // 读取文件内容
    reader.onload = function (e) {
      completeFile++
      const contents = e.target.result
      const json = JSON.parse(contents) // 将文件内容解析为 JSON 对象
      fileData.push({ name: file.name, content: json })
      if (completeFile === files.length) {
        handleFile(fileData)
        updateGraph()
      }
    }

    // 读取文件
    reader.readAsText(file.raw)
  }
}

function updateGraph() {
  const data1: any = []
  const maps: any = []
  nodeData.value.forEach((i) => {
    data1.push({ name: i.name, level: i.ancestors.length || 0 })
    if (i.preNodeId) {
      maps.push({ target: i.name, source: i.preNodeName })
    }
  })
  setTimeout(() => {
    emits('update-node', { data: data1, maps })
  })

  dialogVisible.value = false
}
// 添加一个杆位
function handleAddNode(data: any) {
  addNode(data, !editNode.value.id)
  updateGraph()
}

// 进入杆位编辑页面
function toEdit(node: any) {
  editNode.value = node
  nodeConfigRef.value.setDialogVisible(true, node)
}

// 删除一个指定的节点
function handleDelete(index: number, node: any) {
  const success = deleteNode(index, node)
  if (success) {
    updateGraph()
  }
}

const handleCreateNode = () => {
  nodeConfigRef.value.setDialogVisible(true)
}

// 添加全局标定数据
function addGlobalData() {
  dialogVisible.value = true
}

// 删除所有数据
function handleDeleteAll() {
  deleteAllNode()
  updateGraph()
}
</script>

<style lang="scss" scoped>
.icon {
  font-size: 16px;
  cursor: pointer;
  &.delete {
    // color: $color-err;
  }
}
</style>
