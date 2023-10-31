<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/grovernance/overview' }">治理集成</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/grovernance/tasks' }">治理任务</el-breadcrumb-item>
            <el-breadcrumb-item>手动触发</el-breadcrumb-item>
        </el-breadcrumb>
        <el-form  ref="formRef" :model="form" :rules="rules" label-width="120px" class="form" status-icon>
            <el-form-item label="方案">
                <!-- 做下拉框 -->
                <el-input v-model="form.proposal" />
            </el-form-item>
            <!-- 选择之后，把方案内容贴在这里 --> 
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
    proposal: '',
}

const formRef = ref()
// const formSize = ref('default')
const form = reactive<Row>({
    proposal: '',
})

const rules = reactive<FormRules<Row>>({
    proposal: [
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