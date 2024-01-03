<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/algorithempanel' }">算法库</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/algorithem/layers' }">依赖层</el-breadcrumb-item>
            <el-breadcrumb-item>创建依赖层</el-breadcrumb-item>
        </el-breadcrumb>
        <el-form  ref="formRef" :model="form" :rules="rules" label-width="120px" class="form" status-icon>
            <el-form-item label="依赖名">
                <el-input v-model="form.name" />
            </el-form-item>
            <el-form-item label="依赖描述">
                <el-input v-model="form.desc" />
            </el-form-item>
            <el-form-item label="执行环境">
                <el-input v-model="form.env" />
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
import  { ref, reactive } from "vue"
import type { FormRules } from "element-plus"

interface Row {
    name: '',
    desc: '',
    env: '',
}

const formRef = ref()
// const formSize = ref('default')
const form = reactive<Row>({
    name: '',
    desc: '',
    env: '',
})

const rules = reactive<FormRules<Row>>({
    name: [
        { required: true, message: 'Please input Activity name', trigger: 'blur' },
        { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
    ],
    desc: [
        { required: true, message: 'Please input Activity name', trigger: 'blur' },
        { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
    ],
    env: [
        { required: true, message: 'Please input Activity name', trigger: 'blur' },
        { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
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

    } catch (error) {
        console.log(error)
    }
}

const cancel = () => {
    // window.location = "/userlist"
  window.history.pushState(null, '', `/algorithem/layers`)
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
    display:flex;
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