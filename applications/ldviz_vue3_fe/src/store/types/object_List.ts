export interface IsObject {
  id: number | string
  x: number
  y: number
  z: number
  dimX: number
  dimY: number
  dimZ: number
  quaX: number
  quaY: number
  quaZ: number
  quaW: number
  label: number | string
  velocity: number | string
}

export interface ObjectList extends IsObject {
  name: string
  timestamp: bigint
  objects: IsObject[]
}
