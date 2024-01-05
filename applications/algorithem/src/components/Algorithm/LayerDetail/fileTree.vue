<template>
  <div class="file-tree">
    <el-tree :data="treeData" accordion :load="loadNode" :lazy="true"></el-tree>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElTree } from 'element-plus'

// 初始化树数据
const treeData = ref([])

// 模拟异步加载节点数据
async function loadNode(node, resolve) {
  console.log({ node })
  if (node.level === 0) {
    // 顶层节点，直接加载
    const data = await fetchRootData()
    resolve(data)
  } else {
    // 子节点，延迟加载
    setTimeout(async () => {
      const data = await fetchChildData(node.key)
      resolve(data)
    }, 1000)
  }
}

// 获取顶层节点数据
async function fetchRootData() {
  // 在这里编写获取顶层节点数据的逻辑，可以调用后端接口等方式获取数据
  // 返回一个符合Element Plus el-tree要求的数组格式，例如：
  return [
    { id: 1, label: '节点1', children: [], isLeaf: false },
    { id: 2, label: '节点2', children: [], isLeaf: false },
    { id: 3, label: '节点3', children: [], isLeaf: false },
  ]
}

// 获取子节点数据
async function fetchChildData(parentKey) {
  // 在这里编写获取子节点数据的逻辑，可以调用后端接口等方式获取数据
  // 返回一个符合Element Plus el-tree要求的数组格式，例如：
  return [
    { id: parentKey + '-1', label: '子节点1', children: [], isLeaf: true },
    { id: parentKey + '-2', label: '子节点2', children: [], isLeaf: true },
    { id: parentKey + '-3', label: '子节点3', children: [], isLeaf: true },
  ]
}
</script>
<style lang="scss" scoped>
  .file-tree {
    margin-top: 10px;
    width: 200px;
    overflow: auto;
  }
</style>
