<template>
  <div id="dms-drawerMenu">
    <!-- <el-button icon="el-icon-menu" " size="medium"></el-button> -->
    <i class="el-icon-s-unfold drawer-icon" @click="drawer = !drawer"></i>
    <el-drawer
      title="我是标题"
      class="menu-drawer"
      :visible.sync="drawer"
      :direction="direction"
      :modal="false"
      :before-close="handleClose">
      <span>我来啦!</span>
    </el-drawer>
    
  </div>
</template>
<script>
export default {
  data(){
    return{
      drawer: false,
      direction: 'ltr',
    }
  },
  created(){
  },
  methods:{
  }
}
</script>
<style lang="scss">
#dms-drawerMenu {
  .drawer-icon {
    margin-right: 10px;
    font-size: 32px;
    color: #ff9230;
    cursor: pointer;
  }
}
</style>
