<template>
  <el-dialog title="卫星轨道选择" :visible.sync="isVisible" append-to-body width="60%">
    <el-tabs v-model="orbitType" @tab-click="onTabChange">
      <!-- 两行数选择 -->
      <el-tab-pane label="TLE选择" name="1">
        <u-table ref="tleTable" :height="getTableHeight"
                 :row-class-name="markSelectedTle"
                 show-body-overflow="tooltip" :border="false" fit beautifyTable>
          <u-table-column align="center" type="index" label="序号" width="50"/>
          <u-table-column align="center" label="卫星" prop="name" width="100"/>
          <u-table-column align="center" label="Line1" prop="tleLine1" min-width="100"/>
          <u-table-column align="center" label="Line2" prop="tleLine2" min-width="100"/>
          <u-table-column align="center" label="爬取时间" prop="insertTime" width="155"/>
          <u-table-column align="center" label="两行时间" prop="tleTime" width="155"/>
          <u-table-column align="center" label="选择" width="100">
            <template slot-scope="scope">
              <el-button type="primary" @click="onOrbitSelected(scope.row)">选择
              </el-button>
            </template>
          </u-table-column>
        </u-table>
        <div class="telemetry-plan__pagination-container">
          <el-pagination layout="total,prev, pager, next,jumper"
                         :page-size="tleTable.page.size"
                         :total="tleTable.page.total"
                         :current-page.sync="tleTable.page.current"
                         @current-change="queryTleData(tleTable.page.current)"/>
        </div>
      </el-tab-pane>
      <!-- 两行数自定义 -->
      <el-tab-pane label="自定义TLE" name="2">
        <el-form label-width="80px">
          <el-form-item label="TLE Line1">
            <el-input v-model="tleForm.line1"></el-input>
          </el-form-item>
          <el-form-item label="TLE Line1">
            <el-input v-model="tleForm.line2"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onOrbitSelected(null)">选择轨道</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <!-- 精密定轨数据选择 -->
      <el-tab-pane label="精密定轨数据" name="3">
        <p>敬请期待！</p>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'
import TleModel from 'api/sat-satellite/TleModel'

export default {
  components: {},
  data () {
    return {
      isVisible: false,
      orbitType: '1',
      tleTable: {
        data: [],
        page: {
          size: 100,
          total: 0,
          current: 0
        }
      },
      tleForm: {
        line1: '',
        line2: ''
      }
    }
  },
  mounted () {
    this.$EventBus.$on('showOrbitSelectPage', () => {
      this.isVisible = true
      switch (this.orbitType) {
        case '1':
          this.queryTleData(1)
          break
        case '2':
          break
        default:
      }
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('showOrbitSelectPage')
  },
  methods: {
    onTabChange () {
      switch (this.orbitType) {
        case '1':
          this.queryTleData(1)
          break
        case '2':
          if (this.orbit.type === Number(this.orbitType)) {
            this.tleForm.line1 = this.orbit.data.tleLine1
            this.tleForm.line2 = this.orbit.data.tleLine2
          }
          break
        case '3':
          break
        default:
      }
    },
    async queryTleData (current) {
      this.tleTable.page.current = current

      let startTime = new Date(this.taskTime[0])
      let endTime = new Date(this.taskTime[1])
      let searchStartDate = this.$dateUtil.formatByDefault(this.$dateUtil.minusDay(startTime, 7))
      let searchEndDate = this.$dateUtil.formatByDefault(this.$dateUtil.plusDay(endTime, 7))

      let promise = await TleModel.queryListByPaging(this.satellite.id, searchStartDate, searchEndDate
        , null, null, current, this.tleTable.page.size)
      let response = promise.data.info
      this.tleTable.data = response.records
      this.$refs.tleTable.reloadData(this.tleTable.data)
      this.tleTable.page.total = response.total
    },
    onOrbitSelected (data) {
      switch (this.orbitType) {
        case '1':
          store.commit('missionPlanning/SET_ORBIT', [this.orbitType, data])
          break
        case '2':
          if (!this.tleForm.line1 || !this.tleForm.line2) {
            this.$toastUtil.showMessage('自定义两行数输入不完整！', 'error')
            return
          }
          store.commit('missionPlanning/SET_ORBIT', [this.orbitType, {
            tleLine1: this.tleForm.line1,
            tleLine2: this.tleForm.line2
          }])
          break
        case '3':
        default:
          this.$toastUtil.showMessage('未支持的轨道类型！', 'error')
          return
      }

      this.isVisible = false
      this.$EventBus.$emit('finishOrbit')
      this.$toastUtil.showMessage('轨道选择成功！', 'success')
    },
    markSelectedTle (data) {
      if (this.orbit.type !== 1) {
        return ''
      }
      let row = data.row
      if (row.id === this.orbit.data.id) {
        return 'selected-tle'
      }
      return ''
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      taskTime: state => state.missionPlanning.taskTime,
      orbit: state => state.missionPlanning.orbit
    }),
    getTableHeight () {
      return document.body.offsetHeight * 0.5
    }
  },
  watch: {
    satellite (newVal, oldVal) {
      store.commit('missionPlanning/SET_ORBIT', [null, null])
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.selected-tle {
  background: #f4bebe !important
}
</style>
