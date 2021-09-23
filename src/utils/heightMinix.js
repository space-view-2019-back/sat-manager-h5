export default {
  // 监听窗口变化，获取屏幕可见高度
  data () {
    return {
      innerHeight: 0
    }
  },
  mounted () {
    const that = this
    that.innerHeight = window.innerHeight
    window.onresize = () => {
      return (() => {
        that.innerHeight = window.innerHeight
      })()
    }
  }
}
