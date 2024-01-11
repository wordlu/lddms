<template>
  <div class="container">
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item :to="{ path: '/algorithem/algorithempanel' }">算法库</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/algorithem/lists' }">算法列表</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/algorithem/detail/' + $route.params.algorithemId }">{{ $route.params.algorithemId
      }}</el-breadcrumb-item>
      <el-breadcrumb-item>{{ details ? details.version : '' }}</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="panel">
      <div class="title-panel">
        <div class="info">
          <div class="info-detail">
            <b>{{ details ? details.version : '' }}</b>
          </div>
          <div class="info-btn-group">
            <el-button type="primary" class="info-btn" @click="createAlias">创建别名</el-button>
            <!-- <el-button type="info" plain class="info-btn" @click="remove">删除</el-button> -->
          </div>
        </div>
      </div>
    </div>
    <div class="detail">
      <el-descriptions title="详细信息">
        <el-descriptions-item label="ID:">{{ details.id }}</el-descriptions-item>
        <el-descriptions-item label="版本号:">{{ details.version }}</el-descriptions-item>
        <el-descriptions-item label="描述:">{{ details.description }}</el-descriptions-item>
        <el-descriptions-item label="别名:">
          <el-tag  
            style="margin-right: 10px" 
            @close="handleCloseTag(item)"
            v-for="item in alias" closable  :key="item">{{ item }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </div>
    <div class="summary">
      <el-tabs v-model="activeName" class="layer-tabs" @tab-click="handleClick">
        <el-tab-pane label="代码" name="code">
          <div class="editor">
            <Editor language="python" 
              :hideButton="true"
              :content="codeContent"  
              :zipUrl="zipUrl"
              theme="dracula" :height="500" title="算法代码"
              @onsave="onsave"></Editor>
          </div>
          <el-divider></el-divider>
          <div class="config-area">
            <div class="select-form">
              <b class="title">环境</b>
              <!-- <el-form :inline="true" 
                ref="form1Ref" 
                :model="form1" label-width="80px">
                <el-form-item prop="env">
                  <el-select 
                    @change="selectEnvOptions"
                    v-model="form1.env" 
                    placeholder="环境">
                    <el-option
                      v-for="item in envOptions"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item prop="envversion">
                  <el-select v-model="form1.envversion" placeholder="版本">
                    <el-option
                      v-for="item in envversionOptions"
                      :key="item.id"
                      :label="item.version"
                      :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-button 
                  :disabled="!form1.envversion"
                  @click="addEnvVersion"
                  type="primary" 
                  class="info-btn">保存</el-button>
              </el-form> -->
            </div>
            <div class="list-panel">
              <el-descriptions title="">
                <el-descriptions-item label="环境名称:">{{ envdata.name }}</el-descriptions-item>
                <el-descriptions-item label="环境版本:">{{ envdata.version }}</el-descriptions-item>
                <el-descriptions-item label="环境描述:">{{ envdata.description }}</el-descriptions-item>
                <el-descriptions-item label="处理程序:">{{ algorithmVersionData.handler }}</el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
          <el-divider v-if="envdata.id"></el-divider>
          <div class="config-area" v-if="envdata.id">
            <div class="select-form">
              <b class="title">依赖层</b>
              <!-- <el-form :inline="true" 
                ref="form2Ref" 
                :model="form2" label-width="80px">
                <el-form-item prop="layer">
                  <el-select 
                    @change="selectLayerOptions"
                    v-model="form2.layer" 
                    placeholder="依赖层">
                    <el-option
                      v-for="item in layerOptions"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item prop="layerversion">
                  <el-select v-model="form2.layerversion" placeholder="版本">
                    <el-option
                      v-for="item in layerversionOptions"
                      :key="item.id"
                      :label="item.version"
                      :value="item.id">
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-button 
                  :disabled="!form2.layerversion"
                  @click="addLayerVersion"
                  type="primary" 
                  class="info-btn" 
                  :icon="Plus">添加</el-button>
                <el-button type="info" plain 
                  class="info-btn" 
                  :disabled="!currentRow.id" 
                  @click="remove"
                  :icon="Delete">删除</el-button>
              </el-form> -->
            </div>
            <div class="list-panel">
              <el-table ref="multipleTableRef" 
                :data="layerdata" style="width: 100%">
                <!-- <el-table-column type="selection" width="55" /> -->
                <!-- <el-table-column label=""  width="65">
                  <template #default="scope">
                    <el-radio 
                      :label="scope.$index"
                      v-model="radio"
                      @change.native="getCurrentRow(scope.row)">&nbsp;</el-radio>
                  </template>
                </el-table-column> -->
                <el-table-column property="name" label="依赖名称">
                  <template #default="scope">
                    <el-button link @click="rowClicked(scope.row)">{{ scope.row.name }}</el-button>
                  </template>
                </el-table-column>
                <el-table-column property="version" label="依赖版本"/>
                <el-table-column property="description" label="依赖描述" />
              </el-table>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="参数" name="params">
          <Params 
            :arguments="algorithmVersionData.arguments"
            :algorithemversionId="algorithmVersionData.id"
            :algorithemId="$route.params.id" ></Params>
        </el-tab-pane>
        <!-- <el-tab-pane label="版本" name="versions">
          <Versions :algorithem="$route.params.id"></Versions>
        </el-tab-pane> -->
      </el-tabs>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ArrowRight, Plus, Delete } from "@element-plus/icons-vue"
