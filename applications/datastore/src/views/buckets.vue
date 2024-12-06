<script setup lang="ts">
import { ref } from 'vue'
import { Search , Refresh , Plus , Delete , Right } from '@element-plus/icons-vue'
import { useRouter , useRoute } from 'vue-router'
import { findAll } from '../api/jsonApi'
import { openMessageBox } from '../components/common/messageBox'

const route = useRoute()

const id = ref(route.params.id)

const router = useRouter()
 
const input = ref()

const buckets = ref()

const toObjectPage=(objectId:string)=>{
  router.push({
    name:'objects',
    params:{
      id:id.value,
      objectId:objectId
    }
  })
}

const getBuckets=()=>{
  findAll('buckets',{endpoint:id.value,name:input.value}).then((res: any)=>{
    buckets.value = res.data.data.filter(it => it.attributes.name == 'datasets')
  }).catch((err: any)=>{
    console.log(err,'err')
  })
}

getBuckets()

function formatter(thistime:any, fmt:any) {
  if (!thistime) return '--'
  const isUTC = thistime.indexOf('Z') > -1 ? '' : ''
  let $this = new Date(thistime)
  let o = {
    'M+': $this[`get${isUTC}Month`]() + 1,
    'd+': $this[`get${isUTC}Date`](),
    'h+': $this[`get${isUTC}Hours`](),
    'm+': $this[`get${isUTC}Minutes`](),
    's+': $this[`get${isUTC}Seconds`](),
    'q+': Math.floor(($this[`get${isUTC}Month`]() + 3) / 3),
    'S': $this[`get${isUTC}Milliseconds`]()
  }
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, ($this[`get${isUTC}FullYear`]() + '').substr(4 - RegExp.$1.length))
  }
  for (var k in o) {
    if (new RegExp('(' + k + ')').test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ? ((o as any)[k]) : (('00' + (o as any)[k]).substr(('' + (o as any)[k]).length)))
    }
  }
  return fmt
}
</script>

