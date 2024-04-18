<script setup lang="ts">
import { ref } from 'vue'
import { Search , Refresh , Plus , Delete } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { findAll } from '../api/jsonApi'
import { openMessageBox } from '../components/common/messageBox'

const router = useRouter()

const input = ref()
const storages = ref()

const onmouseoverBtn=(e:any,item:any)=>{
  item.svgFill = '#FFFFFF'
  setTimeout(()=>{
    item.showDropdown = true
  },50)
}

const onmouseoutBtn=(e:any,item:any)=>{
  item.svgFill = '#5A5E72'
  setTimeout(()=>{
    item.showDropdown = false
  },50)
}

const toBucketsPath=(id:string)=>{
  router.push({
    name:'buckets',
    params:{
      id:id
    }
  })
}

const getStorages = ()=>{
  findAll('endpoints',{name:input.value}).then((res:any)=>{
    storages.value = res.data.data
  }).catch((err:any)=>{
    console.log(err,'err')
  })
}

getStorages()

</script>

<template>
  <div id="storage">
    <div class="storage-header">
      <span class="storage-header-title">
        {{$t(`Menu['存储管理']`)}}
      </span>
    </div>
    <div class="storage-search">
      <el-input
        v-model="input"
        class="w-50 m-2 storage-search-input"
        :placeholder="$t(`overview['搜索存储器名称']`)"
        :prefix-icon="Search"
        @change="getStorages"
      />

      <div>
        <el-button @click="getStorages" :icon="Refresh"></el-button>
        <!-- <el-button color="#EB4747" :icon="Delete" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))"></el-button>
        <el-button class="createBucket" :icon="Plus" color="#FF7900" @click="openMessageBox($t(`common['系统提示']`),$t(`overview['暂不支持该功能']`))">{{$t(`overview['新建存储']`)}}</el-button> -->
      </div>
    </div>
    <div class="storage-container">
      <div class="storage-storages-item" v-for="(item,index) in storages" :key="index">
        <div class="storage-storages-item-header">
          <div class="text">
            <div class="title">
              {{ item.attributes.name }}
            </div>
            <div class="type">
              {{ item.attributes.cat }}
            </div>
          </div>

          <!-- <div class="btn" @mouseenter="onmouseoverBtn($event,item)" @mouseleave="onmouseoutBtn($event,item)">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M4.16667 11.6663C5.08714 11.6663 5.83333 10.9201 5.83333 9.99967C5.83333 9.0792 5.08714 8.33301 4.16667 8.33301C3.24619 8.33301 2.5 9.0792 2.5 9.99967C2.5 10.9201 3.24619 11.6663 4.16667 11.6663ZM11.6667 9.99967C11.6667 10.9201 10.9205 11.6663 10 11.6663C9.07953 11.6663 8.33333 10.9201 8.33333 9.99967C8.33333 9.0792 9.07953 8.33301 10 8.33301C10.9205 8.33301 11.6667 9.0792 11.6667 9.99967ZM17.5 9.99967C17.5 10.9201 16.7538 11.6663 15.8333 11.6663C14.9129 11.6663 14.1667 10.9201 14.1667 9.99967C14.1667 9.0792 14.9129 8.33301 15.8333 8.33301C16.7538 8.33301 17.5 9.0792 17.5 9.99967Z" :fill="item.svgFill?item.svgFill:'#5A5E72'"/>
            </svg>

            <div class="dropdown" v-if="item.showDropdown">
              <div class="dropdown-item">
                {{$t(`overview['存储分析']`)}}
              </div>
              <div class="dropdown-item" style="color: #EB4747;">
                {{$t(`common['删除']`)}}
              </div>
            </div>
          </div> -->
        </div>

        <div class="storage-storages-item-info">
          <div class="info-item-row">
            <div class="info-item">
              <div class="info-item-label">
                {{$t(`overview['连接器地址']`)}}
              </div>
              <div class="info-item-text" :title="item.attributes.params.endPoint">
                {{ item.attributes.params.endPoint }}
              </div>
            </div>
            <div class="info-item">
              <div class="info-item-label">
                {{$t(`overview['连接器key']`)}}
                
              </div>
              <div class="info-item-text">
                {{ item.attributes.params.accessKey }}
              </div>
            </div>
          </div>
          <div class="info-item-row">
            <div class="info-item">
              <div class="info-item-label">
                {{$t(`overview['连接器secret']`)}}
              </div>
              <div class="info-item-text" style="width: 300px;">
                {{ item.attributes.params.secretKey }}
              </div>
            </div>
          </div>
        </div>

        <div class="storage-storages-item-btns">
          <div class="to-Storage-btn" @click="toBucketsPath(item.attributes.name)">
            {{$t(`overview['进入存储']`)}}
            
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
#storage{
  .storage-header{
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

  .storage-search{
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

  .storage-container{
    padding: 0 24px;
    display: flex;
    flex-wrap: wrap;
    .storage-storages-item{
      width: 456px;
      height: 168px;
      flex-shrink: 0;
      border-radius: 12px;
      border: 1px solid var(--color-01-netural-n-80, #E2E3EA);
      padding: 16px 18px;
      box-sizing: border-box;
      margin-right: 12px;
      margin-bottom: 12px;

      .info-item-text {
        flex-wrap: nowrap;
        width: 100px;
        white-space: nowrap;
        text-overflow:ellipsis;
        overflow:hidden;
      }

      .info-item-label {
        min-width: 90px;
        flex-wrap: nowrap;
      }

      &-header{
        margin-bottom: 10px;
        display: flex;
        justify-content: space-between;

        .text{
          display: flex;
          align-items: center;
          .title{
            color: var(--color-01-netural-n-700, #313235);
            font-family: PingFang SC;
            font-size: 24px;
            font-style: normal;
            font-weight: 500;
            line-height: 28px; /* 116.667% */
          }
          .type{
            margin-top: 4px;
            margin-left: 12px;
            display: flex;
            padding: 0px 8px;
            justify-content: center;
            align-items: center;
            gap: 10px;
            border-radius: 4px;
            background: var(--color-01-netural-n-500, #62636A);
            color: var(--color-01-netural-n-00, #FFF);
            font-family: PingFang SC;
            font-size: 12px;
            font-style: normal;
            font-weight: 400;
            line-height: 20px; /* 166.667% */
          }
        }

        .btn{
          width: 20px;
          height: 20px;
          display: inline-flex;
          padding: 4px;
          justify-content: center;
          align-items: center;
          gap: 4px;
          border-radius: 8px;
          background: var(--01-netural-n-020, #F9F9FB);
          cursor: pointer;
          position: relative;
          .dropdown{
            z-index: 1;
            position: absolute;
            right: 0px;
            top: 28px;
            width: 120px;
            border-radius: 8px;
            border: 0.5px solid var(--01-netural-n-040, #F3F4F7);
            background: var(--01-netural-n-000, #FFF);
            padding: 8px;
            box-sizing: border-box;

            /* Light/Depth-Z300 */
            box-shadow: 0px 8px 16px 0px rgba(0, 0, 0, 0.08), 0px 0px 1px 0px rgba(0, 0, 0, 0.04);  
            &-item{
              border-radius: 4px;
              background: var(--01-netural-n-000, #FFF);

              color: var(--01-netural-n-700, #2D2F39);
              /* General/text-md/CN-Regular */
              font-family: PingFang SC;
              font-size: 14px;
              font-style: normal;
              font-weight: 400;
              line-height: 22px; /* 157.143% */
              padding: 8px;
            }
            &-item:hover{
              background: rgba(243, 244, 247, 1);
            }
          }
        }
        .btn:hover{
          border-radius: 8px;
          background: var(--01-netural-n-500, #5A5E72);
        }
      }

      &-info{
        .info-item-row{
          display: flex;
          justify-content: space-between;
          .info-item{
            min-width: 208px;
            height: 28px;
            display: flex;
            align-items: center;
            &-label{
              color: var(--color-01-netural-n-300, #9194A1);
              font-family: PingFang SC;
              font-size: 14px;
              font-style: normal;
              font-weight: 400;
              line-height: 22px; /* 157.143% */
            }
            &-text{
              color: var(--color-01-netural-n-500, #62636A);
              /* General/text-md/CN-Medium */
              font-family: PingFang SC;
              font-size: 14px;
              font-style: normal;
              font-weight: 500;
              line-height: 22px; /* 157.143% */
              margin-left: 8px;
            }
          }
        }
      }
      &-btns{
        .to-Storage-btn{
          display: flex;
          box-sizing: border-box;
          width: 100%;
          padding: 5px 12px;
          justify-content: center;
          align-items: center;
          gap: 10px;

          border-radius: 4px;
          background: var(--01-netural-n-040, #F3F4F7);

          color: var(--01-netural-n-700, #2D2F39);
          text-align: center;

          /* General/text-md/CN-Regular */
          font-family: PingFang SC;
          font-size: 14px;
          font-style: normal;
          font-weight: 400;
          line-height: 22px; /* 157.143% */
          margin-top: 12px;

          cursor: pointer;
        }
        .to-Storage-btn:hover{
          background: var(--01-netural-n-040, #d6d7da);
        }
      }
    }
  }
}
</style>../components/common/messageBox