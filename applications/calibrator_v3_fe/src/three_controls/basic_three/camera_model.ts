// import { scene } from '@/basic_data/scene_data';
// import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import * as THREE from 'three'
import SpriteText from 'three-spritetext'
import { TfParamType } from '@/components/camera_cali/@types'

/**
 * @func loadManModel
 * @desc 加载人物模型的方法
 * @param {GLTFLoader} 加载器
 * @return {Promise} 返回加载结果
 */
const loadCameraModel: (loader: GLTFLoader) => Promise<any> | undefined = (loader: GLTFLoader) => {
  if (!loader) return
  return new Promise((resolve) => {
    loader.load(
      '/camera.gltf',
      (gltf) => {
        gltf.scene.rotation.z = -1 * Math.PI
        //   gltf.scene.rotation.set(0.5 * Math.PI, 0.5 * Math.PI, 0)
        gltf.scene.scale.set(0.001, 0.001, 0.001)

        gltf.scene.castShadow = true
        gltf.scene.traverse(function (child) {
          // @ts-ignore
          // child.material.needsUpdate = true
          // @ts-ignore
          if (child.isMesh) {
            // @ts-ignore
            child.material.color = new THREE.Color('#D3D3D3')
            child.frustumCulled = false
            //模型阴影
            child.castShadow = true
            //模型自发光
            // @ts-ignore
            child.material.emissive = child.material.color
            // @ts-ignore
            child.material.emissiveMap = child.material.map
          }
        })
        resolve({
          status: 200,
          mesh: gltf.scene,
          child: gltf.scene.children[0],
        })
      },
      (xhr) => {
        console.log('xhr', xhr.loaded)
      },
      () => {
        resolve({
          status: 401,
        })
      }
    )
  })
}

export class LittleCameraModel extends THREE.Object3D {
  private group: THREE.Group
  idName: string
  private mesh: THREE.Mesh
  //
  private _res: any
  constructor(idName: string) {
    super()

    this.idName = idName

    this._res = false
    this.group = new THREE.Group()
    // this.updateText()

    this.add(this.group)
    this.addModel()
  }

  async addModel() {
    this._res = await loadModels()
    if (this._res === false) {
      const boxGeometry = new THREE.BoxGeometry(1, 1, 1)
      const boxMaterial = new THREE.MeshBasicMaterial({
        color: '#0f0',
        side: THREE.DoubleSide,
        opacity: 0.5,
        transparent: true,
      })
      this.mesh = new THREE.Mesh(boxGeometry, boxMaterial)
      this.group.add(this.mesh)
    } else {
      this.mesh = this._res.clone()
      // this.mesh.name =  this.idName
      // this.mesh.geometry.name = this.idName
      // console.log('mesh 00??', this.idName, this.mesh.children[0])
      // const res = this.mesh.children[0].clone()
      // res.name = this.idName
      // this.mesh.scale.set(0.001, 0.001, 0.001)
      this.group.add(this.mesh)
    }
    const textLabelSprite = new SpriteText(this.idName, 0.03, '#ff0')
    textLabelSprite.position.set(
      this.mesh.position.x,
      this.mesh.position.y,
      this.mesh.position.z + 0.03
    )
    this.group.add(textLabelSprite)
  }
  applyMatrix4(mat: THREE.Matrix4) {
    this.group.applyMatrix4(mat)
  }
  /**
   * 根据指定的 tf 参数设置棋盘格的位置. 角度为角度制.
   * @param {TfParamType} tf tf 参数.
   * @param {number} tf.x x.
   * @param {number} tf.y y.
   * @param {number} tf.z z.
   * @param {number} tf.roll rool.
   * @param {number} tf.pitch pitch.
   * @param {number} tf.yaw yaw.
   */
  applyTf(tf: TfParamType) {
    this.group.setRotationFromEuler(
      new THREE.Euler(
        THREE.MathUtils.degToRad(tf.roll),
        THREE.MathUtils.degToRad(tf.pitch),
        THREE.MathUtils.degToRad(tf.yaw)
      )
    )
    this.group.position.copy(new THREE.Vector3(tf.x, tf.y, tf.z))
  }
  setCircleColor(val: any) {
    // console.log('this.meshj', this.mesh)
    // this.mesh.material.color.set(val)
    if (typeof this._res === 'boolean') {
      //@ts-expect-error
      this.mesh.material.color.set(val)
    } else {
      this.mesh.traverse(function (child) {
        // @ts-ignore
        // child.material.needsUpdate = true
        // @ts-ignore
        if (child.isMesh) {
          // @ts-ignore
          child.material.color = new THREE.Color(val)
          child.frustumCulled = false
          //模型阴影
          child.castShadow = true
          //模型自发光
          // @ts-ignore
          child.material.emissive = child.material.color
          // @ts-ignore
          child.material.emissiveMap = child.material.map
        }
      })
    }
  }
}

export const loadModels = async () => {
  const gltfLoader = new GLTFLoader()
  const cameraMeshRes = await loadCameraModel(gltfLoader)
  if (cameraMeshRes?.status === 200) {
    const res = cameraMeshRes.mesh.clone()
    return res
  } else {
    return false
  }
}

export const loadModelMesh = async () => {
  const gltfLoader = new GLTFLoader()
  const cameraMeshRes = await loadCameraModel(gltfLoader)
  if (cameraMeshRes?.status === 200) {
    const res = cameraMeshRes.child.clone()
    res.scale.set(0.001, 0.001, 0.001)
    return res
  } else {
    return false
  }
}

export const loadPlane = (x: number, y: number, z: number) => {
  const boxGeometry = new THREE.BoxGeometry(x, y, z)
  const boxMaterial = new THREE.MeshBasicMaterial({
    color: '#0f0',
    side: THREE.DoubleSide,
    opacity: 0.5,
    transparent: true,
  })
  const mesh = new THREE.Mesh(boxGeometry, boxMaterial)
  return mesh
}
