<template>
  <div class="satellite-main">
    <common-header
      :checkNum="checkNum"
      :isVisible="isVisible"
      :loading="isLoading"
      @sonEvent="sonEvent"
    >
      <template slot="put-box">
        <div class="put-item">
          <span class="put-title">星座筛选：</span>
          <el-select v-model="query.constellationId" clearable placeholder="请选择">
            <el-option
              v-for="item in options"
              :key="item.id"
              :label="item.constellationName"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </div>
        <div class="put-item">
          <span class="put-title">卫星查找：</span>
          <el-input
            v-model="query.cnName"
            placeholder="请输入地面站">
          </el-input>
        </div>
      </template>
    </common-header>
    <SatelliteTable
      ref="satelliteTable"
      :loading="isLoading"
      :options="options"
      :table-data="tableData"
      @sonEvent="sonEvent"
    />
    <SatelliteModal
      :form="form"
      :is-visible.sync="isVisible"
      :option="option"
      :options="options"
      :providerOptions="providerOptions"
      :robot-data="robotData"
      :satellite-id="satelliteId"
      :station-options="stationOptions"
      @getRobotDetail="getRobotDetail"
      @sonEvent="sonEvent"
    />
  </div>
</template>

<script>
import SatelliteModal from './components/Modal'
import SatelliteTable from './components/Table'
import CommonHeader from 'components/CommonHeader'
import satelliteModel from 'api/sat-satellite/SatelliteModel'
// 获取地面站
import StationModel from 'api/sat-station/StationModel'
import TcpServerModel from 'api/sat-information/TcpServerModel'
import { cloneDeep } from 'lodash'

