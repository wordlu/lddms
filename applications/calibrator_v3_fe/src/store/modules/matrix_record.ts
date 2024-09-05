import { defineStore } from 'pinia'
import { store } from '@/store'
import * as echarts from 'echarts/core'
import {
  TitleComponent,
  TitleComponentOption,
  TooltipComponent,
  TooltipComponentOption,
} from 'echarts/components'
import { GraphChart, GraphSeriesOption } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import {
  ContentType,
  ControllerType,
  LinkItemType,
  MatrixGraphNodeType,
  MatrixRecordItemType,
  MatrixRecordJsonType,
} from '../types/matrix_record_controls'
import { ElMessage } from 'element-plus'
import { LegendComponent } from 'echarts/components'
import { Matrix4 } from 'three'
import { downloadFile, matrixRecordCsvToArray, readFileAsync } from '@/utils'
echarts.use([TitleComponent, TooltipComponent, GraphChart, CanvasRenderer, LegendComponent])

type EChartsOption = echarts.ComposeOption<
  TitleComponentOption | TooltipComponentOption | GraphSeriesOption
>
export const useMatrixCaliStore = defineStore('MatrixCali', {
  state: (): ControllerType => ({
    // 既可以作为选项，也可以作为echarts图表的data
    nodeOptions: [],
    // 绘图 HTMLElement
    echartPlot: null,
    // echart 示例
    myChart: null,
    //
    eChartTitle: '',
    //
    eChartCategories: [],
    //
    eChartLinks: [],
    //
    recordMap: new Map(),
    //
    transformRoot: '',
    transformEchartPlot: null,
    transformEchart: null,
    transformEchartTitle: '',
    transformChartLinks: [],
    transformCategories: [],
  }),
  actions: {
    // 添加节点选项
    addNewNodeOption(item: MatrixGraphNodeType) {
      if (this.nodeOptions.findIndex((it) => it.value === item.targetNode) === -1) {
        this.nodeOptions.push({
          label: item.targetNode,
          value: item.targetNode,
          category: item.category,
        })
      }
    },

    addNewNodeOptionByStr(val: string, cate: string) {
      if (this.nodeOptions.findIndex((it) => it.value === val) === -1) {
        this.nodeOptions.push({
          label: val,
          value: val,
          category: cate,
        })
      }
    },
    //初始化 echarts绘图
    initEchart(dom: HTMLDivElement, title: string) {
      // 绘图 HTMLElement
      this.echartPlot = dom
      this.myChart = echarts.init(dom)
      // this.eChartTitle = title;
      // this.updateGraphElements();
    },
    // 转换后的
    initTransformEchart(dom: HTMLDivElement, title: string) {
      // 绘图 HTMLElement
      this.transformEchartPlot = dom
      this.transformEchart = echarts.init(dom)
      // this.transformEchartTitle = title;
      // this.updateTransformGraphElements();
    },
    // 更新节点
    updateLeafItem(val: MatrixGraphNodeType) {
      if (val.nodeType === 1) {
        val.category = val.targetNode
        this.updateGraphCategories(val.category)
      } else {
        const findItem = this.nodeOptions.find((item) => item.value === val.sourceNode)
        if (!findItem) {
          ElMessage.error('sys error')
          return
        }
        val.category = findItem.category
        this.updateGraphLinks(val)
      }
      this.addNewNodeOption(val)
      // 更新记录字典
      this.updateGraphMapItem(val)
    },
    updateGraphLinks(val: MatrixGraphNodeType) {
      const findItem = this.eChartLinks.find(
        (item) => item.sourceNode === val.sourceNode && item.targetNode === val.targetNode
      )
      if (findItem) {
        ElMessage.error('sys error')
        return
      } else {
        this.eChartLinks.push({
          // targetNode: val.targetNode, // 节点名称
          // sourceNode: val.sourceNode, // 指向的节点
          // matrixArr: val.matrixArr,
          // category: val.category,
          ...val,
        })
      }
      this.updateGraphElements()
    },
    // 更新图谱
    updateGraphElements() {
      const option = {
        title: { text: this.eChartTitle },
        tooltip: {},
        animationDurationUpdate: 1500,
        animationEasingUpdate: 'quinticInOut',

        legend: [
          {
            data: this.eChartCategories.map((item) => item.name),
          },
        ],
        series: [
          {
            type: 'graph',
            // layout: "none",
            layout: 'force',
            symbolSize: 40,
            roam: true,

            label: {
              show: true,
            },
            labelLayout: {
              hideOverlap: true,
            },
            edgeSymbol: ['circle', 'arrow'],
            edgeSymbolSize: [4, 10],
            edgeLabel: {
              fontSize: 10,
            },
            data: this.nodeOptions.map((item) => {
              return {
                ...item,
                name: item.value,
              }
            }),
            links: this.eChartLinks.map((item) => {
              return {
                ...item,
                source: item.sourceNode,
                target: item.targetNode,
                value: item.matrixArr.join(','),
                // label: {
                //   show: true,
                //   formatter: (item: any) => {
                //     return `Matrix:${item.data.matrixArr.join(",")}`;
                //   },
                // },
              }
            }),
            categories: this.eChartCategories,
            lineStyle: {
              opacity: 0.9,
              width: 4,
              curveness: 0,
            },
            force: {
              repulsion: 100,
            },
          },
        ],
      } as EChartsOption
      option && this.myChart.setOption(option)
    },
    updateGraphCategories(cateGory: string) {
      if (this.eChartCategories.findIndex((item) => item.name === cateGory) === -1) {
        this.eChartCategories.push({
          name: cateGory,
        })
      }
    },
    // 更新字典
    updateGraphMapItem(val: MatrixGraphNodeType) {
      if (val.nodeType === 1) {
        this.updateGraphMapItemByRoot(val.targetNode, val.category)
      } else {
        this.updateGraphMapItemByLeaf(val)
      }
    },
    // 更新字典
    updateGraphMapItemByRoot(nodeVal: string, category: string) {
      if (!this.recordMap.has(nodeVal)) {
        this.recordMap.set(nodeVal, {
          prev: [],
          next: [],
          category,
        })
      } else {
        console.warn('operate error')
        return
      }
    },
    //
    updateGraphMapItemByLeaf(val: MatrixGraphNodeType) {
      // @ts-ignore
      const posMatrix = new Matrix4().set(...val.matrixArr)
      // @ts-ignore
      const negMatrix = new Matrix4().set(...val.matrixArr).invert()
      // 更新next数组
      if (!this.recordMap.has(val.sourceNode)) {
        this.recordMap.set(val.sourceNode, {
          prev: [],
          next: [
            {
              targetNode: val.targetNode,
              matrix4Val: posMatrix.clone(),
              category: val.category,
            },
          ],
          category: val.category,
        })
      } else {
        const findItem = this.recordMap.get(val.sourceNode)
        if (!findItem) return
        findItem.next.push({
          targetNode: val.targetNode,
          matrix4Val: posMatrix.clone(),
          category: val.category,
        })
      }
      // 更新prev数组
      if (!this.recordMap.has(val.targetNode)) {
        this.recordMap.set(val.targetNode, {
          prev: [
            {
              targetNode: val.sourceNode,
              matrix4Val: negMatrix.clone(),
              category: val.category,
            },
          ],
          next: [],
          category: val.category,
        })
      } else {
        const findItem = this.recordMap.get(val.targetNode)
        if (!findItem) return
        findItem.prev.push({
          targetNode: val.sourceNode,
          matrix4Val: negMatrix.clone(),
          category: val.category,
        })
      }
    },
    //
    changeTransformRootNode() {
      console.log('this, transformRoot', this.transformRoot)
      if (!this.transformRoot) return
      const findItemCategory = this.nodeOptions.find((item) => item.value === this.transformRoot)
      if (!findItemCategory) return
      // 首先继承
      this.transformChartLinks = this.eChartLinks.filter(
        (item) => item.category !== findItemCategory.category
      )
      console.log('old??', this.transformChartLinks)

      this.transformCategories = this.transformChartLinks.map((item) => {
        return { name: item.category }
      })
      this.transformCategories.push({
        name: this.transformRoot,
      })

      const newItems = this.updateTransformItems(this.transformRoot)
      if (newItems) {
        this.transformChartLinks = this.transformChartLinks.concat(newItems)
      }
      console.log('new??', this.transformChartLinks)
      this.updateTransformGraphElements()
    },
    //
    updateTransformGraphElements() {
      const option = {
        title: { text: this.eChartTitle },
        tooltip: {},
        animationDurationUpdate: 1500,
        animationEasingUpdate: 'quinticInOut',

        legend: [
          {
            data: this.transformCategories.map((item) => item.name),
          },
        ],
        series: [
          {
            type: 'graph',
            // layout: "none",
            layout: 'force',
            symbolSize: 40,
            roam: true,

            label: {
              show: true,
            },
            labelLayout: {
              hideOverlap: true,
            },
            edgeSymbol: ['circle', 'arrow'],
            edgeSymbolSize: [4, 10],
            edgeLabel: {
              fontSize: 10,
            },
            data: this.nodeOptions.map((item) => {
              return {
                name: item.value,
              }
            }),
            links: this.transformChartLinks.map((item) => {
              return {
                ...item,
                source: item.sourceNode,
                target: item.targetNode,
                value: item.matrixArr.join(','),
                // label: {
                //   show: true,
                //   formatter: (item: any) => {
                //     return `Matrix:${item.data.matrixArr.join(",")}`;
                //   },
                // },
              }
            }),
            categories: this.transformCategories,
            lineStyle: {
              opacity: 0.9,
              width: 4,
              curveness: 0,
            },
            force: {
              repulsion: 100,
            },
          },
        ],
      } as EChartsOption
      option && this.transformEchart.setOption(option)
    },
    //
    updateTransformItems(nodeVal: string) {
      if (!this.recordMap.has(nodeVal)) return
      const mapItem = this.recordMap.get(nodeVal)
      if (!mapItem) return
      const transInfo = [] as LinkItemType[]
      //
      const calNextArr = ([] as ContentType[]).concat(mapItem.next)
      const calPrevArr = ([] as ContentType[]).concat(mapItem.prev)

      //
      const calNextStr = [] as string[]
      const calPrevStr = [] as string[]
      //
      while (calNextArr.length) {
        const popItem = calNextArr.shift()
        //
        if (popItem?.targetNode && !calNextStr.includes(popItem.targetNode)) {
          calNextStr.push(popItem.targetNode)
          if (popItem.targetNode !== nodeVal) {
            transInfo.push({
              // targetNode: popItem.targetNode, // 节点名称
              // sourceNode: nodeVal, // 指向的节点
              targetNode: nodeVal, // 节点名称
              sourceNode: popItem.targetNode, // 指向的节点
              category: nodeVal, // 类别用来创建不同的根节点类别，
              matrixArr: new Matrix4().copy(popItem.matrix4Val).invert().elements,
            })
            const findItem = this.recordMap.get(popItem.targetNode)
            if (findItem && Array.isArray(findItem.next) && findItem.next.length) {
              for (let i = 0; i < findItem.next.length; i++) {
                if (!calNextStr.includes(findItem.next[i].targetNode)) {
                  // findItem.next[i].matrix4Val.multiply(popItem.matrix4Val)
                  // calNextArr.push(findItem.next[i])
                  // calNextStr.push(findItem.next[i].target)
                  const newItem = {
                    targetNode: findItem.next[i].targetNode,
                    category: findItem.next[i].category,
                    matrix4Val: new Matrix4()
                      .copy(findItem.next[i].matrix4Val)
                      .multiply(popItem.matrix4Val),
                  }
                  calNextArr.push(newItem)
                }
              }
            }
            if (findItem && Array.isArray(findItem.prev) && findItem.prev.length) {
              for (let i = 0; i < findItem.prev.length; i++) {
                if (!calNextStr.includes(findItem.prev[i].targetNode)) {
                  // findItem.prev[i].matrix4Val.multiply(popItem.matrix4Val)
                  // calNextArr.push(findItem.prev[i])
                  // calNextStr.push(findItem.prev[i].target)
                  const newItem = {
                    targetNode: findItem.prev[i].targetNode,
                    category: findItem.prev[i].category,
                    matrix4Val: new Matrix4()
                      .copy(findItem.prev[i].matrix4Val)
                      .multiply(popItem.matrix4Val),
                  }
                  calNextArr.push(newItem)
                }
              }
            }
          }
        }
      }
      //
      while (calPrevArr.length) {
        const popItem = calPrevArr.shift()
        if (popItem?.targetNode && !calPrevStr.includes(popItem.targetNode)) {
          calPrevStr.push(popItem.targetNode)
          if (popItem.targetNode !== nodeVal) {
            transInfo.push({
              // sourceNode: nodeVal,
              // targetNode: popItem.targetNode,
              // matrixArr: popItem.matrix4Val.elements,
              // category: popItem.category,
              targetNode: nodeVal, // 节点名称
              sourceNode: popItem.targetNode, // 指向的节点
              category: nodeVal, // 类别用来创建不同的根节点类别，
              matrixArr: new Matrix4().copy(popItem.matrix4Val).invert().elements,
            })
            const findItem = this.recordMap.get(popItem.targetNode)
            if (findItem && Array.isArray(findItem.prev) && findItem.prev.length) {
              for (let i = 0; i < findItem.prev.length; i++) {
                if (!calPrevStr.includes(findItem.prev[i].targetNode)) {
                  // findItem.prev[i].matrix4Val.multiply(popItem.matrix4Val)
                  // calPrevArr.push(findItem.prev[i])
                  const newItem = {
                    targetNode: findItem.prev[i].targetNode,
                    category: findItem.prev[i].category,
                    matrix4Val: new Matrix4()
                      .copy(findItem.prev[i].matrix4Val)
                      .multiply(popItem.matrix4Val),
                  }
                  calPrevArr.push(newItem)
                }
              }
            }
            if (findItem && Array.isArray(findItem.next) && findItem.next.length) {
              for (let i = 0; i < findItem.next.length; i++) {
                if (!calPrevStr.includes(findItem.next[i].targetNode)) {
                  // findItem.next[i].matrix4Val.multiply(popItem.matrix4Val)
                  // calPrevArr.push(findItem.next[i])
                  const newItem = {
                    targetNode: findItem.next[i].targetNode,
                    category: findItem.next[i].category,
                    matrix4Val: new Matrix4()
                      .copy(findItem.next[i].matrix4Val)
                      .multiply(popItem.matrix4Val),
                  }
                  calPrevArr.push(newItem)
                }
              }
            }
          }
        }
      }
      return transInfo
    },
    //
    exportFile(opt: number, fileName: string) {
      if (opt === 1) {
        this.exportByCsv(fileName)
      } else if (opt === 2) {
        this.exportByJSON(fileName)
      } else return
    },

    async loadByCsv(fileData: any) {
      const fileContent = await readFileAsync(fileData)
      const linkStrItems = await matrixRecordCsvToArray(fileContent)
      if (!Array.isArray(linkStrItems)) return
      const categotyArr: string[] = []
      linkStrItems.forEach((item: any) => {
        const { targetNode = '', sourceNode = '', category = '', matrixArr: matrixStr = '' } = item
        if (targetNode && sourceNode && category && matrixStr) {
          this.addNewNodeOptionByStr(targetNode, category)
          this.addNewNodeOptionByStr(sourceNode, category)
          this.updateLeafItem({
            nodeType: 2,
            targetNode,
            sourceNode,
            category,
            matrixArr: matrixStr.split(','),
          })
          if (categotyArr.findIndex(category) !== -1) {
            categotyArr.push(category)
          }
        }
      })
      categotyArr.forEach((item: string) => {
        this.updateLeafItem({
          nodeType: 1,
          targetNode: item,
          sourceNode: '',
          matrixArr: new Array(16).fill(0),
          category: '',
        })
      })
      this.updateGraphElements()
    },
    loadFile(opt: number, fileData: any) {
      if (opt === 1) {
        this.loadByCsv(fileData)
      } else if (opt === 2) {
        this.loadByJson(fileData)
      } else return
    },

    resetData() {
      this.nodeOptions = []
      this.eChartCategories = []
      this.eChartLinks = []
      this.recordMap.clear()
      this.transformRoot = ''
      this.transformChartLinks = []
      this.transformCategories = []
      this.updateGraphElements()
      this.updateTransformGraphElements()
    },
    updateGraphOriginData(recordItems: MatrixRecordItemType[]) {
      // const rootName
      recordItems.forEach((recordItem) => {
        const { category, items: linkItems } = recordItem
        this.updateLeafItem({
          nodeType: 1,
          targetNode: category,
          sourceNode: '',
          matrixArr: new Array(16).fill(0),
          category: '',
        })
        linkItems.forEach((linkItem) => {
          this.addNewNodeOptionByStr(linkItem.targetNode, category)
          this.addNewNodeOptionByStr(linkItem.sourceNode, category)
          this.updateLeafItem({
            nodeType: 2,
            category: category,
            sourceNode: linkItem.sourceNode,
            targetNode: linkItem.targetNode,
            matrixArr: linkItem.matrixArr,
          })
        })
      })
      console.log('nodeOPTS', this.nodeOptions)
      this.updateGraphElements()
    },
    generateMatrixRecordByJson(originData: MatrixRecordJsonType) {
      if (originData.type !== 'matrix_record') {
        ElMessage.error('type error')
        return
      }
      const { data } = originData
      this.updateGraphOriginData(data)
    },

    async loadByJson(file: any) {
      const fileContent = await readFileAsync(file)
      try {
        const data = JSON.parse(fileContent) as MatrixRecordJsonType
        console.log('reader', data)
        this.resetData()
        this.generateMatrixRecordByJson(data)
      } catch (error) {
        ElMessage.warning(`sys error ${error}`)
      }
    },
    //
    exportByCsv(fileName: string) {
      const lineArray = ['sourceNode, targetNode, category, matrixArr']
      this.transformChartLinks.forEach((item) => {
        const curLineStr = `${item.sourceNode},${item.targetNode},${
          item.category
        },${item.matrixArr.join(',')}`
        lineArray.push(curLineStr)
      })
      const csvStr = lineArray.join('\n')
      downloadFile(csvStr, `${fileName}.csv`, 'text/plain')
    },
    //
    exportByJSON(fileName: string) {
      const result = {} as MatrixRecordJsonType
      result.type = 'matrix_record'
      result.data = []
      this.transformCategories.forEach((item) => {
        const MatrixRecordItem = this.generateMatrixRecordItem(item.name)
        if (MatrixRecordItem) {
          result.data.push(MatrixRecordItem)
        }
      })
      //
      downloadFile(JSON.stringify(result, null, 2), `${fileName}.json`, 'text/plain')
    },
    //
    generateMatrixRecordItem(categoryName: string) {
      if (!categoryName) return
      return {
        items: this.transformChartLinks.filter((item) => item.category === categoryName),
        category: categoryName,
      }
    },
  },
  getters: {
    nodeItems: (state) => {
      return state.nodeOptions
    },

    eChartLinkItems: (state) => {
      return state.eChartLinks
    },
    transformChartLinkItems: (state) => {
      return state.transformChartLinks
    },
  },
})

export function useMatrixCaliStoreWithout() {
  return useMatrixCaliStore(store)
}
