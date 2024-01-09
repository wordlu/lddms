<template>
  <div class="container">
    <div class="panel">
      <div class="mid-panel">
        <div class="mid-group">
          <div class="ver-mid">
            <el-button type="primary" class="info-btn save-btn" @click="submitForm('ruleForm')">保存</el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="list">
      <el-form>
        <el-form-item label="">
          <br>
          <div class="script-input script-params">
            <div class="script-params-title">
              <span><span style="color: #F56C6C;">*</span>输入参数</span>
              <el-button type="primary" size="mini" :icon="Plus" @click="addScriptInput"></el-button>
            </div>
            <div class="script-params-body">
              <el-form-item v-for="(item, index) in ruleForm.inputs" :key="index"
                :label="`输入参数 ${index + 1}`">
                <div class="script-params-body-item">
                  <el-input v-model.trim="ruleForm.inputs[index]"></el-input>
                  <el-button type="danger" :icon="Delete" size="mini" @click="deleteScriptInput(index)"
                    style="margin-left: 8px;" plain></el-button>
                </div>
                <div class="scriptMessage" style="color: #F56C6C;font-size: 12px;" v-if="scriptRulesInput(item, index)">
                  名称仅支持大小写字母、数字及下划线(首位为字母)
                </div>
              </el-form-item>
            </div>
          </div>
          <div class="script-output script-params">
            <div class="script-params-title">
              <span><span style="color: #F56C6C;">*</span> 输出参数</span> 
              <el-button type="primary" size="mini" :icon="Plus" @click="addScriptOutput"></el-button>
            </div>
            <div class="script-params-body">
              <el-form-item v-for="(item,index) in ruleForm.outputs" :key="index" :label="`输出参数 ${index+1}`">
                <div class="script-params-body-item">
                  <el-input v-model.trim="ruleForm.outputs[index]"></el-input>
                  <el-button type="danger" :icon="Delete" size="mini" @click="deleteScriptOutput(index)" style="margin-left: 8px;" plain></el-button>
                </div>
                <div class="scriptMessage" style="color: #F56C6C;font-size: 12px;" v-if="scriptRulesOutput(item,index)">
                  名称仅支持大小写字母、数组及下划线(首位为字母)
                </div>
              </el-form-item>
            </div>
          </div>
          <div class="script-ego script-params">
            <div class="script-params-title">
              <span>算法自身参数 <i style="color: #F56C6C;">非必填</i></span>
              <el-button type="primary" :icon="Plus" size="mini" @click="addScriptegoParam"></el-button>
            </div>
            <div class="script-params-body">
              <div v-for="(item,index) in ruleForm.parameter" :key="index" style="margin-bottom: 4px;">
                <div style="margin-bottom: 4px;display: flex;justify-content: space-between;">
                  参数 {{ index + 1 }} : <el-button type="danger" :icon="Delete" size="mini" @click="deleteScriptegoParam(index)" style="margin-left: 8px;" plain></el-button>
                </div>
                <div class="script-ego-params">
                  <el-input v-model.trim="item.title" :placeholder="`参数 ${index+1} 中文名称`" style="margin-right: 4px;"></el-input>
                  <el-input v-model.trim="item.key" :placeholder="`参数 ${index+1} $中文名称`" style="margin-right: 4px;"></el-input>
                  <el-input v-model.trim="item.value" :placeholder="`参数 ${index+1} 值`"></el-input>
                </div>
                <el-input type="textarea" v-model="item.comment" :placeholder="`参数 ${index+1}描述`"></el-input>
                <div class="egoMessage" style="color: #F56C6C;font-size: 12px;" v-if="scriptRulesEgo(item,index)">
                  英文名称仅支持大小写字母、数组及下划线(首位为字母)
                </div>
              </div>
            </div>
          </div>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from "vue"
import { ElTable, ElMessage} from 'element-plus'
// @ts-ignore 
import { Plus, Delete } from "@element-plus/icons-vue" // eslint-disable-line

const props = defineProps({
  algorithem: String
})

interface Row {
  alias: string
  version: number
  name: string
  date: string
}
const ruleForm = reactive({
  name: '',
  title:'',
  tags:[],
  inputs:[''],
  outputs:[''],
  parameter:[
    {
      key: "",
      title: "",
      value: "",
      comment: ""
    }
  ]
})


const addScriptInput = () =>{
  ruleForm.inputs.push('')
}


const deleteScriptInput = (index) =>{
  if(ruleForm.inputs.length == 1){
    ElMessage({
      message: "最少填写一个输入参数",
      type: 'warning',
    })
  }else{
    ruleForm.inputs.splice(index, 1);
  }
}

const scriptRulesInput = (item,index) => {
  if(ruleForm.inputs[index]){
    let specialKey = ruleForm.inputs[index].replace(/^[a-z]([_a-z0-9]{0,30})$/g,'');
    return specialKey;
  }else{
    return false
  }
}

const addScriptOutput = () => {
  ruleForm.outputs.push('')
}

const deleteScriptOutput = (index) => {
  if(ruleForm.outputs.length == 1){
    ElMessage({
      message: "最少填写一个输出参数",
      type: 'warning',
    })
  }else{
    ruleForm.outputs.splice(index, 1);
  }
}

const scriptRulesOutput = (item,index) => {
  if(ruleForm.outputs[index]){
    let specialKey = ruleForm.outputs[index].replace(/^[a-z]([_a-z0-9]{0,30})$/g,'');
    return specialKey;
  }else{
    return false
  }
}

const addScriptegoParam = () => {
  ruleForm.parameter.push({
    key: "",
    title: "",
    value: "",
    comment: ""
  })
}

const deleteScriptegoParam = (index) => {
  ruleForm.parameter.splice(index, 1);
}

const scriptRulesEgo = (item,index) => {
  if(ruleForm.parameter[index]){
    let specialKey = ruleForm.parameter[index].key.replace(/^[a-z]([_a-z0-9]{0,30})$/g,'');
    return specialKey;
  }else{
    return false
  }
}

const submitForm = (formName) => {
  
}
</script>

<style lang="scss" scoped>
.user-tabs>.el-tabs__content {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}

.el-button--primary {
  color: #ff7900;
  border-color: #ff7900;
  background: #fff;
}

.ver-mid {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.container {
  display: flex;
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
    display: flex;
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

      .save-btn {
        background: #FF7900;
        color: #fff;
      }

      button {
        margin: 0 15px
      }
    }
  }

  .list {
    border-top: 1px solid transparent;
    margin-top: 10px;

    .el-button--primary:hover{
      background-color: rgba($color: #FF7900, $alpha: .1);
    }

    .script-params{
      color: #8D91A5;
      font-family: 'Noto Sans SC';
      font-style: normal;
      font-weight: 600;
      font-size: 12px;
      width: 100%;
      margin-bottom: 40px;

      &-title{
        border-bottom: 1px solid #dad5d5;
        display: flex;
        justify-content: space-between;
        padding: 2px 0;
      }

      &-body{
        padding: 8px 0;
      }
      .script-ego-params{
        display: flex;
        margin-bottom: 6px;
      }

      .el-form-item {
          margin-bottom: 18px;
      }
    }

    .script-params-body-item{
      display: flex;
      width: 100%;
    }
  }
}</style>