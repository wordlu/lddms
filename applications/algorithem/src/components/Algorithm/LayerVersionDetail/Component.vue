<template>
  <div class="container">
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item :to="{ path: '/algorithem/algorithempanel' }">算法库</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/algorithem/layers' }">依赖层</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/algorithem/layer/' + $route.params.layerId }">{{ $route.params.layerId
      }}</el-breadcrumb-item>
      <el-breadcrumb-item>版本: {{ details ? details.version : '' }}</el-breadcrumb-item>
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
    <div class="editor">
      <Editor language="python" 
        :content="codeContent"  
        :zipUrl="zipUrl"
        :hideButton="true"
        theme="dracula" :height="500" title="依赖层代码"></Editor>
    </div>
    <el-divider></el-divider>
    <div class="config-area">
      <div class="select-form">
        <b class="title">兼容的环境</b>
      </div>
      <div class="list-panel">
        <el-table ref="multipleTableRef" 
          :data="envdata" style="width: 100%">
          <!-- <el-table-column type="selection" width="55" /> -->
          <!-- <el-table-column label=""  width="65">
            <template #default="scope">
              <el-radio 
                :label="scope.$index"
                v-model="radio"
                @change.native="getCurrentRow(scope.row)">&nbsp;</el-radio>
            </template>
          </el-table-column> -->
          <el-table-column property="name" label="环境名称">
            <template #default="scope">
              <el-button link @click="rowClicked(scope.row)">{{ scope.row.name }}</el-button>
            </template>
          </el-table-column>
          <el-table-column property="version" label="环境版本"/>
          <el-table-column property="description" label="描述" />
        </el-table>
      </div>
    </div>
    <!-- <div class="editor">
      <Editor language="python" theme="dracula" :height="500" title="依赖层代码" disable @onsave="onsave"></Editor>
    </div> -->

    <!-- <el-dialog v-model="dialogVisible" title="Tips" width="30%" draggable>
      <el-form :model="form" label-width="120px">
        <el-form-item label="版本名">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="版本描述">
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
    </el-dialog> -->
  </div>
</template>

<script lang="ts" setup>
import { ArrowRight } from "@element-plus/icons-vue"
import { ref, reactive, onMounted } from "vue"
// import Editor from "../Common/Editor.vue"
import type { TabsPaneContext } from 'element-plus'
import { useRoute } from 'vue-router'
import jsCookie from 'js-cookie'
import { useI18n } from 'vue-i18n'
import { ElMessageBox, ElMessage } from 'element-plus'
import gostore from '@/services/algorithm-store'
import { findItem, patchItem } from '@/api/jsonApi'
import Editor from "@/components/Algorithm/Common/fileTreeEditor.vue"

// interface Row {
//   name: '',
//   desc: '',
//   created: ''
// }

// const data = ref<Row>({ name: '', desc: '', created: '' })
// const form = reactive<Row>({
//   name: '',
//   desc: '',
//   created: ''
// })
const codeContent = ref<string>('')
const zipUrl = ref<string>('')
const { t } = useI18n()
const route = useRoute()
// const dialogVisible = ref<boolean>(false)
const alias = ref<any>([])
const envdata = ref([])
const radio = ref<string>('')
const details = ref<any>({})
// const activeName = ref<string>("versions")

// const handleClick = (tab: TabsPaneContext, event: Event) => {
//     console.log(tab, event)
//     activeName.value = tab.paneName 
// }

// const handleUpdateDetail = () => {
//   dialogVisible.value = false
//   // TODO: update detail
// }

// const onsave = (content: string) => {
// }

// const create = (layerId: string) => {
//   window.history.pushState(null, '', "/algorithem/layer/" + layerId + "/version/creation")
// }

const rowClicked = (row) => {
  // window.history.pushState(null, '', `/algorithem/env/${row.id}`)
}

const handleCloseTag = (name) => {
  ElMessageBox.alert(`确认删除别名 ${name} ？`, '删除别名', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    callback: (action) => {
      const aliasArr = details.value.alias.filter(it => it !== name)
      const params = {
        data: {
          type: 'layerversions',
          id: route.params.versionId,
          attributes: {
            "alias": aliasArr
          }
        }
      }
      patchItem('layerversions', params).then(res=>{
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

const createAlias = () => {
  ElMessageBox.prompt('请输入别名', '创建别名', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    inputPattern:
      /^(?!^\d+$).+$/,
    inputErrorMessage: '别名必填且不能为纯数字',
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
        type: 'layerversions',
        id: route.params.versionId,
        attributes: {
          "alias": aliasArr
        }
      }
    }
    patchItem('layerversions', params).then(res=>{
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
      //  删除逻辑
      const headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Ld-Project": window.server.client_name,
        "Authorization": jsCookie.get('Token')
      }
      try {
        // axios.delete(`http://${window.server.ssoPrefix}/api/access-policy/users/${route.params.id}`, {
        //   headers: headers
        // }).then((res) => {
        //   ElMessage({
        //     message: t(`common['删除成功']`),
        //     type: 'success',
        //   })
        //   window.history.pushState(null, '', `/dmsshell/userlist`)
        // }).catch(err => {
        //   const { response: { data: { errorMessage } } } = err
        //   ElMessage({
        //     message: errorMessage ? errorMessage : t(`common['操作失败']`),
        //     type: 'error',
        //   })
        // })
      } catch (error) {
        console.log(error)
      }
      //删除逻辑结束
    })
    .catch(() => {
    })
}

const getDetail = async () => {
  const detailsData = await findItem('layerversions', route.params.versionId, {include: 'envversions'})
  const data = gostore.sync(detailsData.data)
  details.value = data
  alias.value = data.alias
  zipUrl.value = details.value.url
  envdata.value = data.envversions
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
  }

  .config-area {
    .select-form {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .el-form-item {
        margin-bottom: 0;
      }
    }

    .title {
      font-size: 16px;
      color: #2c3e50;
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

    .detail-title {
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      height: 50px;
      background-color: #fafafa;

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