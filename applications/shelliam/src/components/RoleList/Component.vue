<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/userlist' }">IAM</el-breadcrumb-item>
            <el-breadcrumb-item>角色</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>Roles({{count}})</b>
                        <p>An IAM user is an identity with long-term credentials that is used to interact with Amazon Web Services in an account.</p>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="danger" class="info-btn" @click="create">创建角色</el-button>
                        <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled" @click="remove">删除</el-button>
                        <el-button type="info" plain class="info-btn" >刷新</el-button>
                    </div>
                </div>
            </div>
            <div class="mid-panel">
                <!-- <el-input v-model="search" class="search-bar">
                    <template #prepend>
                        <el-button :icon="Search" />
                    </template>
                </el-input> -->
                <el-select v-model="select" class="m-2" placeholder="Select" size="large" @change="selectChange">
                    <el-option
                        v-for="item in options"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    />
                </el-select>
                <!-- <div class="mid-group">
                    <div class="ver-mid">
                        <el-button type="primary" :icon="ArrowRightBold"  @click="nextPage"/>
                    </div>
                    <el-text size="large">{{ current }}</el-text>
                    <div class="ver-mid">
                        <el-button type="primary" :icon="ArrowLeftBold"  @click="prevPage"/>
                    </div>
                </div> -->
            </div>
        </div>
        <div class="list">
            <div class="list-panel">
                <el-table
                    ref="multipleTableRef"
                    :data="data"
                    style="width: 100%"
                    @selection-change="handleSelectionChange"
                >
                    <el-table-column type="selection" width="55" />
                    <el-table-column property="id" label="ID" width="300" />
                    <el-table-column property="name" label="角色名" width="300" >
                        <template #default="scope">
                            <el-button link @click="rowClicked(scope.row)">{{ scope.row.name }}</el-button>
                        </template>
                    </el-table-column>
                    <el-table-column label="是否用户角色"  width="120" >
                        <template #default="scope">
                            <el-text v-if="scope.row.clientRole">是</el-text>
                            <el-text v-if="!scope.row.clientRole">否</el-text>
                        </template>
                    </el-table-column>
                    <el-table-column property="description" label="描述" />
                </el-table>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import axios from "axios"
import  { ArrowRight } from "@element-plus/icons-vue"
import  { ref, onMounted } from "vue"
import { ElTable } from 'element-plus'

interface Option {
    id: String,
    value: String,
    label: String
}

interface Row {
    id: string,
    name: string
    clientRole: number
    date: string
}

const count = ref(5)
// const step = ref(15)
// const search = ref('')
// const current = ref(1)
const select = ref('')
const options = ref<Option[]>([])
const data = ref<Row[]>([])

const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Row[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

// const nextPage = () => {
//     queryRoleData(current.value + 1)
// }

// const prevPage = () => {
//     queryRoleData(current.value - 1)
// }

const handleSelectionChange = (val: Row[]) => {
    multipleSelection.value = val
    if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
    else isDeleteBtnDisabled.value = false
}

const rowClicked = (row: Row) => {
    console.log(row)
    // window.location = "/roledetail/" + row.name 
    window.history.pushState(null,'',`/dmsshell/roledetail/${row.name}`)

}

const queryRoleData = (id: string) => {
    try {
        axios.get("http://sso.10.86.14.200.nip.io/api/access-policy/clients/" + id + "/roles" , {
            params: {
                
            }}).then((res) => {
                // if (res.data.length !== 0) {
                    // current.value = page
                    // count.value = res.data.length
                    data.value = res.data
                // }
                console.log(res)
            })
    } catch (error) {
        console.log(error)
    }
}

onMounted(() => {
    try {
        axios.get("http://sso.10.86.14.200.nip.io/api/access-policy/clients", {
            params: {
                
            }}).then((res) => {
                options.value = res.data.map((x) => { return { id: x.id, value: x.clientId, label: x.clientId}})
                select.value = options.value[0].value
                queryRoleData(options.value[0].id)
            })
    } catch (error) {
        console.log(error)
    }
})

const selectChange = () => {
    const find = options.value.find(x => x.value == select.value)
    queryRoleData(find.id)
}

const create = () => {
    // window.location = "/rolecreation"
    window.history.pushState(null,'',`/dmsshell/rolecreation`)
}

const remove = () => {
    const ids = multipleSelection.value.map(x => x.id)
    console.log(ids)
    try {
        axios.delete("http://sso.10.86.14.200.nip.io/api/access-policy/users", {
            params: {
                ids: ids.join(',')
            }}).then((res) => {
                console.log(res)
                const find = options.value.find(x => x.value == select.value)
                queryRoleData(find.id)
            })
    } catch (error) {
        console.log(error)
    }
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

    .panel {
        margin-top: 15px;
        flex-grow: 1;
        border: 1px solid grey;
    }

    .mid-panel {
        display:flex;
        flex-direction: row;
        
        .search-bar {
            max-width: 300px;
            padding: 10px
        }

        .mid-group {
            flex-grow: 1;
            width: 100px;
            display: flex;
            flex-direction: row-reverse;
            margin: 0 15px;

            button {
                margin: 0 15px
            }
        }
    }

    .title-panel {
        background-color: white;
        display: flex;
        flex-direction: row;

        .info {
            padding: 10px;
            width: 100%;
            display: flex;
            flex-direction: row;

            .info-detail {
                display: flex;
                flex-direction: column;

                b {
                    display: flex;
                }

                p {
                    font-weight: 400;
                    margin-top: 2px;
                }
            }

            .info-btn-group {
                flex-grow: 1;
                width: 100px;
                display: flex;
                flex-direction: row-reverse;

                .info-btn {
                    margin: 5px;
                }
            }

        }
    }

    .list {
        // height: 100px;
        flex-grow: 1;
        border: 1px solid gray;

        .list-panel {
            margin: 10px;
        }
    }
}

</style>