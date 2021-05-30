import * as echarts from 'echarts'

export default {
  /**
   * 初始化ECharts
   */
  initEChart (dom, option) {
    let chart = echarts.init(dom)
    if (option) {
      chart.setOption(option)
    }
    return chart
  },
  /**
   * 初始化ECharts SVG
   */
  initSvgEChart (dom, option) {
    let chart = echarts.init(dom, null, { renderer: 'svg' })
    chart.setOption(option)
    return chart
  }
}
