// syntax = "proto3";
// package ld_data;

// message Image {
//     string name = 1;
//     uint64 timestamp = 2;
//     bool is_bigendian = 3;
//     bytes data = 4;
// }

//标识符: "I"

// 定义消息传输中的 protobuf 格式.
//
//传输的消息可以为字符串也可以为二进制数据.
//如果是字符串的话, 数据放在 str_data 字段中. 一般为 json 格式.
//如果是二进制数据的话, 数据放在 bin_data 字段中. 一般为另外一个序列化的 protobuf 数据.
//
import type { BinaryWriteOptions } from '@protobuf-ts/runtime'
import type { IBinaryWriter } from '@protobuf-ts/runtime'
import { WireType } from '@protobuf-ts/runtime'
import type { BinaryReadOptions } from '@protobuf-ts/runtime'
import type { IBinaryReader } from '@protobuf-ts/runtime'
import { UnknownFieldHandler } from '@protobuf-ts/runtime'
import type { PartialMessage } from '@protobuf-ts/runtime'
import { reflectionMergePartial } from '@protobuf-ts/runtime'
import { MESSAGE_TYPE } from '@protobuf-ts/runtime'
import { MessageType } from '@protobuf-ts/runtime'
/**
 * @generated from protobuf message ld_data.image
 */
export interface image {
  /**
   * @generated from protobuf field: string name = 1;
   */
  name: string
  /**
   * @generated from protobuf field: uint64 timestamp = 2;
   */
  timestamp: bigint
  /**
   * @generated from protobuf field: bool is_bigendian = 3;
   */
  isBigendian: boolean
  /**
   * @generated from protobuf field: bytes data = 4;
   */
  data: Uint8Array
}
// @generated message type with reflection information, may provide speed optimized methods
class image$Type extends MessageType<image> {
  constructor() {
    super('ld_data.image', [
      { no: 1, name: 'name', kind: 'scalar', T: 9 /*ScalarType.STRING*/ },
      { no: 2, name: 'timestamp', kind: 'scalar', T: 4, L: 0 },
      { no: 3, name: 'is_bigendian', kind: 'scalar', T: 8 /*ScalarType.BOOL*/ },
      { no: 4, name: 'data', kind: 'scalar', T: 12 /*ScalarType.BYTES*/ },
    ])
  }
  create(value?: PartialMessage<image>): image {
    const message = { name: '', timestamp: 0n, is_bigendian: false, data: new Uint8Array(0) }
    globalThis.Object.defineProperty(message, MESSAGE_TYPE, { enumerable: false, value: this })
    if (value !== undefined) reflectionMergePartial<image>(this, message, value)
    return message
  }
  internalBinaryRead(
    reader: IBinaryReader,
    length: number,
    options: BinaryReadOptions,
    target?: image
  ): image {
    let message = target ?? this.create(),
      end = reader.pos + length
    while (reader.pos < end) {
      let [fieldNo, wireType] = reader.tag()
      switch (fieldNo) {
        case /* string name */ 1:
          message.name = reader.string()
          break
        case /* string str_data */ 2:
          message.timestamp = reader.uint64().toBigInt()
          break
        case /* bool is_bigendian */ 3:
          message.isBigendian = reader.bool()
          break
        case /* bytes data */ 4:
          message.data = reader.bytes()
          break
        default:
          let u = options.readUnknownField
          if (u === 'throw')
            throw new globalThis.Error(
              `Unknown field ${fieldNo} (wire type ${wireType}) for ${this.typeName}`
            )
          let d = reader.skip(wireType)
          if (u !== false)
            (u === true ? UnknownFieldHandler.onRead : u)(
              this.typeName,
              message,
              fieldNo,
              wireType,
              d
            )
      }
    }
    return message
  }
  internalBinaryWrite(
    message: image,
    writer: IBinaryWriter,
    options: BinaryWriteOptions
  ): IBinaryWriter {
    /* string name = 1; */
    if (message.name !== '') writer.tag(1, WireType.LengthDelimited).string(message.name)
    /* string timestamp = 2; */
    if (message.timestamp !== 0n) writer.tag(2, WireType.Varint).uint64(message.timestamp)
    /* bool is_bigendian = 3; */
    if (message.isBigendian !== false) writer.tag(3, WireType.Varint).bool(message.isBigendian)
    /* bytes data = 4; */
    if (message.data.length) writer.tag(4, WireType.LengthDelimited).bytes(message.data)
    let u = options.writeUnknownFields
    if (u !== false) (u == true ? UnknownFieldHandler.onWrite : u)(this.typeName, message, writer)
    return writer
  }
}
/**
 * @generated MessageType for protobuf message ld_data.image
 */
export const image = new image$Type()
