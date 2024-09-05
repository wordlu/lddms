/**
 * 参考: https://www.jianshu.com/p/0dea3b0a4b75
 *
 * 另外一种全局引用的方法为: https://www.jianshu.com/p/50d9621718ce
 */

const ak = 'wQUIjo9ELXNIb3sotfPKXq1hx9NGEQO3' // 百度的地图密钥
// const ak = 'XAhz34147ZVGl9hLdc8NcmbGSZ3BBG2R'
/**
 * 异步加载百度地图
 * @returns {Promise}
 * @constructor
 */
const loadBaiDuMap = () => {
  return new Promise(function (resolve, reject) {
    try {
      // eslint-disable-next-line
      'BMap is defined:', BMapGL === undefined || BMapGL
      // eslint-disable-next-line
      resolve(BMapGL)
    } catch (err) {
      window.init = function () {
        // eslint-disable-next-line
        resolve(BMapGL)
      }
      const script = document.createElement('script')
      script.type = 'text/javascript'
      //   'https://api.map.baidu.com/getscript?v=3.0&ak=你的ak'
      //   script.src= `http://api.map.baidu.com/api?v=1.0&type=webgl&ak=${ak}&callback=init`
      script.src = `http://api.map.baidu.com/api?v=1.0&type=webgl&ak=${ak}&callback=init`
      script.onerror = reject
      document.body.appendChild(script)
    }
  })
}
/**
 * 异步加载百度地图,以及绘制工具
 * @returns {Promise}
 * @constructor
 */
export const loadBaiDuDrawMap = (): any => {
  return loadBaiDuMap().then((BMapGL) => {
    let loaded = false
    try {
      // eslint-disable-next-line
      loaded = BMapGLLib && BMapGLLib.DrawingManager
    } catch (err) {
      loaded = false
    }
    if (!loaded) {
      ;('BMapLib.DrawingManager loading!')
      const script = document.createElement('script')
      script.type = 'text/javascript'
      script.src =
        'http://mapopen.cdn.bcebos.com/github/BMapGLLib/DrawingManager/src/DrawingManager.min.js'
      document.body.appendChild(script)
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href =
        'http://mapopen.cdn.bcebos.com/github/BMapGLLib/DrawingManager/src/DrawingManager.min.css'
      document.body.appendChild(link)
    } else {
      console.log('BMapLib.DrawingManager is loaded!')
    }
    return BMapGL
  })
}
