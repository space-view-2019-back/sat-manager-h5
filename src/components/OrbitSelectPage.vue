<template>
  <el-dialog
    title="卫星轨道选择"
    :visible.sync="isVisible"
    append-to-body
    width="60%">
    <el-tabs v-model="orbitType" @tab-click="onTabChange">
      <!-- 两行数选择 -->
      <el-tab-pane label="TLE选择" name="1">
        <u-table
          ref="tleTable"
          :border="false" fit beautifyTable
          :row-class-name="markSelectedTle"
          :height="getTableHeight"
          show-body-overflow="tooltip">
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
        <div>
          <el-pagination
            layout="total,prev, pager, next,jumper"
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
            <el-button
              type="primary"
              @click="onOrbitSelected(null)">
              选择轨道
            </el-button>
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
import TleModel from 'api/sat-satellite/TleModel'

export default {
  components: {},
  data () {
    return {
      isVisible: false,
      satelliteId: null,
      timeRange: [],
      orbitType: '1',
      tleTable: {
        data: [],
        page: {
          size: 100,
          total: 0,
          current: 0
        }
      },
      /* 当orbitType为1时，此参数生效，用于标定当前已选TLE */
      selectedTle: null,
      /* 当orbitType为2时，此参数生效，用于存储用户输入TLE */
      tleForm: {
        line1: '',
        line2: ''
      }
    }
  },
  mounted () {
    this.$EventBus.$on('openOrbitSelectPage', (condition) => {
      let {
        satelliteId = null,
        timeRange = [],
        orbit: {
          type = 1,
          data
        }
      } = condition
      this.satelliteId = satelliteId
      this.orbitType = type.toString()
      this.timeRange = timeRange

      // 如果传进来的历史数据不为当前查询星的数据，则置空
      if (data?.satelliteId !== satelliteId) {
        data = null
      }

      this.isVisible = true

      switch (this.orbitType) {
        case '1':
          this.selectedTle = data
          this.queryTleData(1)
          break
        case '2':
          this.tleForm = data
          break
        default:
      }
    })
  },
  beforeDestroy () {
    this.$EventBus.$off('openOrbitSelectPage')
  },
  methods: {
    onTabChange () {
      switch (this.orbitType) {
        case '1':
          this.queryTleData(1)
          break
        case '2':
          this.tleForm.line1 = ''
          this.tleForm.line2 = ''
          break
        case '3':
          break
        default:
      }
    },
    async queryTleData (current) {
      this.tleTable.page.current = current

      let startTime = new Date(this.timeRange[0])
      let endTime = new Date(this.timeRange[1])
      let searchStartDate = this.$dateUtil.formatByDefault(this.$dateUtil.minusDay(startTime, 7))
      let searchEndDate = this.$dateUtil.formatByDefault(this.$dateUtil.plusDay(endTime, 7))

      let promise = await TleModel.queryListByPaging(this.satelliteId, searchStartDate, searchEndDate,
        null, null, current, this.tleTable.page.size)
      let response = promise.data.info
      this.tleTable.data = response.records
      this.$refs.tleTable.reloadData(this.tleTable.data)
      this.tleTable.page.total = response.total
    },
    onOrbitSelected (data) {
      switch (this.orbitType) {
        case '1':
          this.selectedTle = data
          this.$parent.onOrbitSelected({
            satelliteId: this.satelliteId,
            type: this.orbitType,
            data: data
          })
          break
        case '2': {
          const {
            line1,
            line2
          } = this.tleForm
          if (!line1 || !line2) {
            this.$toastUtil.showMessage('自定义两行数输入不完整！', 'error')
            return
          }
          this.$parent.onOrbitSelected({
            satelliteId: this.satelliteId,
            type: this.orbitType,
            data: {
              tleLine1: line1,
              tleLine2: line2
            }
          })
        }
          break
        case '3':
        default:
          this.$toastUtil.showMessage('未支持的轨道类型！', 'error')
          return
      }

      this.isVisible = false
      this.$toastUtil.showMessage('轨道选择成功！', 'success')
    },
    markSelectedTle (data) {
      if (this.orbitType !== '1' || !this.selectedTle?.id) {
        return ''
      }
      let row = data.row
      if (row.id === this.selectedTle.id) {
        return 'selected-tle'
      }
      return ''
    }
  },
  computed: {
    getTableHeight () {
      return document.body.offsetHeight * 0.5
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.selected-tle {
  background: #f4bebe !important
}
</style>
