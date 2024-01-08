<template>
  <div class="container">
    <el-breadcrumb :separator-icon="ArrowRight">
      <el-breadcrumb-item :to="{ path: '/algorithem/algorithempanel' }">算法库</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/algorithem/envs' }">环境列表</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: `/algorithem/env/${$route.params.envId}` }">{{ $route.params.envId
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
  </div>
</template>

<script lang="ts" setup>
import { ArrowRight } from "@element-plus/icons-vue"
import { ref, reactive, onMounted } from "vue"
import Versions from './Versions.vue'
import Alias from './Alias.vue'
import Layers from './Layers.vue'
import Editor from "../Common/Editor.vue"
import type { TabsPaneContext } from 'element-plus'
import { useRoute } from 'vue-router'
import jsCookie from 'js-cookie'
import { useI18n } from 'vue-i18n'
import { ElMessageBox, ElMessage } from 'element-plus'
import gostore from '@/services/algorithm-store'
import { findItem, patchItem } from '@/api/jsonApi'
// import { funcUploadCode, funcPathContent } from '@/api/api'

// interface Row {
//   name: '',
//   description: '',
//   latestversion: '',
//   created: '',
//   alias: ''
// }
const route = useRoute();
const { t } = useI18n()
// const data = ref<Row>({ name: '', description: '', latestversion: '', created: '', alias: '' })
const details = ref<any>({})
const alias = ref<any>([])
// const dialogVisible = ref<boolean>(false)
// const activeName = ref<string>("code")
// const versionArray = ref<any>([])
// const zipUrl = ref<string>('')
// const codeContent = ref<string>('')

// const handleClick = (tab: TabsPaneContext, event: Event) => {
//   console.log(tab, event)
//   activeName.value = tab.paneName
// }

// const onsave = (res) => {
//   const params = {
//     "type": "edit",
//     "content": res
//   }
//   funcUploadCode(params, `${zipUrl.value}Dockerfile`).then(res => {
//     ElMessage({
//       message: "保存成功",
//       type: 'success',
//     })
//   })
// }

// const formatterAlias = (data) => {
//   // return data ? data.toString() : '暂无别名'
//   return data
// }

// const handleUpdateDetail = () => {
//   dialogVisible.value = false
//   // TODO: update detail
// }

const handleCloseTag = (name) => {
  ElMessageBox.alert(`确认删除别名 ${name} ？`, '删除别名', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    callback: (action) => {
      const aliasArr = details.value.alias.filter(it => it !== name)
      const params = {
        data: {
          type: 'environmentversions',
          id: route.params.versionId,
          attributes: {
            "alias": aliasArr
          }
        }
      }
      patchItem('environmentversions', params).then(res=>{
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
        type: 'environmentversions',
        id: route.params.versionId,
        attributes: {
          "alias": aliasArr
        }
      }
    }
    patchItem('environmentversions', params).then(res=>{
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
  const detailsData = await findItem('environmentversions', route.params.versionId, {})
  const data = gostore.sync(detailsData.data)
  details.value = data
  alias.value = data.alias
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
        background-color: #fff;
      }
    }
  }
}
</style>