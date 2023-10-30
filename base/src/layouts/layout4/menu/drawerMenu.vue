<template>
  <div id="dms-drawerMenu">
    <!-- <el-button icon="el-icon-menu" " size="medium"></el-button> -->
    <i class="el-icon-s-unfold drawer-icon" @click="drawer = true" v-show="drawer == false"></i>
    <i class="el-icon-s-fold drawer-icon"  @click="drawer = false" v-show="drawer == true"></i>    
    <div class="border-right"></div>
    <el-drawer
      class="menu-drawer"
      :with-header="false"
      :visible.sync="drawer"
      :direction="direction"
      :size="672"
      :modal="false"
      :before-close="handleClose">
      <div class="container">
        <div class="col">
          <div class="category-item">
            <div class="title ">首页</div>
              <div class="products">
                <div class="item " @click="clickdrawerMenu(false, '概览')">
                  <div class="info">
                    <i class="el-icon-first-aid-kit"></i>
                    <span class="product-name">概览</span>
                  </div>
                  <i class="el-icon-right"></i>
                </div>
              </div>
          </div>
          <div class="category-item">
            <div class="title ">IAM</div>
              <div class="products">
                <div class="item">
                  <div class="info">
                    <i class="el-icon-first-aid-kit"></i>
                    <span class="product-name"  @click="clickdrawerMenu(true, '工作空间列表')">工作空间列表</span>
                  </div>
                  <i class="el-icon-right"></i>
                </div>
                <div class="item " data-key="upload-and-download">
                  <div class="info">
                    <i class="el-icon-first-aid-kit"></i>
                    <span class="product-name"  @click="clickdrawerMenu(true, '项目列表')">项目列表</span>
                  </div>
                  <i class="el-icon-right"></i>

                </div>
                <div class="item " data-key="upload-and-download">
                  <div class="info">
                    <i class="el-icon-first-aid-kit"></i>
                    <span class="product-name" @click="clickdrawerMenu(true, '权限管理')">权限管理</span>
                  </div>
                  <i class="el-icon-right"></i>

                </div>
              </div>
          </div>
          <div class="category-item">
            <div class="title ">数据中心</div>
            <div class="products">
              <div class="item " data-key="data-layer">
                <div class="info">
                  <i class="el-icon-first-aid-kit"></i>
                  <span class="product-name" @click="clickdrawerMenu(true, '存储管理')">存储管理</span>
                  </div>
                  <i class="el-icon-right"></i>
              </div>
              <div class="item " data-key="data-dsd">
                <div class="info">
                  <i class="el-icon-first-aid-kit"></i>
                  <span class="product-name">数据标签管理</span>
                </div>
                <i class="el-icon-right"></i>
              </div>
            </div>
          </div>
          <div class="category-item">
            <div class="title ">算法管理</div>
            <div class="products">
              <div class="item " data-key="data-layer">
                <div class="info">
                  <i class="el-icon-first-aid-kit"></i>
                  <span class="product-name" @click="clickdrawerMenu(true, '算法库研发')">算法库研发</span>
                  </div>
                  <i class="el-icon-right"></i>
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
      if (data === '权限管理') {
        window.history.pushState(null,'',`/dmsshell/userlist`)
      } else if(data === '存储管理') {
        window.history.pushState(null,'',`/datastore/storage`)
      } else if(data === '工作空间列表') {
        window.history.pushState(null,'',`/landing/spaces`)
      } else if(data === '项目列表') {
        window.history.pushState(null,'',`/landing/projects`)
      } else if(data === '算法库研发') {
        window.history.pushState(null,'',`/landing/projects`)
      } else {
        window.history.pushState(null,'',`/landing/landing`)
      }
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
  display: flex;

  .drawer-icon {
    margin-right: 10px;
    font-size: 24px;
    color: #FF7900;
    cursor: pointer;
  }

  .border-right {
    width: 1px;
    height: 24px;
    background: #E1E3EB;
    margin-right: 16px;
  }

  .menu-drawer {

    .el-drawer__open .el-drawer.ltr {
      border: solid 1px var(--el-menu-border-color);
      border-radius: 0px 12px 12px 0px;
      background: #2D2F39;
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
        margin: 24px 0;

        .category-item {
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: flex-start;

            .title {
              font-size: 14px;
              padding-top: 10px;
              line-height: 40px;
              color: #FF7900;
            }

            .products:after {
                content: "";
                width: 100%;
                height: 0;
                border-bottom: 1px solid rgba(255, 255, 255, 0.04);
                position: relative;
                bottom: -10px;
                margin-top: 24px;
            }

            .products {
              float: none;
              // width: 537px;
              display: flex;
              flex-wrap: wrap;
              align-content: space-between;
              padding: 10px 0;
              color: #E1E3EB;
              /* General/text-md/CN-Medium */
              font-family: PingFang SC;
              font-size: 14px;
              font-style: normal;
              font-weight: 500;
              line-height: 22px;

              .item:hover {
                // color: #FF7900;
                border-radius: 8px;
                background: rgba(68, 71, 86, 0.8);

                .el-icon-right {
                  display: flex;
                }
              }

              .item {
                padding: 0 8px;
                overflow: hidden;
                position: relative;
                color: #E1E3EB;
                margin: 0 5px;
                width: 180px;
                height: 48px;
                line-height: 40px;
                box-sizing: border-box;
                cursor: pointer;
                display: flex;
                justify-content: space-between;
                align-items: center;

                .el-icon-right {
                  display: none;
                }

                .info {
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
                        // margin-left: 8px;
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
