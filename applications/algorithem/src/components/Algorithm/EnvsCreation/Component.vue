<template>
  <div class="container">
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item :to="{ path: '/algorithem/algorithempanel' }">算法库</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/algorithem/envs' }">环境</el-breadcrumb-item>
      <el-breadcrumb-item>创建环境</el-breadcrumb-item>
    </el-breadcrumb>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="form" status-icon>
      <el-form-item label="环境名称" prop="name">
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="环境描述">
        <el-input v-model="form.description" />
      </el-form-item>
      <el-form-item label="执行环境" prop="runtime">
        <el-select v-model="form.runtime" placeholder="请选择执行环境" style="width: 100%">
          <el-option v-for="item in runtimeArray" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="类型" prop="cat">
        <el-select v-model="form.cat" placeholder="请选择类型" style="width: 100%">
          <el-option v-for="item in catArray" :key="item" :label="item" :value="item" />
        </el-select>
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
import { addItem } from '@/api/jsonApi'
import type { FormRules } from "element-plus"

interface Row {
  name: string,
  runtime: string,
  description: string,
  cat: string,
}

const formRef = ref()
// const formSize = ref('default')
const form = reactive<Row>({
  name: '',
  runtime: 'python',
  description: '',
  cat: ''
})

const rules = reactive<FormRules<Row>>({
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
  ],
  runtime: [
    { required: true, message: '请选择执行环境', trigger: 'blur' },
  ],
  cat: [
    { required: true, message: '请选择类型', trigger: 'blur' },
  ],
})

const runtimeArray = ref<any>([{ name: 'python', value: 'python' }])
const catArray = ref<any>(['算法类型', '感知', '场景库', '评测', '其它'])

const submitForm = async (formEl: any) => {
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
    // 1.创建环境
    // 2.关联version
  } catch (error) {
    console.log(error)
  }
}

const cancel = () => {
  window.history.pushState(null, '', `/algorithem/envs`)
}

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


.el-tabs__item.is-active {
  color: #FF7900;
}

.container {
  display: flex;
  flex-direction: column;
  margin: 0 30px;

  .btns {
    padding-top: 40px;
  }

  .bread-font {
    font-weight: 700;
  }

  .form {
    margin-top: 15px;
    flex-grow: 1;
    border: 1px solid transparent;
  }
}
</style>