/*
 * @Descripttion:
 * @version: 1.0
 * @Author: zhangti
 * @Date: 2019-09-19 09:10:57
 * @LastEditors  : sueRimn
 * @LastEditTime : 2020-01-16 12:30:20
 */
/**
 * @file ready
 * @version 1.0
 * ready 类
 * 加载异步资源
 * */
import HTML from './html.js'
import Tools from './cvTool.js'

var self
export default class Read {
  constructor () {
    /**
     * 初始化
     */
    this.Tools = new Tools()
    this.Html = new HTML()
    self = this
  }

  /**
   * 加载
   */
  load (use, call) {
    if (use == 'A') {
      return this.onUseA(call)
    } else {
      return this.onUseB(call)
    }
  }

  /**
   * 常用加载资源方案
   * cesium相关的
   * 不包含jq + bootstap
   */
  onUseA (call) {
    console.log(456)
    let pro1 = new Promise((resolve, reject) => {
      this.Html.loadCSS('/Build/Cesium/Widgets/widgets.css')
      // this.Html.loadJS('/jquery/jquery-1.9.1.min.js')
      let cesium = this.Html.loadJS('/plugin/Cesium/Cesium.js')
      this.Html.loadJS('/plugin/turf.min.js')
      this.Html.loadJS('/plugin/computeVertexNormals.js')
      this.Html.loadJS('/plugin/FourPrismGeometry.js')
      this.Html.loadJS('/plugin/CylinderGeometry.js')
      this.Html.loadJS('/plugin/getHeadingPitchRollByOrientation.js')
      this.Html.loadJS('/plugin/SatelliteCoverageSimulation.js')
      cesium.onload = function () {
        resolve('-- loadCesium --')
      }
    })
    pro1.then((res) => {
      console.log(res)
      call(res)
    })
  }

  /**
   * 常用加载资源方案
   * cesium相关的
   * 包含jq + bootstap
   */
  onUseB (call) {
    let pro1 = new Promise((resolve, reject) => {
      this.Html.loadCSS(config.APPDIR + '/Build/Cesium/Widgets/widgets.css')
      this.Html.loadJS(config.LIBSDIR + '/jquery/jquery-1.9.1.min.js')

      let cesium = this.Html.loadJS(config.APPDIR + '/Build/Cesium/Cesium.js')
      cesium.onload = function () {
        resolve('-- loadCesium --')
      }
    })
    pro1.then((res) => {
      setTimeout(() => {
        let pro2 = new Promise(this.loadUse)
        pro2.then((res) => {
          call(res)
        })
      }, 100)
    })
  }
}
