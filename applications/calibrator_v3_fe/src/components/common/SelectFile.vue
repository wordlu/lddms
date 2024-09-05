<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { getPath } from '@/api_v1/data_source'
import { sortByFirst } from '@/utils'

const { t } = useI18n()

interface PathListType {
  type: string
  path: string
  parent: string
}

const emit = defineEmits<{
  (e: 'confirm', filePath: string): void
  (e: 'close'): void
}>()
const props = defineProps<{
  // 是否是选择文件夹
  isdir?: boolean
  path?: string
}>()

const dialogVisible = ref<boolean>(true)

const optionShow = ref<boolean>(false)

const curPath = ref<string>(props.path || '') // 当前选中的文件路径

let pathList = ref<PathListType[]>([]) // 文件列表

let pathListVisible = ref<PathListType[]>([]) // 显示的文件列表

const togOptionShow = (visible: boolean) => {
  optionShow.value = visible
}

// 点击选项选中路径
const getSelectPath = async (item: PathListType) => {
  let fullPath = ''
  if (item.path === '..') {
    // 返回上级目录,获取到上级目录
    const lastIdx = item.parent.lastIndexOf('/')
    // 倒数第二个'/'所在位置
    const secLastInd = item.parent.lastIndexOf('/', lastIdx - 1)
    fullPath = item.parent.substring(0, secLastInd + 1) || '/'
    getQueryPath(fullPath)
  } else if (item.type === 'dir') {
    // 进入指定目录,拼接目录路径
    if (item.parent.endsWith('/')) {
      fullPath = item.parent + item.path + '/'
    } else {
      fullPath = item.parent + '/' + item.path + '/'
    }
    getQueryPath(fullPath)
  } else {
    // 选中指定文件
    if (props.isdir) {
      return
    }
    fullPath = `${item.parent}${item.parent.endsWith('/') ? '' : '/'}${item.path}`
    optionShow.value = false
  }
  curPath.value = fullPath
}

// 确认选择文件事件
const confirmFile = () => {
  // 如果需要选择的是文件夹
  if (props.isdir) {
    emit('confirm', curPath.value)
    optionShow.value = false
    return
  }

  // 如果需要选择文件,判断选择的文件是否符合
  const type: string = curPath.value.substring(curPath.value.lastIndexOf('.'))
  // if (['.pbf', '.pcap', '.bag', '.csv', '.pcd'].indexOf(type) < 0) {
  //   ElMessage.error(t('common.fileErrorTip'))
  //   return
  // }
  emit('confirm', curPath.value)
}

// 接口获取路径
const getPathList = async (path?: string) => {
  let res = await getPath(path)
  if (res.status !== 200) {
    return
  }
  //push文件夹路径列表
  sortByFirst(res.subdirs).forEach((item) => {
    pathList.value.push({ path: item, type: 'dir', parent: path || '/' })
  })
  // push文件列表
  sortByFirst(res.files).forEach((item: string) => {
    pathList.value.push({ path: item, type: 'file', parent: path || '/' })
  })
  // push返回上层的按钮
  if (path) {
    pathList.value.push({ path: '..', type: 'dir', parent: path || '/' })
  }
}

// 根据查询字段返回显示路径
const getQueryPath = async (query: string) => {
  // 最后一个"/"字符所在位置
  const lastSplashIdx = query.lastIndexOf('/')
  // 截取最后一个"/"字符之前的内容作为目录名称,如果不存在默认"/"根目录
  let parentPath = query.substring(0, lastSplashIdx + 1) || '/'
  // 截取最后一个"/"字符之后的内容作为指定目录下的文件或目录名称
  let path = query.substring(lastSplashIdx + 1)

  if (lastSplashIdx === query.length - 1) {
    // 如果输入的是路径,则看一下当前目录下是否有该路径,如果没有,从接口获取
    let _has = pathList.value.find((item) => item.parent === parentPath)
    if (!_has) {
      await getPathList(parentPath)
    }
  }

  getPathVisible(parentPath, path)
}

// 返回指定目录下,包含指定名称的文件或者路径
const getPathVisible = (parentPath: string, path: string) => {
  pathListVisible.value = pathList.value.filter((item) => {
    return (item.parent === parentPath && item.path.indexOf(path) > -1) || item.type === '..'
  })
}

function handleClose() {
  emit('close')
}

onMounted(async () => {
  await getPathList()
  getQueryPath('/')
  togOptionShow(true)
})
</script>
<template>
  <el-dialog v-model="dialogVisible" width="30%" :before-close="handleClose" destroy-on-close>
    <div class="wrap">
      <div class="flex">
        <div class="select">
          <el-input
            v-model="curPath"
            style="color: black"
            :title="curPath"
            :placeholder="isdir ? t('common.selectDir') : t('common.selectFile')"
            @focus="togOptionShow(true)"
            @input="getQueryPath" />
          <div v-show="optionShow" class="options el-select-dropdown el-popper is-light">
            <div class="el-select-dropdown__list">
              <div v-if="!pathListVisible.length" class="el-table__empty-text">暂无数据</div>
              <div
                v-for="item in pathListVisible"
                v-else
                :key="item.path"
                class="el-select-dropdown__item"
                :class="{ 'is-dir': item.type !== 'file', disabled: isdir && item.type === 'file' }"
                @click="getSelectPath(item)">
                {{ item.path }}
              </div>
            </div>
          </div>
        </div>
        <el-button type="primary" class="ml-2" @click="confirmFile">
          {{ t('common.confirm') }}
        </el-button>
      </div>
      <slot name="process"></slot>
    </div>
  </el-dialog>
</template>
<style lang="scss" scoped>
.wrap {
  height: 320px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .el-select,
  .select {
    width: 86%;
    position: relative;
  }

  .options {
    width: 100%;
    z-index: 1;
  }
  .el-select-dropdown__list {
    max-height: 260px;
    overflow: auto;
    .el-select-dropdown__item {
      color: #fff;
      &:hover {
        background: rgba(0, 0, 0, 0.3);
      }
      &.is-dir {
        color: #409eff;
      }
      &.disabled {
        cursor: not-allowed;
        color: rgba(255, 255, 255, 0.5);

        &:hover {
          background: transparent;
        }
      }
    }
  }
}
</style>