import { ref, reactive, onMounted } from "vue"
import Versions from './Versions.vue'
// import Alias from './Alias.vue'
import Params from './Params.vue'
import Editor from "@/components/Algorithm/Common/fileTreeEditor.vue"
import type { TabsPaneContext } from 'element-plus'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ElMessageBox, ElMessage } from 'element-plus'
import gostore from '@/services/algorithm-store'
import { findItem, findAll, patchItem } from '@/api/jsonApi'
import { funcUploadCode, funcPathContent } from '@/api/api'

const route = useRoute();
const { t } = useI18n()

const form1 = reactive({
  env: '',
  envversion: ''
})
const form2 = reactive({
  layer: '',
  layerversion: ''
})
const alias = ref<any>([])


const form1Ref = ref()
const form2Ref = ref()
const envOptions = ref<any>([])
const envversionOptions = ref<any>([])
const layerOptions = ref<any>([])
const allLayerData = ref<any>([])
const layerversionOptions = ref<any>([])
const dialogVisible = ref<boolean>(false)
const activeName = ref<string>("code")
const details = ref<any>({})
const zipUrl = ref<string>('')
const codeContent = ref<string>('')
const algorithmVersionData = ref<any>({})
const radio = ref<string>('')
const envdata = ref<any>({})
const layerdata = ref([])
const currentRow = ref<any>({})

const handleClick = (tab: TabsPaneContext, event: Event) => {
  activeName.value = tab.paneName
}

const rowClicked = (row: Row) => {
  // window.history.pushState(null, '', `/algorithem/env/${row.id}`)
}
const getCurrentRow = (row) => {
  currentRow.value = row
}
const onsave = (res, node) => {
  const params = {
    "type": "edit",
    "content": res
  }
  funcUploadCode(params, `${node.path}`).then(res => {
    ElMessage({
      message: "保存成功",
      type: 'success',
    })
  })
}

const createVersion = () => {
  window.history.pushState(null, '', "/algorithem/detail/" + route.params.id + "/version/creation")
}

// 创建别名
const createAlias = () => {
  ElMessageBox.prompt('请输入别名', '创建别名', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    inputPattern:
      /^(?!^\d+$).+$/,
    inputErrorMessage: '别名不能为纯数字',
  }).then(({ value }) => {
    if (details.value.alias.includes(value)) {
      ElMessage({
        message: "当前别名已存在",
        type: 'error',
      })
      return;
    }
    const alias = [value]
    const aliasArr = alias.concat(details.value.alias)
    const params = {
      data: {
        type: 'algorithmversions',
        id: route.params.versionId,
        attributes: {
          "alias": aliasArr
        }
      }
    }
    patchItem('algorithmversions', params).then(res=>{
      ElMessage({
        message:  '新建别名成功',
        type: 'success',
      })
      getDetail()
    }).catch((err) => {
      const {response:{data:{errors}}} = err
      let msg = "新建别名失败"
      if (errors[0] && errors[0]["code"] == 11000) {
        msg = "当前别名已存在"
      }
      ElMessage({
        message:  msg,
        type: 'error',
      })
    })
  }).catch((err) => {
    console.log(err)
  })
}

