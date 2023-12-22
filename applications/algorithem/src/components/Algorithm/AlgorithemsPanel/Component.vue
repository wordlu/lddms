<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/algorithems' }">算法库</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>算法库</b>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="danger" class="info-btn" @click="create">创建算法</el-button>
                    </div>
                </div>
            </div>
            <div class="summary">
                <div class="title-pane">
                    <h2>算法库摘要</h2>
                </div> 
                <div class="detail-pane">
                    <el-col :span="6">
                        <el-statistic title="注册算法" :value="100" />
                    </el-col>
                    <el-col :span="6">
                        <el-statistic :value="100" >
                            <template #title>
                                <div style="display: inline-flex; align-items: center">
                                    占用空间
                                </div>
                            </template>
                            <template #suffix>G</template></el-statistic>
                    </el-col>
                    <el-col :span="6">
                        <el-statistic title="环境个数" :value="100" />
                    </el-col>
                </div>
            </div>
            <div class="chart">
                <el-card class="chart-row">
                    <template #header>
                    <div class="card-header">
                        <span>Card name</span>
                        <el-button class="button" text>Operation button</el-button>
                    </div>
                    </template>
                    <div class="">TODO: // 添加一个算法库的算法分布饼图，包括：感知算法，建图算法，场景挖掘算法，KPI算法等</div>
                </el-card>
                <el-card class="chart-row">
                    <template #header>
                    <div class="card-header">
                        <span>Card name</span>
                        <el-button class="button" text>Operation button</el-button>
                    </div>
                    </template>
                    <div class="">TODO: // 添加一个算法库算法注册的线图，展示不同类别图的注册走向</div>
                </el-card>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ArrowRight } from "@element-plus/icons-vue"
// import axios from "axios"
import  { ref, onMounted } from "vue"
// import { ElTable } from 'element-plus'

onMounted(() => {
    queryAlgorithemStatistic()
})

const queryAlgorithemStatistic = () => {
    try {

    } catch (error) {
        console.log(error)
    }
}

const create = () => {
    // TODO: 创建一个算法库版本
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
    }

    .summary {
        margin-top: 15px;
        // padding: 15px;
        padding: 0 30px;
        border: 1px solid transparent;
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
            flex-direction: row;
            // background-color: grey;

            .row-pane {
                display: flex;
                flex-direction: row;
            }
        }
    }

    .chart {
        display: flex;
        flex-direction: colum;

        .chart-row {
            // display: flex;
            // flex-direction: row;

            .gram {

            }
        }

    }

}

</style>