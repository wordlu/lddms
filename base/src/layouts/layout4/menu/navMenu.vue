<template>
  <div id="dms-navMenu" v-show="subMenu.length > 0">
    <el-menu :default-active="$route.path" :router="true" class="el-menu-vertical-demo" @open="handleOpen" @close="handleClose" :collapse="isCollapse" :default-openeds="opends">
      <template v-for="(subMenuItem,sub_index) in subMenu" >
        <el-submenu :key="sub_index"  :index="subMenuItem.index" v-if="subMenuItem.type === 'elSubmenu'">
          <template slot="title">
            <i class="el-icon-document"></i>
            <span slot="title" class="submenuTitle" :title="subMenuItem.title">{{ subMenuItem.title }}</span>
          </template>
          <el-menu-item 
            v-for="(subMenuItemData, subMenuIndex) in subMenuItem.menuItem" 
            :key="subMenuIndex"  :index="subMenuItemData.index"
            @click="setPath(subMenuItemData)">
            {{ subMenuItemData.title }}
          </el-menu-item>
          <div style="display: flex; justify-content: center;" v-if="subMenuItem.title === '实时连接车辆'">
            <div class="vehicle">
              <div style="margin-right: 6px;">望京车辆1</div>
              <el-switch
                disabled
                v-model="switchValue"
                class="ml-2"
                style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
              />
            </div>
          </div>
        </el-submenu>
        <el-menu-item 
          v-if="subMenuItem.type === 'elMenuItem'"
          :key="sub_index" :index="subMenuItem.index"
          @click="setPath(subMenuItem)">
          <template slot="title">
            <i class="el-icon-document" style="color: #909399;"></i>
            <span slot="title" class="submenuTitle" :title="subMenuItem.title">{{ subMenuItem.title }}</span>
          </template>
        </el-menu-item>
      </template>
    </el-menu>
    <i class="el-icon-menu navMenu-icon" @click="setIsCollapse"></i>
    <el-dialog
      :title="detailTitle"
      :visible.sync="dialogVisible"
      width="30%"
      :before-close="handleDetailClose">
      <span>{{odZjjyPoleContent}}</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleDetailClose">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { generateTitle } from '@/utils/i18n'
import { getOdStreamingInfo } from '@/api/user'
import Cookies from 'js-cookie'
// import { findItem } from '@/jsonapi/api'
import axios from 'axios';

