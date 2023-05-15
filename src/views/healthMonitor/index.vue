<template>
  <div>
    <!-- 星座遥测包选择头 -->
    <PageHeader
      @onPageHeaderHeightChange="onPageHeaderHeightChange"
      @onSatelliteChange="onSatelliteChange"
    />

    <!-- 搜索栏 -->
    <SearchBar
      class="search-bar-container"
      @showReportOverview="showReportOverview"
      :userList="userList"
      :professionalGroup="professionalGroup"
    />

    <!-- 表格 -->
    <Table :pageHeight="pageHeight" :satellite="satellite" />

    <!-- 保存表格 -->
    <SaveJournaling
      :userList="userList"
      :professionalGroup="professionalGroup"
      :satellite="satellite"
    />

    <!-- 报表总览 -->
    <el-dialog title="报表总览" :visible.sync="isReportOverview" width="1200px">
      <ReportOverviewTable
        :isReportOverview="isReportOverview"
        :paramIdMapping="paramIdMapping"
        :userList="userList"
        :professionalGroup="professionalGroup"
        @close="close"
      />
    </el-dialog>

    <!-- 保存查询参数 -->
    <SaveParameter :professionalGroup="professionalGroup" :userList="userList" />
  </div>
</template>

<script>
import PageHeader from 'components/ConstellationPageHeader'
import SearchBar from './components/SearchBar'
import Table from './components/Table'
import SaveJournaling from './components/SaveJournaling.vue'
import ReportOverviewTable from './components/ReportOverviewTable.vue'
import store from 'store/store'
import monitor from 'api/sat-basic/monitor'
import SaveParameter from './components/SaveParameter.vue'
import globalFunction from 'utils/globalFunction'
import { mapState } from 'vuex'

export default {
  components: {
    PageHeader,
    SearchBar,
    Table,
    ReportOverviewTable,
    SaveJournaling,
    SaveParameter,
  },
  data() {
    return {
      isReportOverview: false,
      pageHeight: 0,
      userList: [],
      professionalGroup: [],
      paramIdMapping: {},
    }
  },
  methods: {
    close() {
      this.isReportOverview = false
    },
    showReportOverview() {
      this.isReportOverview = true
    },
    onSatelliteChange(satellite) {
      store.commit('paramQuery/SET_SATELLITE', satellite)
    },
    onPageHeaderHeightChange(height) {
      this.pageHeight = height
    },
    /* 获取用户列表 */
    async getUserAll() {
      const res = await monitor.getAllUser(this.satellite.id)
      if (res.data.status) {
        this.userList = []
        Object.keys(res.data.info).forEach((key) => {
          this.userList.push({
            label: res.data.info[key],
            value: key,
          })
        })
      }
    },
    /* 获取专业组 */
    getAllRole: globalFunction.debounce(async function () {
      const res = await monitor.getAllRole(this.satellite.id)
      if (res.data.status) {
        this.professionalGroup = []
        Object.keys(res.data.info).forEach((key) => {
          this.professionalGroup.push({
            label: res.data.info[key],
            value: key,
          })
        })
      }
    }, 0),
  },
  mounted() {
    this.$EventBus.$on('paramIdMapping', (paramIdMapping) => {
      this.paramIdMapping = paramIdMapping
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('paramIdMapping')
  },
  computed: {
    ...mapState({
      satellite: (state) => state.paramQuery.satellite,
    }),
  },
  watch: {
    satellite() {
      if (this.satellite?.id) {
        this.getUserAll()
        this.getAllRole()
      }
    },
  },
}
</script>

<style lang="scss" scoped></style>
