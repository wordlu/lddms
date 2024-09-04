#ld_viz_fe

## Project setup

```
npm install
```

### Compiles and hot-reloads for development

```
npm run dev
```

### Compiles and minifies for production

```
npm run build
```

### Lints and fixes files

```
npm run format
```

### 主要依赖

- 使用 vite 作为构建工具.
- 使用 typescript 作为编程语言.
- 使用 element-plus 作为 UI 框架.
- 使用 pinia 作为全局状态管理.
- 使用 vue-router 作为路由管理.
- 使用 vue-i18n 作为国际化语言处理工具.
- 使用 eslint 作为代码检查工具.
- 使用 prettier 作为代码格式化工具.
- 使用 tailwindcss 作为 CSS 的补充.
- 使用 iconfiy 作为图标补充集.
- 对一些常用路径进行别名定义.
- 使用 stylelint 作为样式检查工具.
- three 渲染点云.
- flv.js 视频直播拉流.

具体用法参考 docs 下的 create_vue_template

### 主要模块功能

```
│
├─api 项目 http 请求,根据接口模块(前缀)划分下级
│  └─api_v1
│
├─assets // 存放项目全局静态资源
│
├─basic_data // 全局基础对象
│  │  object_cloud.ts // 目标点云实例对象管理相关
│  │  point_cloud.ts // 点云实例对象管理相关
│  │  region_stat.ts // 矩形框相关
│  │  scene_data.ts // 场景实例对象管理相关
│  │  web_socket.ts // ws实例对象管理相关
│  │
│  └─proto //接口数据解析格式
│          com_msg.ts
│          data_block_idx.ts
│          image.ts
│          object_list.ts
│          point_cloud.ts
│
├─components
│  ├─common // 非路由式组件库目录,根据功能模块划分层级
│  │      FilePicture.vue //离线文件图片
│  │      PlayerBar.vue  //播放栏
│  │      playerVideo.vue //视频
│  │      SelectFile.vue //文件选择
│  │
│  ├─layout //布局
│  │
│  ├─pc_canvas //画布
│  │
│  └─pc_panel //工具栏
│      │  Index.vue
│      │
│      └─components
│          │  Attribute.vue //点云信息
│          │  ColorSettings.vue //显示设置
│          │  ConfigSetting.vue //配置
│          │  PcController.vue //移动/框选工具栏
│          │  SelectHelper.vue //框选被PcController调用
│          │  Statistics.vue //统计分析
│          │  //以上功能具体拆分的组件文件夹
│          ├─attribute
│          ├─color_settings
│          ├─config
│          └─statistics

├─locales// 国际化翻译文件目录
│  │  helper.ts
│  │  index.ts
│  │
│  └─langs // 加载语言入口文件
│      │  en.ts
│      │  zh-CN.ts
│      │
│      ├─en //英文语言包
│      │      common.ts //通用
│      │      setting.ts//显示设置相关
│      │      tools.ts //工具控制相关
│      │
│      └─zh-CN //汉语具体模块同上
│
│
├─router  //路由配置
│      index.ts//入口
│
├─store  //全局状态管理
│  │  index.ts // 路由入口文件
│  │
│  ├─modules 存放功能模块对应components下的功能
│  │      pc_control.ts //配置功能的变量及其处理
│  │      pc_player.ts //离线播放对应的变量和放大
│  │      point_cloud.ts //点云
│  │      region_stat.ts //统计相关
│  │      status.ts
│  │
│  └─types //全局状态类型定义对应modules相关模块
│
├─three_controls
│  │  orbit_controls.ts //轨道控制
│  │  SelectionHelper.js //框选变量+操作
│  │
│  ├─basic_three
│  │      arrow_axes.ts //坐标轴颜色
│  │      axes.ts //坐标轴
│  │      bounding_box.ts //矩形框
│  │      bounding_list.ts //目标点云
│  │      index.ts
│  │      my_grid.ts //棋盘格
│  │      point_cloud.ts //点云
│  │      target_arrow.ts //6个和坐标轴平行的箭头
│  │
│  └─point_select
│          point_selector.ts //对点云选择类的最终封装
│          selection_box.ts //点云选择辅助工具
│          selection_helper.ts
│
├─types
│      index.d.ts
│
├─utils// 通用工具目录
│  │  emitter.ts
│  │  index.ts
│  │  misc.ts
│  │  websocket.ts  // ws通用方法封装
│  │
│  └─http // http 通用方法封装
│
│
└─views //页面调用components分模块组合成页面展示
        Index.vue //首页路由


```
