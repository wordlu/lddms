import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    name: 'login',
    path: '/login',
    component: () => import('@/views/login.vue'),
    meta: {
      title: 'login',
    },
  },
  {
    name: 'home',
    path: '/',
    component: () => import('@/views/index.vue'),
    redirect: '/lidar_cali/lidar',
    meta: {
      title: 'home',
    },
    children: [
      {
        name: 'pcCaliDoc',
        path: '/doc/pcCaliDoc',
        component: () => import('@/components/doc/pcCaliDoc.vue'),
      },
      {
        name: 'pcAlignDoc',
        path: '/doc/pcAlignDoc',
        component: () => import('@/components/doc/pcAlignDoc.vue'),
      },
      // 文档管理
      {
        name: 'doc',
        path: '/doc',
        children: [
          {
            name: 'pcPrepDoc',
            path: 'pcPrepDoc', // 雷达预处理
            component: () => import('@/views/doc/lidar/preProcess.vue'),
          },
          {
            name: 'docLidarCali',
            path: 'docLidarCali', // 雷达标定
            component: () => import('@/views/doc/lidar/lidar2Ground.vue'),
          },
          {
            name: 'docLidarAlign',
            path: 'docLidarAlign', // 雷达标定
            component: () => import('@/views/doc/lidar/lidarAlign.vue'),
          },
          {
            name: 'docDisplay',
            path: 'docDisplay', // 雷达标定
            component: () => import('@/views/doc/lidar/display.vue'),
          },
          {
            name: 'pcRoiDoc',
            path: 'pcRoiDoc', // roi
            component: () => import('@/views/doc/lidar/roi.vue'),
          },
          {
            name: 'pcLidarGpsDoc',
            path: 'pcLidarGpsDoc', // 雷达转gps
            component: () => import('@/views/doc/lidar/lidar2GPS.vue'),
          },
          {
            name: 'docCameraIntrinsic',
            path: 'cameraIntrinsic', // 相机内参文档
            component: () => import('@/views/doc/camera/instrinsic.vue'),
          },
          {
            name: 'docCameraExtrinsic',
            path: 'cameraExtrinsic', // 相机外参
            component: () => import('@/views/doc/camera/exstrinsic.vue'),
          },
          {
            name: 'docCameraDatamap',
            path: 'cameraDatamap', // 数据映射
            component: () => import('@/views/doc/camera/datamap.vue'),
          },
        ],
      },
      {
        name: 'gps',
        path: '/lidar_cali/gps',
        component: () => import('@/views/lidar/toGps.vue'),
      },
      {
        name: 'lidar_cali',
        path: '/lidar_cali/lidar',
        component: () => import('@/components/lidar/index.vue'),
      },
      // 重构版相机标定模块
      {
        name: 'camera_cali',
        path: '/camera_cali',
        redirect: '/camera_cali/intrinsic',
        component: () => import('@/components/camera_cali/index.vue'),
        children: [
          {
            // 相机内参页面
            name: 'camera_cali/intrinsic',
            path: '/camera_cali/intrinsic',
            component: () => import('@/components/camera_cali/internal_params/index.vue'),
            meta: {
              visualDisplay: 1, // 仅展示图像
            },
          },
          {
            // 相机外参页面
            name: 'camera_cali/extrinsic',
            path: '/camera_cali/extrinsic',
            component: () => import('@/components/camera_cali/external_params/index.vue'),
            meta: {
              visualDisplay: 3, // 展示图像和点云
            },
          },
          {
            // 相机数据映射页面
            name: 'camera_cali/data_map',
            path: '/camera_cali/data_map',
            component: () => import('@/components/camera_cali/data_mapping/index.vue'),
            meta: {
              visualDisplay: 3, // 展示图像和点云
            },
          },
          {
            // 相机特征点映射页面
            name: 'camera_cali/feature_map',
            path: '/camera_cali/feature_map',
            component: () => import('@/views/camera/featureMap.vue'),
          },
        ],
      },
      // tf树-矩阵转换
      {
        name: 'cali_graph',
        path: '/lidar_cali/cali_graph',
        component: () => import('@/views/lidar/caliGraph.vue'),
      },
      // 凝视区域设定
      {
        name: 'roi',
        path: '/lidar_cali/roi',
        component: () => import('@/components/fixed_gaze/index.vue'),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_PUBLIC_PATH),
  routes,
})

router.beforeEach((to, from, next) => {
  if (to.path === '/login') {
    return next()
  }
  const hasLogin = sessionStorage.getItem('sessionId')
  if (!hasLogin) {
    return next('/login')
  }
  next()
})

export default router
