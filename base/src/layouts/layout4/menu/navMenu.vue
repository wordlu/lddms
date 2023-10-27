<template>
  <div id="dms-navMenu">
    <!-- <el-menu :default-active="defaultActive" :router="true" class="el-menu-vertical-demo" @open="handleOpen" @close="handleClose" :collapse="isCollapse">
      <el-menu-item v-for="(sub_item,sub_index) in subMenu" :key="sub_index" :index="sub_item.path" @click="setPath(sub_item)">{{generateTitle(sub_item.meta.title,sub_item.meta)}}</el-menu-item>
    </el-menu> -->
    <el-menu :default-active="defaultActive" :router="true" class="el-menu-vertical-demo" @open="handleOpen" @close="handleClose" :collapse="isCollapse">
      <el-submenu v-for="(subMenuItem,sub_index) in subMenu" :key="sub_index"  :index="subMenuItem.index">
        <template slot="title">
          <i class="el-icon-location"></i>
          <span slot="title">{{ subMenuItem.title }}</span>
        </template>
        <el-menu-item 
          v-for="(subMenuItemData, subMenuIndex) in subMenuItem.menuItem" 
          :key="subMenuIndex"  :index="subMenuItemData.index"  
          @click="setPath(subMenuItemData)">{{ subMenuItemData.title }}</el-menu-item>
      </el-submenu>
    </el-menu>
    <!-- <i class="el-icon-menu navMenu-icon" @click="setIsCollapse"></i> -->
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { generateTitle } from '@/utils/i18n'
import Cookies from 'js-cookie'
export default {
  props:{
    activeRouter:{
      type:String
    }
  },
  data() {
    return {
      isCollapse: false,
      defaultActive:'',
      subMenu: [
        {
          index: '1',
          title: '访问管理',
          menuItem: [
            {
              index: '/dmsshell/userlist',
              title: '用户',
            },
            {
              index: '/dmsshell/rolelist',
              title: '角色',
            },
            {
              index: '/dmsshell/policies',
              title: '策略',
            }
          ]
        },
        // {
        //   index: '2',
        //   title: '访问监控',
        //   menuItem: [
        //     {
        //       index: 'projectlist3',
        //       title: '访问分析',
        //     },
        //     {
        //       index: 'projectlist4',
        //       title: '活动报告',
        //     },
        //     {
        //       index: 'projectlist4',
        //       title: '风险警报',
        //     }
        //   ]
        // }
      ],
    };
  },
  computed: {
    ...mapGetters([
      'menuList'
    ])
  },
  created(){
    // this.defaultActive = this.$route.path
    // this.getAllMenu()
    this.defaultActive = this.subMenu[0].menuItem[0].index
    // window.history.pushState(null,'',`/project/projectlist`)
  },
  methods: {
    setIsCollapse() {
      this.isCollapse = !this.isCollapse
    },
    setPath(item){
      console.log(this.defaultActive,'this.defaultActive')
    },
    getAllMenu() {
      const frontendArray = Cookies.get('frontendArray').split(',')
      // this.subMenu = this.menuList.map(it => it.children).flat()
      this.subMenu = this.menuList.filter(it => frontendArray.includes(it.meta.policy)).map(it => it.children).flat()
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
  .el-menu-vertical-demo {
    height: 100%;

    .el-submenu__title {
      display: flex;
      align-items: center;
    }

    .el-menu-item.is-active {
      color: #FF7900;
    }
  }
  .navMenu-icon {
    margin-bottom: 20px;
    position: absolute;
    // color: #FF7900;
    font-size: 24px;
    margin-left: 20px;
    cursor: pointer;
  }

  .el-menu-vertical-demo:not(.el-menu--collapse) {
    width: 200px;
    min-height: 400px;
  }
}
</style>
