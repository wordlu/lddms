import { Matrix4 } from 'three'
export interface NodeOptionItemType {
  label: string
  value: string
  category: string
}
export interface CateGoryItemType {
  name: string
}

export interface LinkItemType {
  targetNode: string // 节点名称
  sourceNode: string // 指向的节点
  category: string // 类别用来创建不同的根节点类别，
  matrixArr: number[]
  // nodeType: number;
}

export interface ContentType {
  targetNode: string
  category: string
  matrix4Val: Matrix4
  // nodeType: number;
}

export interface RecordMapItemType {
  prev: ContentType[]
  next: ContentType[]
  // nodeType: number;
  category: string
}

export interface ControllerType {
  nodeOptions: NodeOptionItemType[]
  // 绘图 HTMLElement
  echartPlot: HTMLDivElement | null
  // echart 示例
  myChart: any
  // echart标头
  eChartTitle: string
  // 类别
  eChartCategories: CateGoryItemType[]
  // 指向
  eChartLinks: LinkItemType[]

  recordMap: Map<string, RecordMapItemType>
  //
  transformEchartPlot: HTMLDivElement | null
  transformEchart: any
  transformEchartTitle: string
  transformRoot: ''
  transformChartLinks: LinkItemType[]
  transformCategories: CateGoryItemType[]
}

export interface MatrixGraphNodeType {
  nodeType: number // 1 根节点， 2 子节点
  targetNode: string // 节点名称
  sourceNode: string // 指向的节点
  matrixArr: number[] //
  category: string // 类别用来创建不同的根节点类别，
}

export interface MatrixRecordJsonType {
  type: string
  data: MatrixRecordItemType[]
}

export interface MatrixRecordItemType {
  items: LinkItemType[]
  category: string
}
