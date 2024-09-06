import { createRouter, createWebHistory } from 'vue-router'
import mainlayout from '../layout/Component.vue'
import loginPage from '@/views/login.vue'
import indexPage from '@/views/index.vue'
import docPcCaliDocPage from '@/components/doc/pcCaliDoc.vue'
import pcAlignDocPage from '@/components/doc/pcAlignDoc.vue'
import preProcessPage from '@/views/doc/lidar/preProcess.vue'
import lidar2GroundPage from '@/views/doc/lidar/lidar2Ground.vue'
import lidarAlignPage from '@/views/doc/lidar/lidarAlign.vue'
import displayPage from '@/views/doc/lidar/display.vue'
import roiPage from '@/views/doc/lidar/roi.vue'
import lidar2GPSPage from '@/views/doc/lidar/lidar2GPS.vue'
import instrinsicPage from '@/views/doc/camera/instrinsic.vue'
import exstrinsicPage from '@/views/doc/camera/exstrinsic.vue'
import datamapPage from '@/views/doc/camera/datamap.vue'
import lidartoGpsPage from '@/views/lidar/toGps.vue'
import lidarIndexPage from '@/components/lidar/index.vue'
import caliGraphPage from '@/views/lidar/caliGraph.vue'
import fixed_gazepage from '@/components/fixed_gaze/index.vue'
import camera_cali_indexPage from '@/components/camera_cali/index.vue'
import internal_paramsPage from '@/components/camera_cali/internal_params/index.vue'
import external_paramsPage from '@/components/camera_cali/external_params/index.vue'
import data_mappingPage from '@/components/camera_cali/data_mapping/index.vue'
import featureMapPage from '@/views/camera/featureMap.vue'


const routes = [
  {
    path: '/ldcalibration',
    component: mainlayout,
    children: [
      {
        path: 'doc',
        component: indexPage,
        children: [
          {
            path: 'pcCaliDoc',
            component: docPcCaliDocPage,
          },
          {
            path: 'pcAlignDoc',
            component: pcAlignDocPage,
          },
          //文档管理
          {
            path: 'pcPrepDoc', // 雷达预处理
            component: preProcessPage,
          },
          {
            // name: 'docLidarCali',
            path: 'docLidarCali', // 雷达标定
            component: lidar2GroundPage,
          },
          {
            // name: 'docLidarAlign',
            path: 'docLidarAlign', // 雷达配准
            component: lidarAlignPage,
          },
          {
            // name: 'docDisplay',
            path: 'docDisplay', // 显示设置
            component: displayPage,
          },
          {
            // name: 'pcRoiDoc',
            path: 'pcRoiDoc', // roi
            component: roiPage,
          },
          {
            // name: 'pcLidarGpsDoc',
            path: 'pcLidarGpsDoc', // 雷达转gps
            component: lidar2GPSPage,
          },
          {
            // name: 'docCameraIntrinsic',
            path: 'cameraIntrinsic', // 相机内参文档
            component: instrinsicPage,
          },
          {
            // name: 'docCameraExtrinsic',
            path: 'cameraExtrinsic', // 相机外参
            component: exstrinsicPage,
          },
          {
            // name: 'docCameraDatamap',
            path: 'cameraDatamap', // 数据映射
            component: datamapPage,
          },
        ],
      },
      {
        path: 'lidar_cali',
        component: indexPage,
        children: [
          {
            // name: 'gps',
            path: 'gps',
            component: lidartoGpsPage,
          },
          {
            path: 'lidar',
            component: lidarIndexPage,
          },
          // tf树-矩阵转换
          {
            // name: 'cali_graph',
            path: 'cali_graph',
            component: caliGraphPage,
          },
          // 凝视区域设定
          {
            // name: 'roi',
            path: 'roi',
            component: fixed_gazepage,
          },
        ],
      },
      {
        path: 'camera',
        component: indexPage,
        children: [
          // 重构版相机标定模块
          {
            path: 'cali',
            component: camera_cali_indexPage,
            children: [
              {
                // 相机内参页面
                path: 'intrinsic',
                component: internal_paramsPage,
                meta: {
                  visualDisplay: 1, // 仅展示图像
                },
              },
              {
                // 相机外参页面
                // name: 'camera_cali/extrinsic',
                path: 'extrinsic',
                component: external_paramsPage,
                meta: {
                  visualDisplay: 3, // 展示图像和点云
                },
              },
              {
                // 相机数据映射页面
                // name: 'camera_cali/data_map',
                path: 'data_map',
                component: data_mappingPage,
                meta: {
                  visualDisplay: 3, // 展示图像和点云
                },
              },
              {
                // 相机特征点映射页面
                // name: 'camera_cali/feature_map',
                path: 'feature_map',
                component: featureMapPage,
              },
            ],
          },
        ],
      },
    ],
  },
]

const router = createRouter({
  // history: createWebHistory(import.meta.env.VITE_PUBLIC_PATH),
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  // if (to.path === '/login') {
  //   return next()
  // }
  // const hasLogin = sessionStorage.getItem('sessionId')
  // if (!hasLogin) {
  //   return next('/login')
  // }
  next()
})

export default router
