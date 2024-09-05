<template>
  <el-dialog
    v-model="dialogVisible"
    :title="t('caliGraph.createPole')"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    :destroy-on-close="true"
    width="820px"
    class="cali-graph-node-config">
    <div class="content">
      <el-form
        ref="matrixFormRef"
        size="small"
        :model="formData"
        :rules="rules"
        label-width="150px"
        require-asterisk-position="right">
        <!-- 输入当前的雷达名称 -->
        <el-form-item :label="t('caliGraph.poleName')" prop="name" required>
          <el-input v-model="formData.name"></el-input>
        </el-form-item>
        <!-- 是否是中心杆位-新增时：看是否已存在中心杆，如果已存在则不显示该项 -->
        <el-form-item
          v-if="!formData.id && !hasCenter"
          :label="t('caliGraph.isCenter')"
          prop="isCenter">
          <el-switch v-model="formData.isCenter" class="mr-4" />
          <el-button v-if="formData.isCenter" type="primary" @click="uploadTag = 'pole'">
            {{ t('caliGraph.upGlobalCali') }}
          </el-button>
        </el-form-item>
        <!-- 是否是中心杆位-编辑时：看是本杆是否是中心杆，如果是则显示该项 -->
        <el-form-item
          v-else-if="formData.id && formData.isCenter"
          :label="t('caliGraph.isCenter')"
          prop="isCenter">
          <el-switch v-model="formData.isCenter" :disabled="formData.id" class="mr-4" />
          <el-button type="primary" @click="uploadTag = 'pole'">
            {{ t('caliGraph.upGlobalCali') }}
          </el-button>
        </el-form-item>
        <el-form-item v-if="!formData.isCenter" :label="t('caliGraph.upperPole')">
          <el-select
            v-if="!formData.isCenter"
            v-model="formData.preNodeId"
            :placeholder="t('caliGraph.selectHolder')"
            class="mr-4">
            <el-option
              v-for="item in nodeAll"
              :key="item.name"
              :label="item.name"
              :value="item.id"></el-option>
          </el-select>
          <el-button type="primary" @click="uploadTag = 'pole'">
            {{ t('caliGraph.upGlobalCali') }}
          </el-button>
        </el-form-item>

        <template v-if="!formData.isCenter">
          <el-form-item :label="t('caliGraph.upperMatrix')" prop="preMatrix">
            <MatrixArea
              :matrix="formData.preMatrix"
              @update-matrix="handleUpdateMatrix"></MatrixArea>
            <el-button type="primary" @click="uploadTag = 'pre'">
              {{ t('caliGraph.upload') }}
            </el-button>
          </el-form-item>
        </template>

        <el-form-item :label="t('caliGraph.mainMatrix')" prop="preMatrix">
          <MatrixArea :matrix="formData.mainMatrix" @update-matrix="handleMainMatrix"></MatrixArea>
          <el-button type="primary" @click="uploadTag = 'main'">
            {{ t('caliGraph.upload') }}
          </el-button>
        </el-form-item>

        <el-form-item :label="t('caliGraph.sideMatrix')" prop="preMatrix">
          <template v-for="(item, index) in formData.sideMatrix" :key="index">
            <MatrixArea
              :matrix="item"
              @update-matrix="
                (val, idx) => {
                  handleSideMatrix(val, idx, index)
                }
              "></MatrixArea>
            <div class="mb-2">
              <el-button type="primary" @click="uploadSideMatrix(index)">
                {{ t('caliGraph.upload') }}
              </el-button>
              <el-button v-if="index === 0" type="primary" @click="addSideLidar">
                {{ t('caliGraph.addSideLidar') }}
              </el-button>
              <el-button v-else @click="deleteSideLidar(index)">
                {{ t('caliGraph.delete') }}
              </el-button>
            </div>
          </template>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel(matrixFormRef)">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleConfirm(matrixFormRef)">
          {{ t('common.confirm') }}
        </el-button>
      </div>
    </template>

    <UploadFileDialog
      ref="uploadFileDialogRef"
      accept-file-type=".json"
      :file-num-limit="uploadTag === 'pole' ? 4 : 1"
      :dialogVisible="!!uploadTag"
      @send-cancel="uploadTag = ''"
      @update-file-list="handleUploadFile"></UploadFileDialog>
  </el-dialog>
</template>

<script setup lang="ts">
import MatrixArea from './matrixArea.vue'
import UploadFileDialog from './uploadFileDialog.vue'

import { ref, reactive, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useI18n } from 'vue-i18n'

const emits = defineEmits<{
  (e: 'add-node', data: any): void
}>()

const props = defineProps<{
  nodeAll: any[]
  hasCenter: boolean
}>()

const { t } = useI18n()
const uploadFileDialogRef = ref() // 上传节点实例

let sideMatrixIndex = -1
const dialogVisible = ref<boolean>(false) // 控制根节点弹窗的显示
/**
 * 上传文件的标识
 * pole-上传本杆位的多个标定文件
 * pre-标识上传的是杆位至上级的标定矩阵
 * main-标识上传的是主雷达至地面的矩阵
 * side-标识辅雷达至主雷达的标定矩阵
 */