export default {
  props:{
    activeRouter:{
      type:String
    }
  },
  data() {
    return {
      isCollapse: false,
      dialogVisible: false,
      detailTitle: '标定文件',
      odZjjyPoleData: {},
      // defaultActive:'',
      subMenu: [],
      odZjjyPoleContent: [],
      opends: ['1'],
      switchValue: false,
      intervalId: null,
    };
  },
  computed: {
    ...mapGetters([
      'menuList'
    ])
  },
  watch:{
    activeRouter(n,o){
      console.log(n,o)
      this.getAllMenu()
      if (this.$route.query.type == "roadsideview") {
        // getOdStreamingInfo().then(res => {
        //   this.odZjjyPoleData = res
        // })
        this.intervalId = setInterval(() => {
          this.fetchStatus();
        }, 3000);
      }
    },
    '$i18n.locale'(newValue) {
      this.getAllMenu()
    }
  },
  created(){
    this.getAllMenu()
    if (this.$route.query.type == "roadsideview" && !this.intervalId) {
      this.intervalId = setInterval(() => {
        this.fetchStatus();
      }, 3000);
    }
  },
  beforeDestroy() {
    // 在组件销毁前清除定时器，防止内存泄漏
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  },
  methods: {
    async fetchStatus() {
      try {
        if (this.$route.query.type !== "roadsideview") {
          clearInterval(this.intervalId);
          return;
        }
        await axios.get(`http://loggertrash/api/logger/viewport_status/changcheng`).then(res=>{
          this.switchValue = res.data ? res.data.isluanching : false
          console.log(this.switchValue,'switchValue')
          if (!this.switchValue) {
            if(this.$route.query.clear !== 'true') {
              this.$router.replace({ 
                path: '/landing/projects', 
                query: { type: 'roadsideview', clear: 'true', } 
              });
            }
          } else {
            if(this.$route.query.clear == 'true') {
              this.$router.replace({ 
                path: '/landing/projects', 
                query: { type: 'roadsideview' } 
              });
            }
          }
        }).catch((err)=>{
          reject(err)
        })
      } catch (error) {
        console.error('接口调用失败:', error);
      }
    },
    handleDetailClose() {
      this.dialogVisible = false
    },
    showdetail(name) {
      this.detailTitle = `杆${name}标定文件`
      this.odZjjyPoleContent = name === 1 ?  this.odZjjyPoleData['od-zjjy-pole-1'] : (name === 2 ? this.odZjjyPoleData['od-zjjy-pole-2'] : this.odZjjyPoleData['od-zjjy-pole-3'])
      this.dialogVisible = true
    },
    setIsCollapse() {
      this.isCollapse = !this.isCollapse
    },
    setPath(item){
      console.log(this.defaultActive,'this.defaultActive')
    },
    getAllMenu() {
      // const frontendArray = Cookies.get('frontendArray').split(',')
      // // this.subMenu = this.menuList.map(it => it.children).flat()
      // this.subMenu = this.menuList.filter(it => frontendArray.includes(it.meta.policy)).map(it => it.children).flat()
      // @wodelu: TODO-菜单权限
      if (window.location.href.indexOf('type=roadsideview') > -1) {
        this.subMenu = [{
          index: '1',
          title: '实时连接车辆',
          type: 'elSubmenu',
          // menuItem: [
          //   {
          //     index: '/landing/projects?type=roadsideview',
          //     title: ' 望京车辆1',
          //   },
          // ]
        }]
      }else if (window.location.pathname.indexOf('dmsshell') > -1) {
        this.subMenu = [{
          index: '1',
          title: this.$t(`Menu['权限管理']`),
          type: 'elSubmenu',
          menuItem: [
            {
              index: '/dmsshell/userlist',
              title: this.$t(`Menu['用户']`),
            },
            // {
            //   index: '/dmsshell/rolelist',
            //   title: this.$t(`Menu['角色']`),
            // },
            // {
            //   index: '/dmsshell/policies',
            //   title: this.$t(`Menu['策略']`),
            // }
          ]
        }]
      } else if (window.location.pathname.indexOf('dataasset') > -1) {
        this.subMenu = [
          {
          index: '/dataasset/overview',
          title: this.$t(`Menu['数据总览']`),
          type: 'elMenuItem',
          },
          {
          index: '/dataasset/search',
          title: this.$t(`Menu['数据搜索']`),
          type: 'elMenuItem',
        }]
      } else if (window.location.pathname.indexOf('governance') > -1) {
        this.subMenu = [{
          index: '/governance/overview',
          title: this.$t(`common['简介']`),
          type: 'elMenuItem',
        },{
          index: '/governance/tasks',
          title: this.$t(`Menu['治理任务']`),
          type: 'elMenuItem',
        },{
          index: '/governance/proposals',
          title: this.$t(`Menu['治理方案']`),
          type: 'elMenuItem',
        },
        // {
        //   index: '/governance/triggers',
        //   title: this.$t(`Menu['触发器']`),
        //   type: 'elMenuItem',
        // }
        ]
      } else if (window.location.pathname.indexOf('algorithem') > -1) {
        this.subMenu = [
          {
            index: '/algorithem/algorithempanel',
            title: this.$t(`Menu['资源面板']`),
            type: 'elMenuItem',
          },
          {
            index: '/algorithem/lists',
            title: this.$t(`Menu['算法列表']`),
            type: 'elMenuItem',
          },
          {
            index: '/algorithem/layers',
            title: this.$t(`Menu['依赖层']`),
            type: 'elMenuItem',
          },
          {
            index: '/algorithem/envs',
            title: this.$t(`Menu['环境']`),
            type: 'elMenuItem',
          }
        ]
      } else {
        this.subMenu = []
      }
    },
    handleOpen(key, keyPath) {
      console.log(key, keyPath);
    },
    handleClose(key, keyPath) {
      console.log(key, keyPath);
    },
    generateTitle
  }
}
</script>

<style lang="scss">
#dms-navMenu{
  // width: 200px;
  min-height: 400px;
  .vehicle {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #303133;
    font-size: 14px;
    height: 40px;
    line-height: 40px;
    cursor: pointer;
  }
  .rod {
    margin-left: 60px;
    color: #303133;
    font-size: 14px;
    height: 40px;
    line-height: 40px;
    cursor: pointer;
  }
  .rod:hover {
    color: #FF7900;
  }
  .el-menu-vertical-demo {
    height: 100%;

    .el-submenu__title {
      display: flex;
      align-items: center;
    }

    .el-menu-item.is-active {
      color: #FF7900;
    }

    .submenuTitle {
      text-overflow: ellipsis;
      overflow: hidden;
      word-break: break-all;
      white-space: nowrap;
    }
  }
  .navMenu-icon {
    bottom: 20px;
    position: absolute;
    font-size: 24px;
    left: 20px;
    cursor: pointer;
  }

  .el-menu-vertical-demo:not(.el-menu--collapse) {
    width: 200px;
    min-height: 400px;
  }
}
</style>
