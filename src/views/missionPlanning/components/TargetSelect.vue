<template>
  <div class="mission-planning-target-select__main-container">
    <div class="title">
      <span>可用站点列表</span>
      <el-input v-model="searchKeyWords" size="mini" placeholder="请输入待分析目标名称..." clearable
                @input="onSearchKeyWordsChange"/>
    </div>

    <!-- 提示消息Label栏 -->
    <MessageLabel class="message-label">
      {{ `已选择 ${stationTargetTable.selectedNum} 项` }}
      <el-button type="text" @click="analyseTargets" :disabled="stationTargetTable.isAnalysing">开始分析</el-button>
    </MessageLabel>

    <u-table v-if="['测控','数传','测控|数传'].indexOf(taskType)!==-1"
             ref="stationTargetTable"
             v-loading="isLoading" element-loading-text="目标加载中..."
             :height="getTableHeight" :row-key="getTableRowKey"
             use-virtual big-data-checkbox fit stripe
             show-body-overflow="tooltip" :border="false"
             beautifyTable size="mini" :row-height="50"
             @selection-change="onTargetTableSelectChange">
      <u-table-column type="selection" width="35"/>
      <u-table-column align="center" label="序号" type="index" min-width="45"/>
      <u-table-column align="center" label="任务类型" min-width="70">
        <template slot-scope="{row}">
          <el-tag effect="dark" type="primary">{{ row.taskType }}</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="运营商" min-width="70">
        <template slot-scope="{row}">
          <el-tag type="success">{{ row.provider ? row.provider.name : '未知' }}</el-tag>
        </template>
      </u-table-column>
      <u-table-column align="center" label="地面站名称" prop="name" min-width="100"/>
      <u-table-column align="center" label="最低仰角" prop="minElevation" min-width="70"/>
      <u-table-column align="center" label="最高仰角" prop=maxElevation min-width="70"/>
      <u-table-column align="center" label="频段" prop="stationDetails[0].frequencyChannel" min-width="45"/>
    </u-table>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import MessageLabel from 'components/MessageLabel'
import SatelliteStationModel from 'api/sat-basic/SatelliteStationModel'
import OrekitModel from 'api/sat-orekit/OrekitModel'

export default {
  components: {
    MessageLabel
  },
  data () {
    return {
      isLoading: false,
      searchKeyWords: '',
      stationTargetTable: {
        selectedNum: 0,
        selectedData: [],
        data: [],
        dataBackup: [],
        isAnalysing: false
      }
    }
  },
  mounted () {
    /* 组件刚加载时，taskType已从null变成了’测控‘，所以对应方法不会被触发,这里手动触发一次 */
    this.getStationTarget()
  },
  methods: {
    onSearchKeyWordsChange () {
      this.clearSelectedTarget()
      if (!this.searchKeyWords) {
        this.setTargetTableData(this.stationTargetTable.dataBackup)
        return
      }
      let filter = this.stationTargetTable.dataBackup.filter(item => {
        return item.name.indexOf(this.searchKeyWords) !== -1
      })
      this.setTargetTableData(filter)
    },
    async getStationTarget () {
      this.isLoading = true
      let promise = await SatelliteStationModel.getStationBySatelliteIdAndFunction(this.satellite.id, this.taskType)
      this.setTargetTableData(promise.data.info)
      this.stationTargetTable.dataBackup = promise.data.info
      this.isLoading = false
    },
    getTableRowKey (row) {
      return row.taskType + '_' + row.id
    },
    onTargetTableSelectChange (selection) {
      this.stationTargetTable.selectedNum = selection.length
      this.stationTargetTable.selectedData = selection
    },
    async analyseTargets () {
      let selectedData = this.stationTargetTable.selectedData
      if (!selectedData.length) {
        this.$toastUtil.showMessage('未选择可见性分析地面站！', 'error')
        return
      }
      if (this.taskTime.length !== 2) {
        this.$toastUtil.showMessage('未选择可见性分析规划时间！', 'error')
        return
      }
      if (!this.orbit.data) {
        this.$toastUtil.showMessage('未选择可见性分析轨道！', 'error')
        return
      }
      let promise
      this.stationTargetTable.isAnalysing = true
      this.$EventBus.$emit('startResultTableLoading')
      switch (this.orbit.type) {
        case 1:
        case 2:
          promise = await OrekitModel.analyseStationVisibility(selectedData
            , this.taskTime[0], this.taskTime[1], this.orbit.data.tleLine1, this.orbit.data.tleLine2, this.satellite.id)
          break
        default:
          this.$toastUtil.showMessage('暂不支持此类型轨道可见性分析', 'error')
          return
      }
      let resultTableData = promise.data.info
      resultTableData.forEach(data => {
        data.uuid = this.$fun.getUUID()
      })
      this.stationTargetTable.isAnalysing = false
      this.$EventBus.$emit('setResultTableData', resultTableData)
      this.$EventBus.$emit('stopResultTableLoading')
    },
    clearSelectedTarget () {
      this.stationTargetTable.selectedData = []
      this.stationTargetTable.selectedNum = 0
    },
    setTargetTableData (data) {
      this.stationTargetTable.data = this.$objectUtil.deepClone(data)
      this.$refs.stationTargetTable?.reloadData(data)
    },
    getTargetList () {
      this.clearSelectedTarget()
      switch (this.taskType) {
        case '测控':
        case '数传':
        case '测控|数传':
          this.getStationTarget()
          break
        case '成像':
          break
        default:
      }
    }
  },
  computed: {
    ...mapState({
      satellite: state => state.missionPlanning.satellite,
      taskType: state => state.missionPlanning.taskType,
      taskTime: state => state.missionPlanning.taskTime,
      orbit: state => state.missionPlanning.orbit
    }),
    getTableHeight () {
      let containerDom = document.getElementsByClassName('app__main')[0]
      return containerDom.offsetHeight * 0.863 * 0.55 * 0.83
    }
  },
  watch: {
    satellite (newVal, oldVal) {
      this.getTargetList()
    },
    taskType (newVal, oldVal) {
      this.getTargetList()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
.mission-planning-target-select__main-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;

  /* Title和搜索框 */
  & > .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 25px;
    width: 96%;
    padding: 10px;

    & > span {
      color: #515a6e;
      font-weight: bold;
      font-size: 13px;
    }

    .el-input {
      width: 80%;
    }
  }

  /* 消息提示框 */
  & > .message-label {
    font-size: 10px;
    height: 35px;
    width: 96%;
    margin-bottom: 5px;

    & > .el-button {
      margin-left: 20px;
      font-size: 10px;
    }
  }
}
</style>