let vm
export default {
  name: 'index',
  components: {
    CommonHeader,
    SatelliteModal,
    SatelliteTable
  },
  created () {
    vm = this
    vm.getData()
  },
  data () {
    return {
      isVisible: false,
      query: {},
      options: [],
      providerOptions:[],
      // 用户操作 true为新增
      option: true,
      isLoading: false,
      tableData: [],
      // 当前选中了几项
      checkNum: 0,
      // 地面站列表
      stationOptions: [],
      // 当前卫星所属机器人
      robotData: [],
      // 选中的机器人IDs
      robotIdList: [],
      // 单个卫星数据
      form: {},
      // 事件汇总
      eventList: {
        add: 'addFun',
        del: 'delFun',
        // 启用
        enable: 'enableFun',
        // 禁用
        unEnable: 'unEnableFun',
        // 查询
        query: 'getData',
        // 修改
        edit: 'getSatelliteDetail',
        // 保存
        saveSatellite: 'saveEditSaveSatelliteFun',
        saveTcp: 'saveEditSaveTcpFun',
        change: 'changeFun',
        // 重置表格多选
        cancelCurrent: 'cancelCurrentFun',
        changeNumeric: 'changeNumericFun',
        // 获取选中的机器人
        satelliteAsRobot: 'satelliteAsRobotFun',
        getRobot: 'getRobotDetail'
      },
      // 选中卫星ID
      satelliteIds: '',
      satelliteId: '',
      tcpObj: {
        // 当前卫星所关联Tcp配置列表
        tcpList: null
      }
    }
  },
  provide() {
    return {
      //向TcpPane.vue传递当前卫星的tcp配置数据
      tcpData: this.tcpObj 
    }
  },
  methods: {
    getData () {
      vm.isLoading = true
      Promise.all([
        satelliteModel.getSatelliteList(vm.query),
        satelliteModel.getConstellationList(),
        StationModel.getStationList({}),
        StationModel.getProviderList()
      ]).then(res => {
        if (res[0].data.status) {
          const { data: { info } } = res[0]
          vm.tableData = info
        }
        if (res[1].data.status) {
          const { data: { info } } = res[1]
          vm.options = info
        }
        if (res[2].data.status) {
          const { data: { info } } = res[2]
          info.forEach(v => {
            if (!v.status) {
              v.disabled = true
            }
          })
          vm.stationOptions = info
        }
        if (res[3].data.info) {
          const { data: { info } } = res[3]
          vm.providerOptions = info
        }
      }).finally(() => {
        vm.isLoading = false
      })
    },
    sonEvent (event, params) {
      // 触发对应事件
      try {
        vm[vm.eventList[event]](params)
      } catch (err) {
        console.error('该事件不存在')
      }
    },
    addFun () {
      vm.option = true
      vm.isLoading = true
      vm.form = {}
      this.satelliteId = null
      this.getRobotDetail(null)
      // vm.isVisible = true
    },
    // 重置表格多选
    cancelCurrentFun () {
      vm.$refs.satelliteTable.setCurrent()
    },
    // 同步选项
    changeNumericFun ({
      index,
      ids
    }) {
      vm.satelliteIds = ids
      this.checkNum = index
    },
    getSatelliteDetail (params) {
      vm.form = cloneDeep(params)
      vm.robotData = []
      vm.option = false
      const { id } = params
      this.satelliteId = id
      this.getRobotDetail(id)
      this.getTcpListBySatelliteId(id)
    },
    // 获取卫星下属钉钉机器人
    getRobotDetail (satelliteId) {
      vm.isLoading = true
      satelliteModel.getSatelliteRobotInfo({ satelliteId }).then(res => {
        const { data: { info } } = res
        if (res.status === 200) vm.robotData = info
      }).finally(() => {
        vm.isVisible = true
        vm.isLoading = false
      })
    },
    // 获取当前卫星所关联的Tcp列表
    getTcpListBySatelliteId (satelliteId) {
      vm.isLoading = true
      TcpServerModel.listTcpServer(satelliteId).then(res => {
        const { status, data: { info } } = res
        if (status === 200) vm.tcpObj.tcpList = info || []
      }).finally(() => {
        vm.isVisible = true
        vm.isLoading = false
      })
    },
    satelliteAsRobotFun (params = []) {
      vm.robotIdList = params
    },
    // 保存基本配置信息
    saveEditSaveSatelliteFun () {
      // 新增或修改
      satelliteModel.addOrUpdateSatellite(vm.form).then(res => {
        const {
          data: {
            status
          }
        } = res
        if (status) {
          vm.isVisible = false
          vm.getData()
        }
      })
      // 卫星关联机器人
    },
    // 保存Tcp配置信息
    saveEditSaveTcpFun (params) {
      TcpServerModel.addOrUpdateTcpServe(params).then(res => {
        const {
          data: {
            status
          }
        } = res
        if (status) {
          vm.$message.success('配置成功!')
          vm.isVisible = false
        } else {
          vm.$message.error('配置失败!')
        }
      })
    },
    // 启用禁用
    onChangeStatus (status) {
      const satelliteIds = vm.satelliteIds
      if (satelliteIds.length < 1) {
        vm.$message.warning('请至少选择一项进行操作!')
        return
      }
      satelliteModel.toggleSatelliteStatus({
        satelliteIds,
        status
      }).then(res => {
        if (res.status) {
          vm.satelliteIds = ''
          vm.$message.success('成功')
          vm.cancelCurrentFun()
          vm.getData()
        }
      })
    },
    // 启用
    enableFun (params) {
      this.onChangeStatus(true)
    },
    // 禁用
    unEnableFun (params) {
      this.onChangeStatus(false)
    },
    changeFun (params) {
      const {
        status,
        id
      } = params
      vm.satelliteIds = id
      this.onChangeStatus(!status)
    },
    delFun () {
      const satelliteIds = vm.satelliteIds
      if (satelliteIds.length < 1) {
        this.$message.warning('请至少选择一项进行操作!')
        return
      }
      vm.$confirm('此操作将删除该卫星, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        satelliteModel.delSatellite({ satelliteIds }).then(res => {
          if (res.status) {
            vm.satelliteIds = ''
            vm.$message.success('成功')
            vm.cancelCurrentFun()
            vm.getData()
          }
        })
      }).catch(() => {
      })
    }
  }
}
</script>

<style>
.satellite-main {
  padding: 20px;
  background-color: #FFFFFF;
}
</style>