// 删除别名
const handleCloseTag = (name) => {
  ElMessageBox.alert(`确认删除别名 ${name} ？`, '删除别名', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    callback: (action) => {
      const aliasArr = details.value.alias.filter(it => it !== name)
      const params = {
        data: {
          type: 'algorithmversions',
          id: route.params.versionId,
          attributes: {
            "alias": aliasArr
          }
        }
      }
      patchItem('algorithmversions', params).then(res=>{
        ElMessage({
          message:  '删除别名成功',
          type: 'success',
        })
        getDetail()
      }).catch((err) => {
        let msg = "删除别名失败"
        ElMessage({
          message:  msg,
          type: 'error',
        })
      })
    },
  })
}

// 添加环境
const addEnvVersion = () => {
  const params = {
    data: {
      type: 'algorithmversions',
      id: algorithmVersionData.value.id,
      attributes: {
        "envversion": form1.envversion
      }
    }
  }
  patchItem('algorithmversions', params).then(res=>{
    ElMessage({
      message:  '更新环境成功',
      type: 'success',
    })
    refresh()
    getLayerOptions()
  }).catch((err) => {
    const {response:{data:{errors}}} = err
    let msg = "更新环境失败"
    if(errors && errors[0]) {
      msg = errors[0]['detail']
    }
    ElMessage({
      message:  msg,
      type: 'error',
    })
  })
}

// 删除环境
const removeEnv = () => {
  ElMessageBox.confirm(
    t(`common['确认删除']`),
    'Warning',
    {
      confirmButtonText: t(`common['确认']`),
      cancelButtonText: t(`common['取消']`),
      type: 'warning',
    }
  )
  .then(() => {
    const params = {
      data: {
        type: 'algorithmversions',
        id: algorithmVersionData.value.id,
        attributes: {
          "envversion": ''
        }
      }
    }
    patchItem('algorithmversions', params).then(res=>{
      ElMessage({
        message:  '删除环境成功',
        type: 'success',
      })
      refresh()
    }).catch((err) => {
      const {response:{data:{errors}}} = err
      let msg = "删除环境失败"
      if(errors && errors[0]) {
        msg = errors[0]['detail']
      }
      ElMessage({
        message:  msg,
        type: 'error',
      })
    })
  })
  .catch(() => {
  })
}

// 添加依赖层
const addLayerVersion = () => {
  const ids = layerdata.value.map(it => it.id)
  const params = {
    data: {
      type: 'algorithmversions',
      id: algorithmVersionData.value.id,
      attributes: {
        "layerversions": Array.from(new Set(ids.concat([form2.layerversion])))
      }
    }
  }
  patchItem('algorithmversions', params).then(res=>{
    ElMessage({
      message:  '添加依赖层成功',
      type: 'success',
    })
    // getDetail()
    refresh()
  }).catch((err) => {
    const {response:{data:{errors}}} = err
    let msg = "添加依赖层失败"
    if(errors && errors[0]) {
      msg = errors[0]['detail']
    }
    ElMessage({
      message:  msg,
      type: 'error',
    })
  })
}

// 删除依赖层
const remove = () => {
  ElMessageBox.confirm(
    t(`common['确认删除']`),
    'Warning',
    {
      confirmButtonText: t(`common['确认']`),
      cancelButtonText: t(`common['取消']`),
      type: 'warning',
    }
  )
  .then(() => {
    const ids = layerdata.value.filter((it:any) => it.id !== currentRow.value.id).map((item:any) => item.id)
    const params = {
      data: {
        type: 'algorithmversions',
        id: algorithmVersionData.value.id,
        attributes: {
          "layerversions": ids
        }
      }
    }
    patchItem('algorithmversions', params).then(res=>{
      ElMessage({
        message:  '删除依赖层成功',
        type: 'success',
      })
      // getDetail()
      refresh()
    }).catch((err) => {
      const {response:{data:{errors}}} = err
      let msg = "删除依赖层失败"
      if(errors && errors[0]) {
        msg = errors[0]['detail']
      }
      ElMessage({
        message:  msg,
        type: 'error',
      })
    })
  })
  .catch((err) => {
    console.log(err)
  })
}

