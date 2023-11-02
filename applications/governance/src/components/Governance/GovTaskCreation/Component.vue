<template>
  <div class="container">
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item :to="{ path: '/governance/overview' }">治理集成</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/governance/tasks' }">治理任务</el-breadcrumb-item>
      <el-breadcrumb-item>手动触发</el-breadcrumb-item>
    </el-breadcrumb>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="form" status-icon>
      <el-form-item label="任务名称">
        <el-input v-model="form.name"  />
      </el-form-item>
      <el-form-item label="任务描述">
        <el-input v-model="form.desc" />
      </el-form-item>
      <el-form-item label="方案">
        <el-select @change="selectProposal" v-model="form.proposal" placeholder="请选择方案" style="width: 100%">
          <el-option v-for="item in proposalArray" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="方案内容">
        <el-input
          class="content"
          v-model="textarea"
          :rows="5"
          disabled
          placeholder="方案内容"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitForm(formRef)">确认</el-button>
        <el-button @click="cancel">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import axios from "axios"
import { ArrowRight } from "@element-plus/icons-vue"
import { ref, reactive } from "vue"
import gostore from '@/services/governance-store'
import { findAll, funcGovernanceTask } from '@/api/jsonApi'
import jsCookie from 'js-cookie'
import { ElMessage } from 'element-plus'
import type { FormRules } from "element-plus"

interface Row {
  proposal: '',
  name: '',
  desc: ''
}

const formRef = ref()
// const formSize = ref('default')
const form = reactive<Row>({
  proposal: '',
  name: '',
  desc: ''
})

const rules = reactive<FormRules<Row>>({
  proposal: [
    { required: true, message: '请选择方案', trigger: 'blur' },
  ],
})

const proposalArray = ref<any>([])
const textarea = ref<any>(null)

const selectProposal = (val:any) => {
  const data = proposalArray.value.find((it:any) => it.id === val)
  textarea.value = JSON.stringify(data)
}

const submitForm = async (formEl: any) => {
  console.log(formEl)
  if (!formEl) return
  await formEl.validate((valid: any, fields: any) => {
    if (valid) {
      creation()
    } else {
      console.log('error submit!', fields)
    }
  })
}

const creation = () => {
  try {
    const params = {
      "proposal-id": form.proposal,
      "cat": "手动",
      "name": form.name,
      "desc": form.desc
    }
    funcGovernanceTask(params).then((res) => {
      ElMessage({
        message: '手动触发任务成功',
        type: 'success',
      })
      window.history.pushState(null,'',`/governance/tasks`)
    }).catch(err => {
      const {response: {data: {errorMessage}}} = err
      ElMessage({
        message: errorMessage ? errorMessage : '添加失败',
        type: 'error',
      })
    })
  } catch (error) {
    console.log(error)
  }
}

const cancel = () => {
  window.history.pushState(null, '', `/governance/tasks`)
}

const queryGovTasksData = () => {
  try {
    findAll('proposals', {}).then((res: any) => {
      gostore.reset()
      gostore.sync(res.data)
      proposalArray.value = gostore.findAll('proposals')
    }).catch((err: any) => {
      console.log(err, 'err')
    })
  } catch (error) {
    console.log(error)
  }
}

queryGovTasksData()

</script>

<style lang="scss" scoped>
.ver-mid {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.el-button--primary {
  background: #FF7900;
  border: none;
}

.container {
  display: flex;
  flex-direction: column;
  margin: 0 30px;

  .bread-font {
    font-weight: 700;
  }

  .form {
    margin-top: 15px;
    flex-grow: 1;
    border: 1px solid transparent;
    // display: flex;
    // flex-direction: row;
  }
}
</style>