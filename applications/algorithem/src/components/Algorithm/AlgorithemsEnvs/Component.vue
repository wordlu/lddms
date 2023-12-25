<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/algorithempanel' }">算法库</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/algorithems' }">环境</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>环境</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="danger" class="info-btn" @click="create">创建算法</el-button>
                        <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled" @click="remove">删除</el-button>
                        <el-button type="info" plain class="info-btn" @click="queryAlgorithemData(current)">刷新</el-button>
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
                    <el-table-column property="name" label="算法名" width="300" >
                        <template #default="scope">
                            <el-button link @click="rowClicked(scope.row)">{{ scope.row.name }}</el-button>
                        </template>
                    </el-table-column>
                    <el-table-column property="cat" label="算法类型" width="120" />
                    <el-table-column property="env" label="执行环境" width="120" />
                    <el-table-column label="注册时间" >
                        <template #default="scope">{{ scope.row.created }}</template>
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
import gostore from '@/services/governance-store'
import { findAll } from '@/api/jsonApi'
import { ElTable } from 'element-plus'

interface Row {
    id: string,
    name: string,
    cat: string,
    env: object,
    created: Date,
    modified: Date,
}
const count = ref(0)
const step = ref(15)
const search = ref('')
const current = ref(1)
const currentmax = ref(0)
const data = ref<Row[]>([])

const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Row[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

const nextPage = () => {
    queryAlgorithemData(current.value + 1)
}

const prevPage = () => {
    queryAlgorithemData(current.value - 1)
}

const handleSelectionChange = (val: Row[]) => {
    multipleSelection.value = val
    if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
    else isDeleteBtnDisabled.value = false
}

const rowClicked = (row: Row) => {
    console.log(row)
    window.location = "/algorithem/" + row.id
}

onMounted(() => {
    queryAlgorithemData(current.value)
})

const queryAlgorithemData = (page: number) => {
  try {
    const params = {
      offset: step.value * page,
      limit: step.value,
      'filter[name][fuzzy-match]': search.value
    }
    findAll('environments', params).then((res: any) => {
      gostore.reset()
      gostore.sync(res.data)
      data.value = gostore.findAll('environments')
      count.value = res.data.meta.count
      current.value = page
      currentmax.value = Math.ceil(count.value / step.value)
    }).catch((err: any) => {
      console.log(err, 'err')
    })
  } catch (error) {
    console.log(error)
  }
}

const create = () => {
    window.history.pushState(null, '', `/algorithem/env/creation`)
}

const change = () => {
    queryAlgorithemData(0)
}

const remove = () => {
    const ids = multipleSelection.value.map(x => x.id)
    console.log(ids)
    try {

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
        border: 1px solid transparent;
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
        border: 1px solid transparent;

        .list-panel {
            margin: 10px;
        }
    }
}

</style>