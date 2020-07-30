import Vue from 'vue'

/**
 * el-select -> loadMore,scroll到底部时触发方法，一般用于懒加载
 */
Vue.directive('elSelectLoadMore', {
  bind (el, binding) {
    // 获取element-ui定义好的scroll盒子
    const selectWrapDom = el.querySelector('.el-select-dropdown .el-select-dropdown__wrap')
    selectWrapDom.addEventListener('scroll', function () {
      const CONDITION = this.scrollHeight - this.scrollTop <= this.clientHeight
      if (CONDITION) {
        binding.value()
      }
    })
  }
})

export default {
}