<template>
  <div id="buckets">
    <div class="buckets-header">
      <span class="buckets-header-title">
        {{ id }} {{$t(`overview['桶管理']`)}}
      </span>
    </div>
    <div class="buckets-search">
      <!-- <el-input
        v-model="input"
        class="w-50 m-2 buckets-search-input"
        :placeholder="$t(`overview['搜索存储器名称']`)"
        :prefix-icon="Search"
        @change="getBuckets"
      /> -->
      <div>
        <el-button @click="getBuckets" :icon="Refresh"></el-button>
        <!-- <el-button color="#EB4747" :icon="Delete" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))"></el-button>
        <el-button class="createBucket" :icon="Plus" color="#FF7900" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))"> {{$t(`overview['创建桶']`)}}</el-button> -->
      </div>
    </div>

    <div class="buckets-container">
      <div class="buckets-container-item" v-for="(item,index) in buckets" :key="index">
        <div class="item-top">
          <div class="item-top-title">
            <div class="title">
              {{ item.attributes.name }}
            </div>
            <div class="date">
              {{ formatter(item.attributes['creation-date'],"yyyy-MM-dd hh:mm:ss")  }}
            </div>
          </div>

          <div class="item-top-btn">
            <el-button type="primary" color="rgb(7, 25, 62)" @click="toObjectPage(item.attributes.name)">
              {{$t(`overview['信息预览']`)}}<el-icon><Right /></el-icon>
            </el-button>
          </div>
        </div>
        <el-divider />
        <div class="item-bottom">
          <div class="item-bottom-item">
            <svg t="1698225790589" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="4095" width="32" height="32"><path d="M53.333333 330.666667l337.066667 132.266666c23.466667 8.533333 51.2 8.533333 74.666667 0l337.066666-132.266666c12.8-4.266667 12.8-19.2 0-23.466667L462.933333 177.066667c-23.466667-8.533333-51.2-8.533333-74.666666 0L53.333333 307.2c-14.933333 6.4-14.933333 19.2 0 23.466667z" p-id="4096"></path><path d="M53.333333 522.666667l337.066667 132.266666c23.466667 8.533333 51.2 8.533333 74.666667 0l72.533333-27.733333c8.533333-61.866667 38.4-115.2 83.2-155.733333l-132.266667 51.2c-19.2 6.4-40.533333 10.666667-61.866666 10.666666s-42.666667-4.266667-59.733334-10.666666l-185.6-72.533334-128 49.066667c-14.933333 6.4-14.933333 19.2 0 23.466667zM486.4 714.666667c-17.066667 6.4-38.4 10.666667-59.733333 10.666666s-42.666667-4.266667-59.733334-10.666666l-185.6-72.533334-128 49.066667c-12.8 4.266667-12.8 19.2 0 23.466667l337.066667 132.266666c23.466667 8.533333 51.2 8.533333 74.666667 0l113.066666-42.666666c-21.333333-32-34.133333-68.266667-40.533333-106.666667l-51.2 17.066667zM789.333333 469.333333c-106.666667 0-192 85.333333-192 192s85.333333 192 192 192 192-85.333333 192-192-85.333333-192-192-192z m-21.333333 85.333334h42.666667v21.333333c0 12.8-8.533333 21.333333-21.333334 21.333333s-21.333333-8.533333-21.333333-21.333333v-21.333333z m128 170.666666c0 23.466667-19.2 42.666667-42.666667 42.666667h-128c-23.466667 0-42.666667-19.2-42.666666-42.666667v-128c0-23.466667 19.2-42.666667 42.666666-42.666666h21.333334v64c0 12.8 8.533333 21.333333 21.333333 21.333333h42.666667c12.8 0 21.333333-8.533333 21.333333-21.333333v-64h21.333333c23.466667 0 42.666667 19.2 42.666667 42.666666v128z" p-id="4097"></path><path d="M853.333333 682.666667h-128c-12.8 0-21.333333 8.533333-21.333333 21.333333s8.533333 21.333333 21.333333 21.333333h128c12.8 0 21.333333-8.533333 21.333334-21.333333s-8.533333-21.333333-21.333334-21.333333z" p-id="4098"></path></svg>
            <div class="item-info">
              <div>
                {{$t(`overview['占用']`)}}
              </div>
              <div>
                357.7MiB
              </div>
            </div>
          </div>

          <div class="item-bottom-item">
            <svg t="1698225970779" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="15208" width="32" height="32"><path d="M885.9 308c0-53.5-42.9-101.1-120.8-134.1C696.9 145 606.9 129 511.7 129s-185.2 16-253.5 44.9c-77.9 33-120.8 80.7-120.8 134.1 0 1.1 0 2.3 0.1 3.4 0 25.2-0.6 247-0.6 269.2v137c0 53.5 43.1 101.1 121 134.1 68.3 29 158.4 44.9 253.6 44.9s185-16 253.3-44.9c77.9-33 120.5-80.7 120.5-134.1 0.1-23.8 2.1-406.6 0.6-409.6z m-600.1-69.2c59.8-25.4 140-39.3 225.9-39.3s166.2 14 225.9 39.3c48 20.4 77.8 46.9 77.8 69.3 0 7-2.9 14.3-8.3 21.8-11.5 15.8-34.2 31.9-65.1 45.6-1.5 0.6-2.9 1.3-4.4 1.9-59.8 25.4-140 39.3-225.9 39.3s-166.2-14-225.9-39.3c-1.5-0.6-3-1.3-4.4-1.9-30.8-13.6-53.6-29.8-65.1-45.6-5.4-7.5-8.3-14.8-8.3-21.8-0.1-22.4 29.7-49 77.8-69.3z m-69.5 182.1c12.6 7.6 26.6 14.7 42 21.2 68.3 29 158.3 44.9 253.5 44.9s185.2-16 253.5-44.9c15.4-6.5 29.4-13.6 42-21.2 5.4 7.5 8.3 14.8 8.3 21.8 0 22.4-29.8 48.9-77.8 69.3-59.8 25.4-140 39.3-225.9 39.3S345.7 537.3 286 512c-48-20.4-77.8-46.9-77.8-69.3-0.3-6.9 2.6-14.3 8.1-21.8z m599.1 159.8c0 22.4-29.8 48.9-77.8 69.3-59.8 25.4-140 39.3-225.9 39.3s-166.2-14-225.9-39.3c-48-20.4-77.8-46.9-77.8-69.3 0-6.8 4.6-16.7 9.9-24.1 12.2 7.2 25.7 14 40.4 20.3 68.3 29 158.3 44.9 253.5 44.9s185.2-16 253.5-44.9c15.2-6.5 29.1-13.5 41.6-21 4.8 7.4 8.5 18.2 8.5 24.8z m-77.8 206.2c-59.8 25.4-140 39.3-225.9 39.3s-166.2-14-225.9-39.3c-48-20.4-77.8-46.9-77.8-69.3 0-6.5 4.3-16 9.3-23.3 12.3 7.3 25.9 14.2 40.8 20.5 68.3 29 158.4 44.9 253.6 44.9s185-16 253.3-44.9c15.5-6.6 29.6-13.7 42.3-21.4 4.8 7.4 8.2 17.8 8.2 24.2-0.1 22.4-29.9 48.9-77.9 69.3z" p-id="15209"></path></svg>
            <div class="item-info">
              <div>
                {{$t(`overview['对象数量']`)}}
              </div>
              <div>
                1,418
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
#buckets{
  height: 100%;
  .el-divider--horizontal{
    margin: 7px 0px!important;
  }
  .buckets-header{
    height: 72px;
    padding: 0px 24px;
    display: flex;
    align-items: center;
    &-title{
      color: var(--01-netural-n-700, #2D2F39);
      /* Header/text-3xl/CN-Medium */
      font-family: PingFang SC;
      font-size: 28px;
      font-style: normal;
      font-weight: 550;
      line-height: 40px; /* 142.857% */
    }
  }

  .buckets-search{
    max-width: 1500px;
    padding: 4px 24px 24px;
    display: flex;
    justify-content: space-between;
    &-input{
      width: 400px;
    }

    .createBucket{
      color: #ffffff!important;
    }
  }

  .buckets-container{
    box-sizing: border-box;
    padding: 0 24px 50px;
    height: 76vh;
    overflow: auto;
    &-item{
      max-width: 1500px;
      height: 168px;
      flex-shrink: 0;
      border-radius: 12px;
      border: 1px solid var(--color-01-netural-n-80, #E2E3EA);
      padding: 16px 18px;
      box-sizing: border-box;
      margin-right: 12px;
      margin-bottom: 12px;
      .item-top{
        display: flex;
        justify-content: space-between;
        align-items: center;
        &-title{
          .title{
            color: var(--color-01-netural-n-700, #313235);
            font-family: PingFang SC;
            font-size: 24px;
            font-style: normal;
            font-weight: 600;
            line-height: 28px; /* 116.667% */
          }
          .date{
            color: var(--color-01-netural-n-300, #081C42);
            font-family: PingFang SC;
            font-size: 13px;
            font-style: normal;
            font-weight: 400;
            line-height: 22px; /* 157.143% */
            padding: 12px 0px;
          }
        }
      }
      .item-bottom{
        display: flex;
        &-item{
          margin-top: 10px;
          display: flex;
          align-items: center;
          margin-right: 25px;
          .item-info{
            margin-left: 12px;
            font-size: 14px;
          }
        }
      }
    }
  }
}
</style>../components/common/messageBox