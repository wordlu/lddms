<script lang="ts" setup>
import { useI18n } from 'vue-i18n'
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { login } from '@/api_v1/data_source'
// import { matrix4ToTf } from '@/utils'

const router = useRouter()
const { t } = useI18n()
// onMounted 钩子
onMounted(() => {
  const lang = localStorage.getItem('lang') || 'zh-CN'
  data.langOptions.map((item) => {
    if (item.value == lang) {
      data.lang = item.label
    }
  })
  window.addEventListener('keydown', handleKeyDown)

  // let a = [
  //   [0.96708, 0.05321, 0.24886, 3.74661],
  //   [-0.05159, 0.99858, -0.01306, 0.15883],
  //   [-0.2492, -0.00021, 0.96845, 0.58066],
  //   [0, 0, 0, 1],
  // ]
  // console.log('front-----------', matrix4ToTf(a))
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown, false)
})
// 修正：回车登录
const handleKeyDown = (eve: KeyboardEvent) => {
  if (eve.code === 'Enter' || eve.key === 'Enter') {
    onSubmit()
  }
}
// 定义数据
interface Data {
  lang: string
  langOptions: Array<{ value: string; label: string }>
}
const data = reactive<Data>({
  lang: '中文',
  langOptions: [
    { value: 'zh-CN', label: '中文' },
    { value: 'en', label: 'english' },
  ],
})
// 语言修改
function langChanged(val: string) {
  localStorage.setItem('lang', val)
  router.go(0)
}
//表单
const ruleFormRef = ref<FormInstance>()
//用户信息表单
const ruleForm = reactive({
  username: '',
  password: '',
})
//规则
const rules = reactive<FormRules>({
  username: [{ required: true, message: t('login.usernameError'), trigger: 'blur' }],
  password: [
    {
      required: true,
      message: t('login.passwordError'),
      trigger: 'blur',
    },
  ],
})
//提交
const onSubmit = () => {
  login(ruleForm).then((res) => {
    if (res.status == 200) {
      sessionStorage.setItem('sessionId', 'true')
      ElMessage.success(t('login.loginSuccess'))
      router.push('/lidar_cali/lidar')
    } else {
      ElMessage.error(res.msg)
    }
  })
}
</script>
<template>
  <div class="login_box">
    <div class="loginBox rounded-md shadow-2xl overflow-hidden">
      <div class="loginBox_header">
        <img src="../assets/login_logo.png" width="130" height="60" />
        <span class="header_fontColor">
          {{ t('login.calibrator') }}
        </span>
        <div class="header_lang">
          <!-- 语言切换 -->
          <el-dropdown @command="langChanged">
            <div class="header_lang_label">
              <span>{{ data.lang }}</span>
              <Icon icon="ic:baseline-keyboard-arrow-down" />
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="item in data.langOptions"
                  :key="item.value"
                  :label="item.label"
                  :command="item.value"
                  >{{ item.label }}</el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <div class="login_user">
        <el-form
          ref="ruleFormRef"
          :model="ruleForm"
          :rules="rules"
          label-width="120px"
          class="demo-ruleForm"
          status-icon>
          <el-form-item :label="t('login.username')" prop="name">
            <el-input v-model="ruleForm.username" />
          </el-form-item>
          <el-form-item :label="t('login.password')" prop="password">
            <el-input v-model="ruleForm.password" type="password" show-password />
          </el-form-item>
          <el-form-item>
            <div class="submit_button rounded-md" @click="onSubmit" @keydown.enter="handleKeyDown">
              {{ t('login.login') }}
            </div>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>
<style lang="scss" scoped>
$bg-color: #35333f;
$fn-color: #eb5e24;
.login_box {
  width: 100%;
  height: 100%;
  background-color: $bg-color;
  display: flex;
  justify-content: center;
  align-items: center;
}
.loginBox {
  width: 30rem;
  height: 20rem;
  &_header {
    height: 4rem;
    width: 100%;
    padding: 0 0.5rem;
    background-color: #35333f;
    border-bottom: 1px solid black;
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}
.header_fontColor {
  color: $fn-color;
  font-size: 1.2rem;
  font-weight: 600;
}
.header_lang {
  width: 4rem;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  &_label {
    width: 4rem;
    display: flex;
    color: $fn-color;
    font-size: 1rem;
  }
}
.login_user {
  flex: 1;
  padding: 2rem 1.5rem;
  box-sizing: border-box;
}
.submit_button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  line-height: 1;
  height: 32px;
  white-space: nowrap;
  cursor: pointer;
  color: #ffffff;
  font-size: 16px;
  text-align: center;
  box-sizing: border-box;
  outline: 0;
  transition: 0.1s;
  vertical-align: middle;
  background-color: $fn-color;
  border: black;
  border-color: $fn-color;
  padding: 8px 15px;
  &:hover {
    background-color: #eb5c24d7;
  }
}
</style>
