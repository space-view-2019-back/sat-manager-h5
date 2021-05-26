import * as echarts from 'echarts'

export default {
  /**
   * 初始化ECharts
   */
  initEChart (id) {
    let chartDivDom = document.getElementById(id)
    return echarts.init(chartDivDom)
  },
  /**
   * 初始化ECharts
   */
  initEChartByOption (id, option) {
    let echartsObj = this.initEChart(id)
    echartsObj.setOption(option)
    return echartsObj
  },
  /**
   * 初始化ECharts SVG
   */
  initSvgEChart (id) {
    let chartDivDom = document.getElementById(id)
    return echarts.init(chartDivDom, null, { renderer: 'svg' })
  },
  /**
   * 初始化ECharts SVG
   */
  initSvgEChartByOption (id, option) {
    let echartsObj = this.initSvgEChart(id)
    echartsObj.setOption(option)
    return echartsObj
  }
}
