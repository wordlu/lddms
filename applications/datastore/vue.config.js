const { defineConfig } = require('@vue/cli-service')
const path = require('path')
const packageName = require('./package.json').name;

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  publicPath: `/apps/datastore`,
  lintOnSave:false,
  devServer:{
    port:8094,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
    open: true,
    proxy: {
      // '/api': {
      //   target: 'http://ca.dms.ld.10.86.14.200.sslip.io', 
      //   changeOrigin: true,
      //   secure: true,
      //   rewrite: (path) => path.replace(/^\/api/, '')
      // }
    },
    client:{
      overlay:false
    }
  },
  configureWebpack:{
    output: {
      library: `${packageName}`,
      libraryTarget: 'umd', // 把微应用打包成 umd 库格式
      // jsonpFunction: `webpackJsonp_${packageName}`,
      chunkLoadingGlobal: `webpackJsonp_${packageName}`
    },
  },
  // chainWebpack: config => {
  //   // set svg-sprite-loader
  //   config.module
  //     .rule('svg')
  //     .exclude.add(path.resolve('src/icons'))
  //     .end()
  //   config.module
  //     .rule('icons')
  //     .test(/\.svg$/)
  //     .include.add(path.resolve('src/icons'))
  //     .end()
  //     .use('svg-sprite-loader')
  //     .loader('svg-sprite-loader')
  //     .options({
  //       symbolId: 'icon-[name]'
  //     })
  //     .end()
  // }
})
