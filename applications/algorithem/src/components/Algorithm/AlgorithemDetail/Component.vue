<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/algorithempanel' }">算法库</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/demsshell/algorithems' }">算法列表</el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.params.id }}</el-breadcrumb-item>
       </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>{{ $route.params.id }}</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" >创建版本</el-button>
                        <el-button type="info" plain class="info-btn" >删除</el-button>
                    </div>
                </div>
            </div>
        </div>
        <div class="detail">
            <div class="detail-title">
                <div class="detail-title-row">
                    <div class="left">
                        <b>详细信息</b>
                    </div>
                    <div class="right">
                        <el-button type="primary" class="info-btn" @click="dialogVisible = true" >更新信息</el-button>
                    </div>
                </div>
            </div>
            <div class="detail-panel">
                <div class="detail-message">
                    <div> 
                        <el-text >详细信息：{{ data.name }}</el-text>
                    </div>
                    <div> 
                        <el-text >详细描述：{{ data.desc }}</el-text>
                    </div>
                    <div> 
                        <el-text >共多少版本：{{ data.versions }}</el-text>
                    </div>
                    <div> 
                        <el-text >创建时间：{{ data.created }}</el-text>
                    </div>
                </div>
            </div>
        </div>
        <div class="summary">
            <el-tabs v-model="activeName" class="layer-tabs" @tab-click="handleClick">
                <el-tab-pane label="代码" name="code">
                    <div class="editor">
                        <Editor language="python" theme="dracula" height="500" title="依赖层代码" @onsave="onsave"></Editor>
                    </div>
                </el-tab-pane>
                <el-tab-pane label="依赖" name="layers"><Layers :algorithem="$route.params.id"></Layers></el-tab-pane>
                <el-tab-pane label="版本" name="versions"><Versions :algorithem="$route.params.id"></Versions></el-tab-pane>
                <el-tab-pane label="别名" name="alias"><Alias :algorithem="$route.params.id"></Alias></el-tab-pane>
            </el-tabs>
        </div>
    </div>
    <el-dialog v-model="dialogVisible" title="Tips" width="30%" draggable>
        <el-form :model="form" label-width="120px">
            <el-form-item label="依赖名">
                <el-input v-model="form.name" />
            </el-form-item>
            <el-form-item label="依赖描述">
                <el-input v-model="form.desc" type="textarea" />
            </el-form-item>
        </el-form>
        <template #footer>
        <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="handleUpdateDetail">
                确定
            </el-button>
        </span>
        </template>
    </el-dialog>
</template>

<script lang="ts" setup>
import  { ArrowRight } from "@element-plus/icons-vue"
import  { ref, reactive, onMounted } from "vue"
import Versions from './Versions.vue'
import Alias from './Alias.vue'
import Layers from './Layers.vue'
import Editor from "../Common/Editor.vue"
import type { TabsPaneContext } from 'element-plus'

interface Row {
    name: '',
    desc: '',
    versions: 0,
    created: ''
}

const data = ref<Row>({ name: '', desc: '', versions: 0, created: '' })
const form = reactive<Row>({
    name: '',
    desc: '',
    versions: 0,
    created: ''
})



const dialogVisible = ref<boolean>(false)
const activeName = ref<string>("code")

const handleClick = (tab: TabsPaneContext, event: Event) => {
    console.log(tab, event)
    activeName.value = tab.paneName 
}

const handleUpdateDetail = () => {
    dialogVisible.value = false
    // TODO: update detail
}

onMounted(() => {
    // TODO: query data
    form.name = data.value.name
    form.desc = data.value.desc
})

const onsave = (content: string) => {

}

</script>

<style lang="scss" scoped>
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
        // border: 1px solid transparent;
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
        padding: 15px;
        border: 1px solid transparent;
        display: flex;
        flex-direction: column;
    }

    .detail {
        margin-top: 15px;
        padding: 15px;
        border: 1px solid transparent;
        display: flex;
        flex-direction: column;

        .detail-title {
            display: flex;
            flex-direction: column;
            justify-content: space-around;
            height: 50px;
            background-color: gray;

            .detail-title-row {
                display: flex;
                flex-direction: row;

                .left {
                    display: flex;
                    flex-direction: row;
                    flex-grow: 0;

                    b {
                        padding: 15px;
                        font-size: 14px;
                    }
                }

                .right {
                    display: flex;
                    flex-direction: row-reverse;
                    flex-grow: 1;
                    margin: 15px 30px;
                }
            }

        }

        .detail-panel {
            .detail-message {
                display: flex;
                flex-direction: column;
                background-color: lightgray;
            }
        }
    }
}

</style>