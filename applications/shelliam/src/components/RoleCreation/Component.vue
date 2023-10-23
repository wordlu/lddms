<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/userlist' }">IAM</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/roles' }">角色</el-breadcrumb-item>
            <el-breadcrumb-item>创建角色</el-breadcrumb-item>
        </el-breadcrumb>
            <!-- :rules="rules"  -->
        <el-form  ref="formRef" :model="form" 
            label-width="120px" 
            class="form" status-icon>
            
            <el-form-item label="角色名">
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
                <el-button type="primary" @click="submitForm(formRef)">Create</el-button>
                <el-button @click="cancel">Cancel</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script lang="ts" setup>
import axios from "axios"
import  { ArrowRight } from "@element-plus/icons-vue"
import  { ref, reactive, onMounted } from "vue"
// import type { FormRules } from "element-plus"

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

// const rules = reactive<FormRules<Row>>({
//     username: [
//         { required: true, message: 'Please input Activity name', trigger: 'blur' },
//         { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
//     ],
//     email: [
//         { required: true, message: 'Please input Activity name', trigger: 'blur' },
//         { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
//     ],
//     password: [
//         { required: true, message: 'Please input Activity name', trigger: 'blur' },
//         { min: 3, max: 5, message: 'Length should be 3 to 5', trigger: 'blur' },
//     ],
// })

onMounted(() => {
    try {
        axios.get("http://sso.10.86.14.200.nip.io/api/access-policy/clients", {
            params: {
                
            }}).then((res) => {
                options.value = res.data.map((x) => { return { id: x.id, value: x.clientId, label: x.clientId}})
                select.value = options.value[0].value
                form.clientId = options.value[0].id
            })
    } catch (error) {
        console.log(error)
    }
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
        axios.post("http://sso.10.86.14.200.nip.io/api/access-policy/clients/" + form.clientId + "/roles", {
                "name": form.name,
                "description": form.description
            }, {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            }).then((res) => {
                console.log(res)
                window.location = "/roles"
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
        border: 1px solid grey;
        // display: flex;
        // flex-direction: row;
    }
}

</style>