<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/userlist' }">IAM</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/policies' }">策略</el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.params.id }}</el-breadcrumb-item>
       </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>{{ $route.params.id }}</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" >删除</el-button>
                    </div>
                </div>
            </div>
        </div>
        <div class="summary">
            <div class="title-pane">
                <h2>摘要</h2>
            </div> 
            <div class="detail-pane">
                <div class="row-pane">
                    <el-text size="large">策略名称</el-text>
                    <el-input v-model="data.name"/>
                </div>
                <div class="row-pane">
                    <el-text size="large">策略描述</el-text>
                    <el-input v-model="data.desc"/>
                </div>
            </div>
        </div>

        <div class="policy-panel">
            <JsonDetail :height="1000" :json="text" @onsave="onsave"></JsonDetail>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ArrowRight } from "@element-plus/icons-vue"
import JsonDetail from "./JsonDetail.vue"
import  { ref } from "vue"

const data = {
    name: "abcde",
    desc: "abcde"
}

const text = ref<string>("abcde")

const onsave = (edt: string) => {
    console.log(edt)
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
        // border: 1px solid grey;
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
        // padding: 15px;
        padding: 0 30px;
        border: 1px solid gray;
        display: flex;
        flex-direction: column;

        .title-pane {
            display: flex;
            flex-direction: row;
            // background-color: lightgrey;

            h2 {
                padding-left: 10px;
            }
        }

        .detail-pane {
            display: flex;
            flex-direction: column;
            // background-color: grey;

            .row-pane {
                display: flex;
                flex-direction: row;
            }
        }
    }

    .policy-panel {
        margin-top: 30px;
        border: 1px solid gray;
        flex-flow: 1;
    }
}

</style>