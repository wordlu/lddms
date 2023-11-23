<template>
  <div class="container">
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">系统管理</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">用户</el-breadcrumb-item>
      <el-breadcrumb-item>创建用户</el-breadcrumb-item>
    </el-breadcrumb>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="form" status-icon>
      <el-form-item label="账号" :rules="[
        {
          required: true,
          message: '请输入账号',
          trigger: 'blur',
        },
        
      ]" prop="username">
        <el-input v-model="form.username" />
      </el-form-item>

      <el-form-item label="用户姓名" :rules="[
        {
          required: true,
          message: '请输入用户姓名',
          trigger: 'blur',
        },
        {
          message: '请输入用户姓名',
          trigger: ['blur', 'change'],
        },
      ]" prop="name" >
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="公司">
        <el-input v-model="form.company" />
      </el-form-item>
      <el-form-item label="邮箱" :rules="[
        {
          required: true,
          message: '请输入邮箱地址',
          trigger: 'blur',
        },
        {
          type: 'email',
          message: '请输入正确的邮箱地址',
          trigger: ['blur', 'change'],
        },
      ]" prop="email">
        <el-input v-model="form.email" />
      </el-form-item>
      <el-form-item label="密码" prop="password" :rules="[
        { required: true,
          validator: validatePass,
          trigger: 'blur',
        },
      ]">
        <el-input type="password" v-model="form.password" />
      </el-form-item>
      <el-form-item label="再次输入密码" prop="sec" :rules="[
        { required: true,
          validator: validatePass,
          trigger: 'blur',
        },
      ]">
        <el-input type="password" v-model="form.sec" />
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
import jsCookie from 'js-cookie'
import { ElMessage ,FormRules } from 'element-plus'

interface Row {
  username: '',
  name: '',
  company: '',
  password: '',
  email: '',
  sec: ''
}

const formRef = ref()
// const formSize = ref('default')
const form = reactive<Row>({
  username: '',
  password: '',
  name: '',
  company: '',
  email: '',
  sec: ''
})

const validatePass = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请输入密码'))
  } else {
    if (form.sec !== '') {
      if (!formRef.value) return
      formRef.value.validateField('checkPass', () => null)
    }
    callback()
  }
}

const validatePass2 = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请确认密码'))
  } else if (value !== form.password) {
    callback(new Error("两次密码不一致!"))
  } else {
    callback()
  }
}

const rules = reactive<FormRules<Row>>({
  username: [
  ],
  name: [
  ],
  
  email: [
  ],
  password: [
    { validator: validatePass, trigger: 'blur' }
  ],
  sec:[
    { validator: validatePass2, trigger: 'blur' }
  ]
})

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
    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "Ld-Project": window.server.client_name,
      "Authorization": jsCookie.get('Token')
    }
    axios.post(`http://${window.server.ssoPrefix}/api/access-policy/users`, {
      username: form.username,
      email: form.email,
      password: form.password,
      attributes: {
        company: [form.company],
        name: [form.name]
      }
    }, {
      headers: headers
    }).then((res) => {
      console.log(res)
      // window.location = "/userlist"
      ElMessage({
        message: '添加成功',
        type: 'success',
      })
      window.history.pushState(null, '', `/dmsshell/userlist`)
    }).catch(err => {
      const { response: { data: { errorMessage } } } = err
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
  // window.location = "/userlist"
  window.history.pushState(null, '', `/dmsshell/userlist`)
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
    // border: 1px solid grey;
    // display: flex;
    // flex-direction: row;
  }
}
</style>