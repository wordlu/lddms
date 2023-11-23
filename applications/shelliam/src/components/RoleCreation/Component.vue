<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">系统管理</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/rolelist' }">角色</el-breadcrumb-item>
            <el-breadcrumb-item>创建角色</el-breadcrumb-item>
        </el-breadcrumb>
        <el-form  ref="formRef" :model="form"
            label-width="120px" 
            class="form" status-icon>
            
            <el-form-item label="角色名" :rules="[
        {
          required: true,
          message: '请输入角色名',
          trigger: 'blur',
        },
        {
          message: '请输入角色名',
          trigger: ['blur', 'change'],
        },
      ]" prop="name">
                <el-input v-model="form.name" />
            </el-form-item>
            <el-form-item label="角色描述">
                <el-input v-model="form.description" />
            </el-form-item>
            <el-form-item label="关联项目">
                <el-select v-model="select" class="m-2" placeholder="Select" size="large" @change="selectChange">
                    <el-option
                        v-for="item in options"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    />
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
import  { ArrowRight } from "@element-plus/icons-vue"
import  { ref, reactive, onMounted } from "vue"
import jsCookie from 'js-cookie'
import { ElMessage } from 'element-plus'
import type { FormRules } from "element-plus"

interface Row {
    name: '',
    description: '',
    clientId: '',
}

interface Option {
    id: String,
    value: String,
    label: String
}

const select = ref('')
const options = ref<Option[]>([])

const formRef = ref()
const form = reactive<Row>({
    name: '',
    description: '',
    clientId: '',
})

onMounted(() => {
    try {

        const headers = {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Ld-Project": window.server.client_name,
          "Authorization": jsCookie.get('Token')
        }
        axios.get(`http://${window.server.ssoPrefix}/api/access-policy/clients`, {
            params: {},
            headers: headers
          }).then((res) => {
                options.value = res.data.map((x:any) => { return { id: x.id, value: x.clientId, label: x.clientId}})
                select.value = options.value[0].value
                form.clientId = options.value[0].id
            })
    } catch (error) {
        console.log(error)
    }
})

const rules = reactive<FormRules<Row>>({
  name: [
  ],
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
        axios.post(`http://${window.server.ssoPrefix}/api/access-policy/clients/` + form.clientId + "/roles", {
                "name": form.name,
                "description": form.description
            }, {
                headers: headers
            }).then((res) => {
                ElMessage({
                message:  '添加成功',
                type: 'success',
                })

                window.history.pushState(null,'',`/dmsshell/rolelist`)
            }).catch(err => {
                const {response: {data: {errorMessage}}} = err
                ElMessage({
                    message: errorMessage ? errorMessage : '操作失败',
                    type: 'error',
                })
            })
    } catch (error) {
        console.log(error)
    }
}

const selectChange = () => {
    const find = options.value.find(x => x.value === select.value)
    form.clientId = find?.id
}

const cancel = () => {
    window.history.pushState(null,'',`/dmsshell/rolelist`)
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
    display:flex;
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