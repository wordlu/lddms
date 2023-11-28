<template>
    <div class="container">
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>{{ $t(`Menu['角色']`) }}</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="info" plain class="info-btn" >添加权限</el-button>
                        <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled">删除</el-button>
                        <el-button type="info" plain class="info-btn" >刷新</el-button>
                    </div>
                </div>
            </div>
            <div class="mid-panel">
                <el-input v-model="search" class="search-bar">
                    <template #prepend>
                        <el-button :icon="Search" />
                    </template>
                </el-input>
                <div class="mid-group">
                    <div class="ver-mid">
                        <el-button type="text" :disabled="current + 1 >= currentmax" :icon="ArrowRightBold" @click="nextPage" />
                    </div>
                    <el-text size="large">{{ current + 1 }}</el-text>
                    <div class="ver-mid">
                        <el-button type="text" :disabled="current === 0" :icon="ArrowLeftBold" @click="prevPage" />
                    </div>
                </div>
            </div>
        </div>
        <div class="list">
            <div class="list-panel">
                <el-table
                    ref="multipleTableRef"
                    :data="tableData"
                    style="width: 100%"
                    @selection-change="handleSelectionChange"
                >
                    <el-table-column type="selection" width="55" />
                    <el-table-column property="name" label="策略名称" width="300" >
                        <template #default="scope">
                            <el-button link >{{ scope.row.name }}</el-button>
                        </template>
                    </el-table-column>
                    <el-table-column label="创建时间时间" >
                        <template #default="scope">{{ scope.row.date }}</template>
                    </el-table-column>
                </el-table>
            </div>
        </div>

    </div>
</template>

<script lang="ts" setup>
import  { ref } from "vue"
import { ElTable } from 'element-plus'
// @ts-ignore 
import  { ArrowRight, Search, ArrowRightBold, ArrowLeftBold } from "@element-plus/icons-vue" // eslint-disable-line

interface Role {
  name: string
  date: string
}

const current = ref(0)
const search = ref('')
const multipleTableRef = ref<InstanceType<typeof ElTable>>()
const multipleSelection = ref<Role[]>([])
const isDeleteBtnDisabled = ref<boolean>(true)

const handleSelectionChange = (val: Role[]) => {
    multipleSelection.value = val
    if (multipleSelection.value.length === 0) isDeleteBtnDisabled.value = true
    else isDeleteBtnDisabled.value = false
}

const nextPage = () => {

}

const prevPage = () => {

}

const tableData = [
    {
        name: "abcde",
        date: "2023-1-19"
    }
]

</script>

<style lang="scss" scoped>

.el-button--primary {
  background: #FF7900;
  border: none;
}
.user-tabs > .el-tabs__content {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}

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
        // border: 1px solid grey;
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
        // background-color: white;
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

    .summary {
        margin-top: 15px;
        border: 1px soild gray;
        display: flex;
        flex-direction: column;
    }

    .list {
        border-top: 1px solid gray;
        margin-top: 10px;
    }
}

</style>