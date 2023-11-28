<template>
    <div class="container">
        <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item :to="{ path: '/dmsshell/userlist' }">系统管理</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/dmsshell/policies' }">策略</el-breadcrumb-item>
            <el-breadcrumb-item>创建策略</el-breadcrumb-item>
       </el-breadcrumb>
        <div class="panel">
        </div>
        <div class="summary">
            <div class="title-pane">
                <div class="title">策略详细信息</div>
            </div> 
            <div class="detail-pane">
              <el-form  :model="policyDetails" label-width="80px">
                <el-form-item label="策略名称" :rules="[
        {
          required: true,
          message: '请输入策略名称',
          trigger: 'blur',
        },
        {
          message: '请输入策略名称',
          trigger: ['blur', 'change'],
        },
      ]" prop="name" >
                  <el-input v-model="policyDetails.name" ref="policyNameInput" />
                </el-form-item>
                <el-form-item label="策略描述">
                  <el-input v-model="policyDetails.description" />
                </el-form-item>
              </el-form>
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
import { ref, reactive ,onMounted} from "vue"
import type {  } from "element-plus"
import { ElMessage ,FormRules } from 'element-plus'
import { useRoute } from 'vue-router'
import jsCookie from 'js-cookie'
import axios from "axios"

// const policyDetails = ref<any>({})
    const policyDetails = ref({ name: '' });
    const policyNameInput = ref(null);

const route = useRoute();
const text = ref<string>(JSON.stringify({
        "Version":"xxx",
        "Statement": [
            {
                "sid": new Date().getTime().toString(),
                "effect": "Allow",
                "action": [],
                "resource": []
            }
        ]
    }))

const isJSON = (str:string) => {
    if (typeof str == 'string') {
        try {
            var obj=JSON.parse(str);
            if(typeof obj == 'object' && obj ){
                return true;
            }else{
              ElMessage({
                message: '请输入json格式的权限',
                type: 'error',
              })
              return false;
            }

        } catch(e) {
          ElMessage({
            message: '请输入json格式的权限',
            type: 'error',
          })
            return false;
        }
    }
    ElMessage({
      message: '请输入json格式的权限',
      type: 'error',
    })
}

const rules = reactive<FormRules<Row>>({
  username: [
  ],
  name: [
  ],
})

// 


// 



const onsave = (edt: string) => {
    if (!policyDetails.value.name) {
        return
    } 

  try {
        const isjson = isJSON(edt)
        if (!isjson) return;
        const headers = {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Ld-Project": window.server.client_name,
          "Authorization": jsCookie.get('Token')
        }
        const params = {
          "name": policyDetails.value.name,
          "description": policyDetails.value.description,
          "statements": JSON.parse(edt)
      }
      axios.post(`http://${window.server.ssoPrefix}/api/access-policy/policies`, params, {
              headers: headers
          }).then((res) => {
            ElMessage({
                    message: '操作成功',
                    type: 'success',
                })
              window.history.pushState(null,'',`/dmsshell/policies`)
          }).catch(err => {
                const {response: {data: {errorMessage}}} = err
                ElMessage({
                    message: errorMessage ? errorMessage : '操作失败',
                    type: 'error',
                })
            })
    } catch (error) {
        console.log(error)
    }
}
// 在组件挂载时设置输入框焦点
onMounted(() => {
      policyNameInput.value.focus();
    });

</script>

<style lang="scss" scoped>

.el-button--primary {
  background: #FF7900;
  border: none;
}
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
            // padding: 10px;
            width: 100%;
            display: flex;
            flex-direction: row;
            align-items: center;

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
        // padding: 0 30px;
        // border: 1px solid gray;
        display: flex;
        flex-direction: column;

        .title-pane {
            display: flex;
            flex-direction: row;
            // background-color: lightgrey;

            .title {
                margin-bottom: 20px;
                font-size: 18px;
                font-weight: 600;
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
        margin-top: 20px;
        // border: 1px solid gray;
        flex-flow: 1;
    }
}

</style>