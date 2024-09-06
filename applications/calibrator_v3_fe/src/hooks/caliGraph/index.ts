import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import JSZip from 'jszip'
import { downloadFile } from '@/utils'
import { i18nWithout } from '@/locales'

import type { I18n, I18nOptions } from 'vue-i18n'
import { createI18n } from 'vue-i18n'

async function createI18nOptions(): Promise<I18nOptions> {
  const locale = localStorage.getItem('lang') || 'zh-CN' // 获取本地语言
  const defaultLocal = await import(`../../locales/langs/${locale}.ts`) // 加载语言入口文件
  const message = defaultLocal.default ?? {} // 获取到语言翻译内容

  return {
    locale,
    messages: {
      [locale]: message,
    },
    fallbackLocale: 'en',
    legacy: false, // you must set `false`, to use Composition API
  }
}

export const createI18nInstance = async () => {
  const options = await createI18nOptions()
  return createI18n(options) as I18n
}

let t = (i18nWithout?.global as any)?.t
if (!t) {
  const i18n = await createI18nInstance()
  t = i18n.global.t
}


const zip = new JSZip()

export function useNodeData() {
  let nodeMap: any = {} // 以层级关系的形式保存node节点
  const nodeData = ref<any[]>([]) // 以数组的形式保存杆位数据，用于在页面列表的显示

  const nodeAll = computed(() => {
    // 返回所有节点，传递给节点配置弹窗内供上级杆位选择框使用
    return nodeData.value.map((i) => ({ id: i.id, name: i.name }))
  })

  const hasCenter = computed(() => {
    // 是否已存在中心杆，已存在时节点配置弹窗内不显示中心杆选项
    return nodeData.value.findIndex((i) => i.isCenter) > -1
  })

  // 上传全局标定配置文件: 文件需要按指定的方式提前做好命名
  function handleFile(data: any) {
    const result: any = {}
    const pole_reg = /^(\d+)_(\d+)\.json$/ // 本杆位至上级杆位标定结果得文件校验规则:形如 1_2.json 的文件
    const m_gnd_reg = /M_GND_(\d+)/ // 本杆位主雷达至地面的标定矩阵，形如 M_GND_1.json
    const s_m_reg = /S\d*_M_(\d+)/ // 本杆位辅雷达至主雷达的结果，形如 S1_M_1.json
    data.forEach((el: any) => {
      if (el.name === 'Global.json') {
        // 全局标定关系数据: 确定中心杆
        if (!result[el.content.center_pole]) {
          result[el.content.center_pole] = { id: el.content.center_pole }
        }
        result[el.content.center_pole].isCenter = true
        result[el.content.center_pole].name = el.content.center_pole
      } else {
        let res = []
        // 获取到矩阵，兼容两种格式
        if (el.content.matrix4) {
          res = el.content.matrix4.flat()
        } else {
          res = el.content.calibrations[0].matrix4.flat()
        }
        if (pole_reg.test(el.name)) {
          // 本杆位至上级杆位的标定结果
          const name = el.name.match(pole_reg)
          if (!result[name[1]]) {
            result[name[1]] = { id: name[1] }
          }
          result[name[1]].name = name[1]
          result[name[1]].preNodeId = name[2]
          result[name[1]].preNodeName = name[2]
          result[name[1]].preMatrix = res
        }
        if (m_gnd_reg.test(el.name)) {
          // 本杆位主雷达至地面的标定结果
          const name = el.name.match(m_gnd_reg)
          if (!result[name[1]]) {
            result[name[1]] = { id: name[1] }
          }
          result[name[1]].mainMatrix = res
        }
        if (s_m_reg.test(el.name)) {
          // 本杆位辅雷达至主雷达的结果，可能有多个，sideMatrix以数组的形式保存
          const name = el.name.match(s_m_reg)
          if (!result[name[1]]) {
            result[name[1]] = { id: name[1] }
          }
          if (!result[name[1]].sideMatrix) {
            result[name[1]].sideMatrix = [res]
          } else {
            result[name[1]].sideMatrix.push(res)
          }
        }
      }
    })
    nodeMap = result

    formatNodeData()
  }

  // 添加一个杆位
  function addNode(data: any, isEdit = false) {
    // if (!editNode.value.id) {
    if (isEdit) {
      // 存在id时为编辑杆位节点
      data.id = new Date().getTime()
    }
    data.ancestors = []

    if (nodeMap[data.preNodeId]) {
      data.preNodeName = nodeMap[data.preNodeId].name
    }

    // 更新父节点的祖先节点信息
    if (data.preNodeId && nodeMap[data.preNodeId]) {
      data.ancestors = [...nodeMap[data.preNodeId].ancestors, nodeMap[data.preNodeId]]
    }

    // 将新节点加入全局节点数据
    nodeMap[data.id] = data

    formatNodeData()
  }

  // 删除一个指定的节点
  function deleteNode(index: number, node: any) {
    const hasChild = nodeData.value.findIndex((i) => i.preNodeId === node.id) > -1
    if (hasChild) {
      ElMessage.error(t('caliGraph.delErrorTip'))
      return false
    }
    nodeData.value.splice(index, 1)
    delete nodeMap[node.id]
    formatNodeData()
    return true
  }

  // 删除所有数据
  function deleteAllNode() {
    nodeMap = {}
    formatNodeData()
  }

  function formatNodeData() {
    nodeData.value = []
    for (const key in nodeMap) {
      if (!Object.hasOwnProperty.call(nodeMap, key)) return
      const ancestors: any[] = []
      const target = nodeMap[key]
      if (!target.isCenter) target.isCenter = false
      target.ancestors = findAncestors(key, ancestors)
      if (target.preNodeId) {
        target.preNodeName = nodeMap[target.preNodeId].name
      }
      nodeData.value.push(nodeMap[key])
    }

    function findAncestors(nodeId: string, ancestors: any[]) {
      const currentNode = nodeMap[nodeId]
      if (!currentNode || !currentNode.preNodeId) {
        return ancestors
      }
      ancestors.unshift(nodeMap[currentNode.preNodeId]) // 将父节点添加到数组
      findAncestors(currentNode.preNodeId, ancestors)
      return ancestors
    }
  }

  // 导出全局标定数据
  function exportGlobalData() {
    ElMessageBox.prompt(t('common.inputFileName'), t('common.fileNameTip'), {
      confirmButtonText: t('common.confirm'),
      cancelButtonText: t('common.cancel'),
      inputValue: 'res',
    })
      .then(({ value }) => {
        let centerNode = {}
        const nodeGraph: any = []
        nodeData.value.forEach((i) => {
          if (i.isCenter) {
            centerNode = i
          }
          if (i.preNodeId) {
            nodeGraph.push({ pole: i.name, pre_pole: i.preNodeName })
          }
        })
        const global = {
          center_pole: centerNode.name,
          pole_number: nodeData.value.length,
          hierarchies: nodeGraph,
        }

        zip.file('Global.json', JSON.stringify(global)) // 全局标定信息文件

        const pole_global = zip.folder('Pole_Global') // 定义杆位标定文件夹：包含所有杆位至中心杆的标定结果
        // const m_gnd = zip.folder('M_GND') // 定义主传感器单杆标定文件夹：包含所有
        const s_gnd = zip.folder('S_GND') // 定义辅传感器至本杆地面的标定文件夹

        for (const key in nodeMap) {
          if (!Object.hasOwnProperty.call(nodeMap, key)) return
          const pole = nodeMap[key]
          if (!pole.isCenter) {
            // 封装所有杆位到中心杆位的标定结果并添加至全局标定结果文件夹
            pole.centerMatrix = formatPoleMatrix(pole)
            pole_global.file(
              `${pole.name}_${centerNode.name}.json`,
              JSON.stringify({ matrix4: pole.centerMatrix })
            )
          }
          // 封装本杆位的辅雷达至地面的矩阵
          if (pole.sideMatrix) {
            for (let i = 0; i < pole.sideMatrix.length; i++) {
              const res = calculateResult(pole.mainMatrix, pole.sideMatrix[i])
              s_gnd.file(`S${i + 1}_GND_${pole.name}.json`, JSON.stringify({ matrix4: res }))
            }
          }
          // m_gnd.file(`M_GND_${pole.name}.json`, JSON.stringify({ matrix4: pole.mainMatrix }))
        }

        // 生成压缩包
        zip.generateAsync({ type: 'blob' }).then(function (content) {
          // 保存生成的压缩包
          downloadFile(content, value, 'application/zip')
        })
      })
      .catch(() => {
        console.log('cancel')
      })
  }

  // 导出本杆位的标定矩阵
  function exportMatrix(node: any) {
    if (!node.sideMatrix.length) {
      return ElMessage.error(t('caliGraph.noSideTip'))
    }
    for (let i = 0; i < node.sideMatrix.length; i++) {
      const res = calculateResult(node.mainMatrix, node.sideMatrix[i])
      downloadFile(
        JSON.stringify({ matrix4: res }, null, 2),
        `S${i + 1}_GND_${node.name}.json`,
        'application/json'
      )
    }
  }

  // 封装以单杆为维度的标定矩阵
  function formatPoleMatrix(pole: any) {
    if (pole.ancestors.length === 0) {
      return null // 如果数组为空，返回null或者处理错误情况
    }
    // 初始化结果矩阵为第一个矩阵
    if (pole.ancestors.length === 1) {
      return arrayToMatrix(pole.preMatrix)
    }
    let result = pole.ancestors[1].preMatrix
    // 从第二个矩阵开始逐个进行乘积计算
    for (let i = 2; i < pole.ancestors.length; i++) {
      result = calculateResult(result, pole.ancestors[i].preMatrix)
    }
    result = calculateResult(result, pole.preMatrix)
    return result
  }

  function calculateResult(mat_a: number[], mat_b: number[]) {
    const matrixA = arrayToMatrix(mat_a)
    const matrixB = arrayToMatrix(mat_b)

    // 创建一个新的4x4矩阵来存储结果
    const result: any = []
    for (let i = 0; i < 4; i++) {
      result[i] = []
      for (let j = 0; j < 4; j++) {
        result[i][j] = 0
        for (let k = 0; k < 4; k++) {
          result[i][j] += matrixA[i][k] * matrixB[k][j]
        }
      }
    }
    return result
  }

  function arrayToMatrix(array: number[]) {
    // 将一维数组转换为二维数组表示矩阵
    const matrix4 = []
    for (let i = 0; i < 4; i++) {
      matrix4[i] = array.slice(i * 4, i * 4 + 4)
    }
    return matrix4
  }

  return {
    nodeMap,
    nodeData,
    nodeAll,
    hasCenter,
    addNode,
    handleFile,
    deleteNode,
    deleteAllNode,
    exportGlobalData,
    exportMatrix,
  }
}
