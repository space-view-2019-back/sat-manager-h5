import { mapGetters } from 'vuex'
import store from 'store/store'
// 需要动态更改文档标题的页面
const path = ['/instructionSend', '/instructionGenerator', '/realTimeTelemetry', '/paramQuery', '/dataManager']

export default {
  // 处理遥测 (实时遥测、历史查询 及遥控（指令发送、指令生成)界面浏览器页标签增加所选卫星
  data () {
    return {
      title: '',
      documentPath: '/',
      documentName: ''
    }
  },
  computed: {
    ...mapGetters(['satelliteInfo'])
  },
  mounted () {
    this.documentPath = this.$route.path
    this.documentName = this.$route.name
  },
  watch: {
    $route (to, from) {
      this.documentPath = to.path
      this.documentName = to.name
      store.dispatch('commonState/setSatelliteInfo', null).then()
    },
    satelliteInfo (newData) {
      if (path.includes(this.documentPath) && newData) {
        window.document.title = this.documentName + ' | ' + newData.cnName
      }
    }
  }
}
