import * as THREE from 'three'
import emitter from 'tiny-emitter/instance'

interface EventMap {
  created: (vertices: any) => void
}

export default class PolygonHelper extends THREE.Group {
  public emiter // 用来发送事件
  public enabled // 记录绘制多边形功能是否可用
  private _wrap // 所在的父元素,用于事件绑定
  private _camera
  private _domElement
  private _rayCaster //
  private _planeMesh // 需要存储的平面
  private _lineMaterial // 线条的材质
  private _enabled // 是否启用
  private _vertices: any[] // 保存多边形的顶点
  private _domRect // 保存render的尺寸
  private _hoverLine // 保存鼠标移动过程中的线条
  private _polygon // 保存临时多边形的组
  private _startMesh // 用来保存多边形的起点
  private _dotRadius // 顶点的半径大小

  private boundMouseDown
  private boundMouseMove
  private boundMouseUp

  private _isDrawStart // 记录是否记录了起点

  constructor(wrap: any, camera: any, domElement: any, params?: any) {
    super()
    this.enabled = false
    this._wrap = wrap
    this._camera = camera
    this._domElement = domElement
    this._rayCaster = new THREE.Raycaster()
    this._planeMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(500, 500),
      new THREE.MeshBasicMaterial({
        color: '#e0e0e0',
        opacity: 0,
        transparent: true,
      })
    )
    this.add(this._planeMesh)
    this._lineMaterial = new THREE.LineBasicMaterial({ color: '#00ff00' })
    this._vertices = []

    this._enabled = true
    this._isDrawStart = false
    this._domRect = domElement.getBoundingClientRect()
    this._hoverLine = null
    // this._polygon = new THREE.Group()
    this._polygon = null
    this._startMesh = null
    this.emiter = emitter
    this._dotRadius = params?.dotRadius || 0.2

    // 下面这个绑定参考: https://stackoverflow.com/questions/30446622/es6-class-access-to-this-with-addeventlistener-applied-on-method
    this.boundMouseDown = (event: PointerEvent) => this.mouseDown(event)
    this.boundMouseMove = (event: Event) => this.mouseMove(event)
    this.boundMouseUp = (event: PointerEvent) => this.mouseUp(event)

