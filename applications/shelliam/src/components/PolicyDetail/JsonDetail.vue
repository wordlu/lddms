<template>
    <div class="json-container">
        <div class="panel">
            <div class="title-panel">
                <div class="info">
                    <div class="info-detail">
                        <div class="title">{{$t(`userlist['此策略中定义的权限']`)}}</div>
                    </div>
                    <div class="info-btn-group">
                        <el-button type="primary" class="info-btn" @click="$emit('onsave', editorInstance.outContent())">{{$t(`common['保存']`)}}</el-button>
                    </div>
                </div>
            </div>
        </div>
        <div class=ace>
            <div ref="editorRef" class="editor" ></div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, onBeforeUnmount, ref, computed, watch } from "vue"
import PhCodeEditorHandler from '../lib/codeeditorhandler'
// @ts-ignore 
import  { ArrowRight, Search, ArrowRightBold, ArrowLeftBold } from "@element-plus/icons-vue" // eslint-disable-line

// @ts-ignore 
const props = defineProps({     // eslint-disable-line
    json: String,
    height: Number
})
// @ts-ignore 
const emit = defineEmits(['onsave']) // eslint-disable-line

let style = computed(() => {
    return "height: " + props.height + "px;"
})

watch(
    () => props.json,
    (newProps) => {
      editorInstance.setContent(newProps)
    }
);

let editorInstance: any = null
onMounted(() => {
    editorInstance = new PhCodeEditorHandler(editorRef.value, "dracula", "json", 1000)
    editorInstance.setEditorOptions({
        value: props.json,
        fontSize: 14,
        tabSize: 4,
        readOnly: false,
        wrap: true, // 用户输入的sql语句，自动换行
        enableSnippets: true, // 启用代码段
        showLineNumbers: true, // 显示行号
        enableLiveAutocompletion: true, // 启用实时自动完成功能 （比如：智能代码提示）
        enableBasicAutocompletion: true, // 启用基本自动完成功能
        scrollPastEnd: true, // 滚动位置
        highlightActiveLine: true, // 高亮当前行
        selectionStyle: "text",
        autoScrollEditorIntoView: true,
        setShowPrintMargin: false
    })
})

onBeforeUnmount(() => {
    editorInstance.destroy()
})

const editorRef = ref()
</script>

<style lang="scss" scoped>

.el-button--primary {
  background: #FF7900;
  border: none;
}
.json-container {
    display:flex;
    flex-direction: column;
    height: calc(100vh - 380px);
    // margin: 0 30px;

    .panel {
        margin-top: 15px;
        flex-grow: 0;
        // border: 1px solid grey;
    }

    .title-panel {
        // background-color: white;
        display: flex;
        flex-direction: row;

        .info {
            // padding: 10px;
            width: 100%;
            display: flex;
            flex-direction: row;
            align-items: center;

            .info-detail {
                display: flex;
                flex-direction: column;

                .title {
                  font-size: 18px;
                  font-weight: 600;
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

    .ace{
        display: flex;
        flex-direction: column;
        flex-grow: 1;
        .editor{
            flex-grow:1;
            margin:10px 0;
            border:1px solid #c6e2ff;
        }
    }
}
</style>