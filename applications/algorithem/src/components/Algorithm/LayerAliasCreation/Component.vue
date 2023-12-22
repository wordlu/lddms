<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/userlist' }">算法库</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/algorithem/layers' }">依赖库</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/algorithem/layer/' + $route.params.layerId } ">{{ $route.params.layerId }}</el-breadcrumb-item>
            <el-breadcrumb-item >创建别名</el-breadcrumb-item>
        </el-breadcrumb>
        <el-form  ref="formRef" :model="form" :rules="rules" label-width="120px" class="form" status-icon>
            <el-form-item label="别名名称">
                <el-input v-model="form.alias" />
            </el-form-item>
            <el-form-item label="别名描述">
                <el-input v-model="form.desc" type="textarea"/>
            </el-form-item>
            <el-form-item label="关联版本">
                <el-select v-model="form.version" placeholder="please select your zone">
                    <el-option label="Zone one" value="shanghai" />
                    <el-option label="Zone two" value="beijing" />
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="submitForm(formRef)">Create</el-button>
                <el-button @click="cancel">Cancel</el-button>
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
    id: String
    alias: String,
    desc: String,
    version: String,
}

const formRef = ref()
// const formSize = ref('default')
const form = reactive<Row>({
    id: '',
    alias: '',
    desc: '',
    version: '',
})

const rules = reactive<FormRules<Row>>({
    alias: [
        { required: true, message: 'Please input Activity name', trigger: 'blur' },
        { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
    ],
    version: [
        { required: true, message: 'Please input Activity name', trigger: 'blur' },
        { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
    ],
    desc: [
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
    window.location = "/userlist"
}

</script>

<style lang="scss" scoped>
.ver-mid {
    display: flex;
    flex-direction: column;
    justify-content: space-around;    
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