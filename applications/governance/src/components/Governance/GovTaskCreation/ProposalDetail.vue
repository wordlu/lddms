<template>
    <div class="container">
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <b>治理任务</b>
                    </div>
                    <div class="info-btn-group">
                        <!-- <el-button type="info" plain class="info-btn" >添加权限</el-button> -->
                        <!-- <el-button type="info" plain class="info-btn" :disabled="isDeleteBtnDisabled">删除</el-button> -->
                        <el-button type="info" plain class="info-btn" >刷新</el-button>
                    </div>
                </div>
            </div>
            <div class="mid-panel">
                <!-- 治理任务介绍 -->
                <!-- 质量介绍 -->
                <!-- 画图说明等 -->
                <!-- 直接写死 -->
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import  { ref } from "vue"
// @ts-ignore 
import  { ArrowRight, Search } from "@element-plus/icons-vue" // eslint-disable-line

const props = defineProps({
    data: {}
})

// interface Row {
//     id: string,
//     name: string,
//     desc: string,               // 由触发器打印的描述
//     tags: Array<string>,        // 处理数据关联的采集标签
//     trigger: string,            // 触发器ID
//     reason: string,             // 触发日志, 显示触发原因
//     proposal: string,           // 方案ID
//     status: string,             // 当前任务状态
//     runId: string,              // 对应airflow的runid
//     start: Date,                // 开始执行时间
//     end: Date                   // 结束执行时间
// }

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

    .mid-panel {
        display:flex;
        flex-direction: row;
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
        border: 1px soild transparent;
        display: flex;
        flex-direction: column;
    }
}

</style>