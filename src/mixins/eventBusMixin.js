export default {
  data () {
    return {
      /* 入参合法性标志 */
      isValid: false
    }
  },
  mounted () {
    this.isValid = this.validateEventBus()
    if (this.isValid) {
      this.registerOnEventBus()
    }
  },
  beforeDestroy () {
    if (this.isValid) {
      this.destroyFromEventBus()
    }
  },
  methods: {
    /**
     * 校验eventBusEvents对象
     */
    validateEventBus () {
      if (!(this.eventBusEvents instanceof Array)) {
        this.warning('eventBusEvents不为数组!')
        return false
      }

      if (!this.eventBusEvents) {
        this.warning('eventBusEvents属性未定义!')
        return false
      }
      return true
    },
    /**
     * 报警
     * @param errorMsg 报警消息内容
     */
    warning (errorMsg) {
      this.$toastUtil.showErrorMessage(errorMsg)
      throw new Error(errorMsg)
    },
    /**
     * 注册事件到EventBus
     */
    registerOnEventBus () {
      this.eventBusEvents.forEach(event => {
        this.$EventBus.$on(event.name, event.callback)
      })
    },
    /**
     * 从EventBus上销毁事件
     */
    destroyFromEventBus () {
      this.eventBusEvents.forEach(event => {
        this.$EventBus.$off(event.name)
      })
    }
  }
}