    // this._wrap.addEventListener('mousedown', this.boundMouseDown)
    // this._wrap.addEventListener('mousemove', this.boundMouseMove)
    // this._wrap.addEventListener('mouseup', this.boundMouseUp)
  }

  addListener<E extends keyof EventMap>(event: E, cb: EventMap[E]) {
    this.emiter.on(event, cb)
  }

  setEnable(newVal: boolean) {
    if (newVal) {
      this._wrap.addEventListener('mousedown', this.boundMouseDown)
      this._wrap.addEventListener('mousemove', this.boundMouseMove)
      this._wrap.addEventListener('mouseup', this.boundMouseUp)
    } else {
      this._wrap.removeEventListener('mousedown', this.boundMouseDown)
      this._wrap.removeEventListener('mousemove', this.boundMouseMove)
      this._wrap.removeEventListener('mouseup', this.boundMouseUp)
    }
    this.enabled = newVal
  }

  setDotRadius(newVal: any) {
    this._dotRadius = newVal
  }

  mouseDown(event: any) {
    const { left, top, width, height } = this._domRect
    const x: number = ((event.clientX - left) / width) * 2 - 1
    const y: number = (-(event.clientY - top) / height) * 2 + 1
    this._rayCaster.setFromCamera({ x, y }, this._camera)
    // upDatePolygon(rayCaster.value)

    // if (!polygonCreated.value && this._vertices.length >= 2) {
    if (this._vertices.length >= 2) {
      //   const startPoint = vertices.value[0]=
      const intersect = this._rayCaster.intersectObjects([this._startMesh], true)
      if (intersect.length > 0) {
        // polygonCreated.value = true
        this.createPolygon()
        return
      }
    }
    const intersects = this._rayCaster.intersectObjects([this._planeMesh], true)
    if (intersects.length > 0) {
      const point = intersects[0].point

      if (!this._isDrawStart) {
        this.createStartPoint(point)
        this._isDrawStart = true
      } else {
        this.createVertexAndLine(point)
      }
    }
  }
  mouseMove(event) {
    if (!this._isDrawStart) {
      return
    }

    const { left, top, width, height } = this._domRect
    const x: number = ((event.clientX - left) / width) * 2 - 1
    const y: number = (-(event.clientY - top) / height) * 2 + 1
    this._rayCaster.setFromCamera({ x, y }, this._camera)
    this.updateHoverLine()
  }
  mouseUp(e) {
    // console.log('up', e)
  }

  // 添加起始顶点
  createStartPoint(point: THREE.Vector3) {
    this._polygon = new THREE.Group()
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array([point.x, point.y, point.z])
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const startPoint = new THREE.Points(geometry, this._lineMaterial)
    const dotGeometry: THREE.SphereGeometry = new THREE.SphereGeometry(this._dotRadius, 32, 16)
    const greenDotMaterial: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: '#00ff00',
    })
    const dot = new THREE.Mesh(dotGeometry, greenDotMaterial)
    dot.position.set(point.x, point.y, 0)
    this._polygon.add(dot)
    this._vertices.push(point)
    this._startMesh = dot
    this.add(this._polygon)
  }

  createVertexAndLine(point: any) {
    const len = this._vertices.length
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array([
      this._vertices[len - 1].x,
      this._vertices[len - 1].y,
      this._vertices[len - 1].z,
      point.x,
      point.y,
      point.z,
    ])
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const line = new THREE.Line(geometry, this._lineMaterial)
    const dotGeometry: THREE.SphereGeometry = new THREE.SphereGeometry(this._dotRadius, 32, 16)
    const greenDotMaterial: THREE.MeshBasicMaterial = new THREE.MeshBasicMaterial({
      color: '#00ff00',
    })
    const dot = new THREE.Mesh(dotGeometry, greenDotMaterial)
    dot.position.set(point.x, point.y, 0)
    this._polygon.add(dot)
    this._polygon.add(line)
    this._vertices.push(point)
  }
  // 移动过程中更新线条
  updateHoverLine() {
    const intersects = this._rayCaster.intersectObjects([this._planeMesh], true)
    if (intersects.length > 0) {
      const point = intersects[0].point

      if (this._hoverLine) {
        this._polygon.remove(this._hoverLine)
      }

      const len = this._vertices.length
      if (len === 0) return
      const { x, y, z } = this._vertices[len - 1]
      const geometry = new THREE.BufferGeometry()
      const positions = new Float32Array([x, y, z, point.x, point.y, point.z])
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

      this._hoverLine = new THREE.Line(geometry, this._lineMaterial)
      this._polygon.add(this._hoverLine)
    }
  }

  // 创建多边形
  createPolygon() {
    const res = this._vertices.map((item) => {
      return {
        x: item.x,
        y: item.y,
      }
    })
    // const res = this.convexHull(hullPoints)
    const shape = new THREE.Shape()
    const v2Points = res.map((item) => new THREE.Vector2(item.x, item.y))
    shape.setFromPoints(v2Points)
    // 创建凹多边形的几何体
    const extrudeSettings = {
      depth: 0.001, // 指定凹多边形的深度
      curveSegments: 20,
      bevelEnabled: false, // 关闭斜角
    }
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings)

    // 创建材质和网格对象
    const material = new THREE.MeshBasicMaterial({
      color: '#66ff33',
      side: THREE.DoubleSide,
      opacity: 0.6,
      transparent: true,
    })
    const mesh = new THREE.Mesh(geometry, material)
    // console.log(mesh.id)
    this._polygon.add(mesh)
    // this.add(mesh)

    this.emiter.emit('created', { id: this._polygon.id, vertices: this._vertices })

    this.remove(this._polygon)
    this._isDrawStart = false
    this._hoverLine = null
    this._startMesh = null
    this._vertices = []
    this._polygon = null
  }

  convexHull(points) {
    const n = points.length
    if (n < 3) {
      return [] // 如果点的数量小于 3，无法构成凸包
    }
    const hull: Point[] = []
    let l = 0
    for (let i = 1; i < n; i++) {
      if (points[i].x < points[l].x) {
        l = i // 找到最左下的点作为起点
      }
    }
    let p = l
    let q: number
    do {
      hull.push(points[p])
      q = (p + 1) % n
      for (let i = 0; i < n; i++) {
        if (this.orientation(points[p], points[i], points[q]) === 2) {
          q = i // 找到下一个顺时针方向的点
        }
      }
      p = q
    } while (p !== l)
    return hull
  }

  orientation(p, q, r) {
    const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y)
    if (val === 0) {
      return 0 // 点 p、q、r 共线
    } else if (val > 0) {
      return 1 // 逆时针方向
    } else {
      return 2 // 顺时针方向
    }
  }

  transformVertices(vertices) {
    const items: Array<Array<number>> = []
    const verticeLen = vertices.length
    for (let i = 0; i < verticeLen; i++) {
      const item: Array<number> = []
      item.push(vertices[i].x)
      item.push(vertices[i].y)
      items.push(item)
    }
    return items
  }
}
