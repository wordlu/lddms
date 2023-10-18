<template>
  <div id="dms-drawerMenu">
    <!-- <el-button icon="el-icon-menu" " size="medium"></el-button> -->
    <i class="el-icon-s-unfold drawer-icon" @click="drawer = !drawer"></i>
    <el-drawer
      title="全部产品"
      class="menu-drawer"
      :visible.sync="drawer"
      :direction="direction"
      :modal="false"
      :before-close="handleClose">
      <div class="container">
        <div class="col">
          <div class="category-item">
            <div class="title zh_CN">
              <img
                src="https://img.alicdn.com/imgextra/i1/O1CN01lY2l6J25ONacWY28W_!!6000000007516-2-tps-64-64.png" alt=""
                class="title-icon">首页</div>
              <div class="products">
                <div class="item zh_CN" @click="clickdrawerMenu(false, '概览')">
                  <div class="info">
                    <span class="product-name">概览</span>
                  </div>
                  <span class="oper"></span>
                </div>
              </div>
          </div>
          <div class="category-item">
            <div class="title zh_CN">
              <img
                src="https://img.alicdn.com/imgextra/i1/O1CN012T9dBM1NPRPlQAVwr_!!6000000001562-2-tps-64-64.png" alt=""
                class="title-icon">IAM</div>
              <div class="products">
                <div class="item zh_CN">
                  <div class="info">
                    <span class="product-name">工作空间列表</span>
                  </div>
                  <span class="oper"></span>
                </div>
                <div class="item zh_CN" data-key="upload-and-download">
                  <div class="info">
                    <span class="product-name">项目列表</span>
                  </div>
                  <span class="oper">
                  </span>
                </div>
                <div class="item zh_CN" data-key="upload-and-download">
                  <div class="info">
                    <span class="product-name" @click="clickdrawerMenu(true, '权限管理')">权限管理</span>
                  </div>
                  <span class="oper">
                  </span>
                </div>
              </div>
          </div>
          <div class="category-item">
            <div class="title zh_CN"><img
                src="https://img.alicdn.com/imgextra/i3/O1CN01UiOrzI1mvpohzNXTN_!!6000000005017-2-tps-64-64.png" alt=""
                class="title-icon">数据中心</div>
            <div class="products">
              <div class="item zh_CN" data-key="data-layer">
                <div class="info">
                  <span class="product-name">存储管理</span>
                  </div>
                    <span class="oper"></span>
              </div>
              <div class="item zh_CN" data-key="data-dsd">
                <div class="info">
                  <span class="product-name">数据标签管理</span>
                </div>
                <span class="oper"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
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
    clickdrawerMenu(showNavMenu, data) {
      this.$emit('clickdrawerMenu', showNavMenu, data)
      this.drawer = false
    },
    handleClose() {
      console.log("close drawer")
      this.drawer = false
    },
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

  .menu-drawer {

    .el-drawer__open .el-drawer.ltr {
      border: solid 1px var(--el-menu-border-color);
    }

    .container {
      width: 100%;
      height: calc(100% - 28px);
      padding: 0 20px 30px;
      box-sizing: border-box;
      border: none;
    }

    .col {
        height: 100%;
        box-sizing: border-box;

        .category-item {
            width: 100%;
            position: relative;
            display: flex;

            .title {
              width: 160px;
              font-size: 14px;
              padding-top: 10px;
              line-height: 40px;

              .title-icon {
                width: 32px;
                height: 32px;
                display: inline-block;
                vertical-align: middle;
                margin-right: 6px;
              }
            }

            .products:after {
                content: "";
                width: 100%;
                height: 0;
                border-bottom: 1px solid #e4e6f2;
                position: relative;
                bottom: -10px;
            }

            .products {
              float: none;
              width: 537px;
              display: flex;
              flex-wrap: wrap;
              align-content: space-between;
              padding: 10px 0;

              .item:hover {
                color: #ff9230;
              }

              .item {
                padding: 0 0 0 8px;
                overflow: hidden;
                position: relative;
                flex: 0 0 33.33%;
                width: 100%;
                height: 40px;
                line-height: 40px;
                // color: #fff;
                box-sizing: border-box;
                cursor: pointer;

                .info {
                    // color: #fff;
                    height: 100%;
                    display: block;
                    float: left;
                    white-space: nowrap;

                    i {
                        display: inline-block;
                        float: none;
                        width: 16px;
                        vertical-align: middle;
                    }

                    .product-name {
                        vertical-align: middle;
                        display: inline-block;
                        float: none;
                        margin-left: 8px;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                        overflow: hidden;
                    }
                }

                .oper {
                    position: relative;
                    right: 4px;
                    margin-right: 0;
                    height: 100%;
                }
              }
            }
        }
    }
  }
}
</style>
