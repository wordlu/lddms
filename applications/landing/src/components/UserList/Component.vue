<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/userlist' }">IAM</el-breadcrumb-item>
            <el-breadcrumb-item>用户</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>Users({{count}})</b>
                        <p>An IAM user is an identity with long-term credentials that is used to interact with Amazon Web Services in an account.</p>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="danger" class="info-btn" @click="create">创建用户</el-button>
                        <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled" @click="remove">删除</el-button>
                        <el-button type="info" plain class="info-btn" @click="queryUserData(current)">刷新</el-button>
                    </div>
                </div>
            </div>
            <div class="mid-panel">
                <el-input v-model="search" class="search-bar" @change="change">
                    <template #prepend>
                        <el-button :icon="Search" />
                    </template>
                </el-input>
                <div class="mid-group">
                    <div class="ver-mid">
                        <el-button type="primary" :icon="ArrowRightBold"  @click="nextPage"/>
                    </div>
                    <el-text size="large">{{ current }}</el-text>
                    <div class="ver-mid">
                        <el-button type="primary" :icon="ArrowLeftBold"  @click="prevPage"/>
                    </div>
                </div>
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
                    <el-table-column property="username" label="用户名" width="300" >
                        <template #default="scope">
                            <el-button link @click="rowClicked(scope.row)">{{ scope.row.username }}</el-button>
                        </template>
                    </el-table-column>
                    <el-table-column property="enabled" label="是否活跃" width="120" />
                    <el-table-column property="emailVerified" label="是否验证" width="120" />
                    <el-table-column label="注册时间" >
                        <template #default="scope">{{ scope.row.createdTimestamp }}</template>
                    </el-table-column>
                </el-table>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ArrowRight, Search, ArrowRightBold, ArrowLeftBold } from "@element-plus/icons-vue"
import axios from "axios"
import  { ref, onMounted } from "vue"
import { ElTable } from 'element-plus'

interface Row {
    id: string,
    username: string,
    createdTimestamp: number,
    enabled: boolean,
    emailVerified: boolean,
}
const count = ref(0)
const step = ref(15)
const search = ref('')
const current = ref(1)
const data = ref<Row[]>([])

const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Row[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

const nextPage = () => {
    queryUserData(current.value + 1)
}

const prevPage = () => {
    queryUserData(current.value - 1)
}

const handleSelectionChange = (val: Row[]) => {
    multipleSelection.value = val
    if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
    else isDeleteBtnDisabled.value = false
}

const rowClicked = (row: Row) => {
    console.log(row)
    window.location = "/userdetail/" + row.id
}

onMounted(() => {
    queryUserData(current.value)
})

const queryUserData = (page: number) => {
    try {
        axios.get("http://sso.10.86.14.200.nip.io/api/access-policy/users", {
            params: {
                offset: step.value * page,
                limit: step.value,
                name: search.value
            }}).then((res) => {
                if (res.data.length !== 0) {
                    current.value = page
                    count.value = res.data.length
                    data.value = res.data
                } else {
                    // TODO: bug
                }
                console.log(res)
            })
    } catch (error) {
        console.log(error)
    }
}

const create = () => {
    window.location = "/usercreation"
}

const change = () => {
    queryUserData(0)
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
                queryUserData(current.value)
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