const refresh = () => {
  radio.value = ''
  currentRow.value = {}
  form1Ref.value && form1Ref.value.resetFields()
  form2Ref.value && form2Ref.value.resetFields()
  getEnvList()
}

const selectEnvOptions = (id:string) => {
  form1Ref.value.resetFields('envversion')
  const data = envOptions.value.find(it => it.id === id)
  envversionOptions.value = data.versions.filter(it => it.version > 0)
}

const selectLayerOptions = (id:string) => {
  form2Ref.value.resetFields('layerversion')
  const data = layerOptions.value.find(it => it.id === id)
  layerversionOptions.value = data.versions.filter(it => it.version > 0)
}

// 查询详情
const getDetail = async () => {
  const detailsData = await findItem('algorithmversions', route.params.versionId, {})
  const data = gostore.sync(detailsData.data)
  details.value = data
  alias.value = data.alias
  // 获取环境下拉
  // getAllEnvList()
  // 获取依赖层下拉
  // getAllLayerList()
  // 获取version=0版本数据
  getVersionData()
}

const getAllEnvList = () => {
  findAll('environments', {include: 'versions'}).then((res: any) => {
    gostore.reset()
    gostore.sync(res.data)
    envOptions.value = gostore.findAll('environments')
  }).catch((err: any) => {
    console.log(err, 'err')
  })
}

const getLayerOptions = () => {
  const envid = envdata.value.id
  layerOptions.value = allLayerData.value.filter(it => {
    const arr = it.versions.filter(it => {
      return it.envversions.filter(it => it.id === envid).length > 0
    })
    return arr.length > 0
  })
}

const getAllLayerList = () => {
  findAll('layers', {include: 'versions'}).then((res: any) => {
    gostore.reset()
    gostore.sync(res.data)
    allLayerData.value = gostore.findAll('layers')
  }).catch((err: any) => {
    console.log(err, 'err')
  })
}

const getVersionData = async () => {
  // const params = {
  //   'filter[version]': 0,
  //   algorithm: route.params.id,
  // }
  findItem('algorithmversions', route.params.versionId, {}).then(res => {
    const layerversion = gostore.sync(res.data)
    algorithmVersionData.value = layerversion
    zipUrl.value = algorithmVersionData.value.url
    // 获取0版本的环境
    getEnvList()
  })
}

const getEnvList = async () => {
  const detailsData = await findItem('algorithmversions', algorithmVersionData.value.id, {include: ['envversion,layerversions']})
  const data = gostore.sync(detailsData.data)
  envdata.value = data.envversion
  layerdata.value = data.layerversions
  if (envdata.value && envdata.value.id) getLayerOptions()
  
}

onMounted(() => {
  getDetail()
})

</script>

<style lang="scss" scoped>
.user-tabs>.el-tabs__content {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}

.el-button--primary {
  background: #FF7900;
  border: none;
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

    .config-area {
      margin-top: 40px;
      .select-form {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 40px;
        .el-form-item {
          margin-bottom: 0;
        }
      }

      .title {
        font-size: 16px;
        color: #2c3e50;
      }
    }
  }

  .detail {
    margin-top: 15px;
    background: #F9F9FB;
    // padding: 14px;
    border-radius: 12px;

    :deep(.el-descriptions) {
      border: 1px solid #E1E3EB;
    }

    :deep(.el-descriptions__body) {
      background: #F9F9FB;
    }

    :deep(.el-descriptions__header) {
      padding: 14px 14px 0;
    }

    :deep(.el-descriptions__body) {
      background: #fff;
      padding: 14px;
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