const uploadTag = ref<string>('')
// ref
const matrixFormRef = ref<FormInstance>()

// 表单数据
const formData = reactive<any>({
  id: '',
  name: '', // 杆位名称
  isCenter: false, // 是否是中心杆位
  preNodeId: '', // 上级杆位名称
  preNodeName: '', // 上级杆位名称
  preMatrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], // 杆位至上级杆位的标定矩阵
  mainMatrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], // 主雷达至地面的标定矩阵
  sideMatrix: [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]], // 辅雷达至主雷达的标定矩阵
})
// 表单校验规则
const rules = reactive<FormRules>({
  // name: [{ required: true, message: t('common.requiredField'), trigger: 'blur' }],
  name: [{ validator: validateName, trigger: 'blur' }],
  preNodeId: [{ required: true, message: t('matrix.preNodeReqMsg'), trigger: 'change' }],
})

onMounted(() => {})

function validateName(rule: any, value: any, callback: any) {
  if (value === '') {
    callback(new Error(t('common.requiredField')))
  } else {
    if (!formData.id && props.nodeAll.findIndex((i) => i.name === value) > -1) {
      return callback(new Error(t('caliGraph.nameErrorTip')))
    }
    callback()
  }
}

// 设置展示
const setDialogVisible = (val: boolean, current?: any) => {
  dialogVisible.value = val
  if (!val) {
    // 关闭弹窗时，重置表单数据
    resetFormData()
  }
  // 存在current时，表示编辑，为表单赋值
  if (current) {
    console.log(current)
    for (let key in current) {
      if (Object.hasOwnProperty.call(current, key)) {
        formData[key] = current[key]
      }
    }
  }
}

// 更新至上级杆位的矩阵
const handleUpdateMatrix = (val: number, idx: number) => {
  formData.preMatrix[idx] = val
}

// 更新主雷达的标定矩阵
function handleMainMatrix(val: number, idx: number) {
  formData.mainMatrix[idx] = val
}

// 更新辅雷达的标定矩阵
function handleSideMatrix(val: number, idx: number, index: number) {
  formData.sideMatrix[index][idx] = val
}

// 辅雷达可以有多个，添加一个辅雷达
function addSideLidar() {
  formData.sideMatrix.push([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
}

// 删除一个辅雷达
function deleteSideLidar(index: number) {
  formData.sideMatrix.splice(index, 1)
}

// 取消
const handleCancel = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  setDialogVisible(false)
  formEl.resetFields()
}

// 确认
const handleConfirm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  await formEl.validate((valid: any, fields: any) => {
    if (valid) {
      emits('add-node', { ...formData })
      formEl.resetFields()
      setDialogVisible(false)
      return
    } else {
      console.warn('error submit!', fields)
    }
  })
}
//
defineExpose({ setDialogVisible })

// 上传文件完成
function handleUploadFile(files) {
  console.log(files)
  let completeFile = 0 // 读文件为异步操作，记录已读取文件数量，当全部读取完毕时进行处理
  const sideMatrix: any[] = [] // 记录辅雷达矩阵，如果有上传以上传为准，如果没有则formData里默认存在一个辅雷达

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const reader = new FileReader()

    // 读取文件内容
    reader.onload = function (e) {
      completeFile++
      const json = JSON.parse(e.target.result) // 将文件内容解析为 JSON 对象
      let res = []
      // 读取文件内的标定矩阵数据
      console.log(json, json.matrix4)
      if (json.matrix4) {
        res = json.matrix4.flat()
      } else {
        res = json.calibrations[0].matrix4.flat()
      }

      if (uploadTag.value === 'pole') {
        // 如果是一次性上传本杆位的多个文件，则匹配文件名区分是哪个矩阵
        if (/^\d+_\d+\.json$/.test(file.name)) {
          formData.preMatrix = res
        } else if (/M_GND_\d+\.json/.test(file.name)) {
          formData.mainMatrix = res
        } else if (/S\d+_M_\d+\.json/.test(file.name)) {
          sideMatrix.push(res)
        }
      } else if (uploadTag.value === 'side') {
        console.log(sideMatrixIndex)
        formData.sideMatrix[sideMatrixIndex] = res
      } else {
        // 如果是单独上传至不同矩阵，则直接给指定的矩阵赋值
        formData[`${uploadTag.value}Matrix`] = res
      }
      if (completeFile === files.length) {
        uploadTag.value = ''
        if (sideMatrix.length > 0) {
          formData.sideMatrix = sideMatrix
        }
      }
    }

    // 读取文件
    reader.readAsText(file.raw)
  }
}

function uploadSideMatrix(index) {
  uploadTag.value = 'side'
  sideMatrixIndex = index
}

function resetFormData() {
  formData.id = ''
  formData.name = ''
  formData.isCenter = false
  formData.preNodeId = ''
  formData.preNodeName = ''
  formData.preMatrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
  formData.mainMatrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
  formData.sideMatrix = [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]]
}
</script>

<style scoped lang="scss">
.content {
  max-height: 500px;
  overflow: auto;
}
</style>
<style>
.cali-graph-node-config .el-form-item__content {
  display: block;
}
</style>
