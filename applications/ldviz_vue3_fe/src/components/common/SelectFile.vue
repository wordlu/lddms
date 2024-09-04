<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { getPath } from '@/api/api_v1/data_source'
import { sortByFirst } from '@/utils'

const { t } = useI18n()

interface PathListType {
  type: string
  path: string
  parent: string
}

const emit = defineEmits<{
  (e: 'confirm', filePath: string): void
}>()

const props = defineProps<{
  // 是否是选择文件夹
  isdir?: boolean
  path?: string
}>()

let selectedDir = '' // 记录用户选择的文件夹路径, 存储至locaStorage, 下次选择时复用

const optionShow = ref<boolean>(false)
// 当前选中的文件路径
const curPath = ref<string>(props.path || '')
// 文件列表
let pathList = ref<PathListType[]>([])
// 显示的文件列表
let pathListVisible = ref<PathListType[]>([])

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
    selectedDir = fullPath
    getQueryPath(fullPath)
  } else if (item.type === 'dir') {
    // 进入指定目录,拼接目录路径
    if (item.parent.endsWith('/')) {
      fullPath = item.parent + item.path + '/'
    } else {
      fullPath = item.parent + '/' + item.path + '/'
    }
    selectedDir = fullPath
    getQueryPath(fullPath)
  } else {
    // 选中指定文件
    const _dir = `${item.parent}${item.parent.endsWith('/') ? '' : '/'}`
    fullPath = `${_dir}${item.path}`
    selectedDir = _dir
    optionShow.value = false
  }
  curPath.value = fullPath
}

// 确认选择文件事件
const confirmFile = () => {
  // 如果需要选择的是文件夹
  localStorage.setItem('selectedDir', selectedDir)
  if (props.isdir) {
    emit('confirm', curPath.value)
    optionShow.value = false
    return
  }

  // 如果需要选择文件,判断选择的文件是否符合
  const type: string = curPath.value.substring(curPath.value.lastIndexOf('.'))
  if (['.pbf', '.pcap', '.bag', '.csv', '.pcd'].indexOf(type) < 0) {
    ElMessage.error(t('common.fileErrorTip'))
    return
  }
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
  // 如果是获取文件夹,则只返回文件夹,不显示文件
  if (props.isdir) {
    pathListVisible.value = pathList.value.filter((item) => {
      return (
        (item.type === 'dir' && item.parent === parentPath && item.path.indexOf(path) > -1) ||
        item.type === '..'
      )
    })
  } else {
    pathListVisible.value = pathList.value.filter((item) => {
      return (item.parent === parentPath && item.path.indexOf(path) > -1) || item.type === '..'
    })
  }
}

onMounted(async () => {
  await getPathList()
  const _historyDir = localStorage.getItem('selectedDir') || '/'
  curPath.value = _historyDir
  getQueryPath(_historyDir)
  togOptionShow(true)
})
</script>
<template>
  <div class="flex">
    <div class="select">
      <el-input
        v-model="curPath"
        style="color: black"
        :title="curPath"
        :placeholder="t('common.selectFile')"
        @focus="togOptionShow(true)"
        @input="getQueryPath" />
      <div v-show="optionShow" class="options el-select-dropdown el-popper is-dark">
        <div class="el-select-dropdown__list">
          <div v-if="!pathListVisible.length" class="el-table__empty-text">暂无数据</div>
          <div
            v-for="item in pathListVisible"
            v-else
            :key="item.path"
            class="el-select-dropdown__item"
            :class="{ 'is-dir': item.type !== 'file' }"
            @click="getSelectPath(item)">
            {{ item.path }}
          </div>
        </div>
      </div>
    </div>
    <el-button @click="confirmFile">{{ t('common.confirm') }}</el-button>
  </div>
</template>
<style lang="scss" scoped>
.flex {
  align-items: center;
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
    max-height: 360px;
    overflow: auto;
    .el-select-dropdown__item {
      color: #fff;
      &:hover {
        background: rgba(0, 0, 0, 0.3);
      }
      &.is-dir {
        color: #409eff;
      }
    }
  }
}
</style>
