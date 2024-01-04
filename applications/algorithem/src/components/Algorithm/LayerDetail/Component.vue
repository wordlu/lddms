<template>
  <div class="container">
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item :to="{ path: '/algorithem/algorithempanel' }">算法库</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/algorithem/layers' }">依赖层</el-breadcrumb-item>
      <el-breadcrumb-item>{{ details ? details.name : '' }}</el-breadcrumb-item>
    </el-breadcrumb>
    <div class="panel">
      <div class="title-panel">
        <div class="info">
          <div class="info-detail">
            <b>{{ details ? details.name : '' }}</b>
          </div>
          <div class="info-btn-group">
            <el-button type="primary" class="info-btn" @click="createVersion">创建版本</el-button>
            <el-button type="info" plain class="info-btn" @click="remove">删除</el-button>
          </div>
        </div>
      </div>
    </div>
    <div class="detail">
      <!-- <div class="detail-title">
        <div class="detail-title-row">
          <div class="left">
            <b>详细信息</b>
          </div>
          <div class="right">
            <el-button type="primary" class="info-btn" @click="dialogVisible = true">更新信息</el-button>
          </div>
        </div>
      </div> 
      <div class="detail-panel">
        <div class="detail-message">
          <div>
            <el-text>详细信息：{{ data.name }}</el-text>
          </div>
          <div>
            <el-text>详细描述：{{ data.desc }}</el-text>
          </div>
          <div>
            <el-text>共多少版本：{{ data.versions }}</el-text>
          </div>
          <div>
            <el-text>创建时间：{{ data.created }}</el-text>
          </div>
        </div>
      </div>-->
      <el-descriptions title="详细信息">
        <el-descriptions-item label="ID:">{{ details.id }}</el-descriptions-item>
        <el-descriptions-item label="类型:">{{ details.cat }}</el-descriptions-item>
        <el-descriptions-item label="版本:">{{ details.envversion }}</el-descriptions-item>
        <el-descriptions-item label="描述:">{{ details.description }}</el-descriptions-item>
        <el-descriptions-item label="描述文件地址:">{{ details.file }}</el-descriptions-item>
      </el-descriptions>
      
    </div>
    <div class="summary">
      <el-tabs v-model="activeName" class="layer-tabs" @tab-click="handleClick">
        <el-tab-pane label="依赖层代码" name="code">
          <div class="editor">
            <Editor language="python" theme="dracula" :height="500" title="依赖层代码" @onsave="onsave"></Editor>
          </div>
        </el-tab-pane>
        <el-tab-pane label="版本" name="versions">
          <Versions :layer="$route.params.id"></Versions>
        </el-tab-pane>
        <el-tab-pane label="别名" name="alias">
          <Alias :layer="$route.params.id"></Alias>
        </el-tab-pane>
      </el-tabs>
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
  </div>
</template>

<script lang="ts" setup>
import { ArrowRight } from "@element-plus/icons-vue"
import { ref, reactive, onMounted } from "vue"
import Versions from './Versions.vue'
import Alias from './Alias.vue'
import Editor from "../Common/Editor.vue"
import type { TabsPaneContext } from 'element-plus'
import { useRoute } from 'vue-router'
import jsCookie from 'js-cookie'
import { useI18n } from 'vue-i18n'
import { ElMessageBox, ElMessage } from 'element-plus'
import gostore from '@/services/algorithm-store'
import { findItem } from '@/api/jsonApi'

interface Row {
  name: '',
  description: '',
  envversion: '',
  file: '',
  created: ''
}

const data = ref<Row>({ 
  name: '',
  description: '',
  envversion: '',
  file: '',
  created: ''
 })
const form = reactive<Row>({
  name: '',
  description: '',
  envversion: '',
  file: '',
  created: ''
})

const route = useRoute();
const { t } = useI18n()
const dialogVisible = ref<boolean>(false)
const activeName = ref<string>("code")
const details = ref<any>({})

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
  form.description = data.value.desc
})

const onsave = () => {
  
}

const createVersion = () => {
  window.history.pushState(null, '', "/algorithem/layer/" + route.params.id + "/version/creation")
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
  const detailsData = await findItem('layers', route.params.id, {include: 'versions'})
  const data = gostore.sync(detailsData.data)
  details.value = data
  // versionArray.value = data.versions ? data.versions : []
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

    // .detail-title {
    //   display: flex;
    //   flex-direction: column;
    //   justify-content: space-around;
    //   height: 50px;
    //   background-color: gray;

    //   .detail-title-row {
    //     display: flex;
    //     flex-direction: row;

    //     .left {
    //       display: flex;
    //       flex-direction: row;
    //       flex-grow: 0;

    //       b {
    //         padding: 15px;
    //         font-size: 14px;
    //       }
    //     }

    //     .right {
    //       display: flex;
    //       flex-direction: row-reverse;
    //       flex-grow: 1;
    //       margin: 15px 30px;
    //     }
    //   }

    // }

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