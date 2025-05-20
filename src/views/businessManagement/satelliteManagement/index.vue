<template>
  <div class="satellite-main">
    <div v-show="!isAddOrEdit">
      <condition-bar :options="options" @sonEvent="sonEvent" />
      <SatelliteTable
        ref="satelliteTableRef"
        :loading="isLoading"
        :options="options"
        @sonEvent="sonEvent"
      />
    </div>
    <add-or-edit-satellite
      @backToList="backToList"
      v-show="isAddOrEdit"
      :isAddOrEdit="isAddOrEdit"
      :userList="userList"
      :userMaps="userMaps"
      :form="form"
      :option="option"
      :options="options"
      :providerOptions="providerOptions"
      :robot-data="robotData"
      :satelliteId="satelliteId"
      :station-options="stationOptions"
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
    <TleDetailsDialog ref="tleDetailsDialogRef" />
    <RaanConfigList ref="raanConfigListRef" :satelliteCascader="satelliteCascader" />
    <MeanOrbitList ref="meanOrbitListRef" :satelliteCascader="satelliteCascader" />
    <MeanOrbitChart ref="meanOrbitChartRef" />
    <RelativeRelation ref="relativeRelationRef" :satelliteCascader="satelliteCascader" />
  </div>
</template>

<script>
import SatelliteModal from './components/Modal'
import SatelliteTable from './components/Table'
import ConditionBar from './components/ConditionBar'
import AddOrEditSatellite from './components/AddOrEditSatellite'
import satelliteModel from 'api/sat-basic/SatelliteModel'
// 获取地面站
import StationModel from 'api/sat-basic/StationModel'
import { cloneDeep } from 'lodash'
import monitor from 'api/sat-basic/monitor'
import TleDetailsDialog from './components/TleDetailsDialog'
import MeanOrbitList from './components/MeanOrbitList'
import MeanOrbitChart from './components/MeanOrbitChart'
import RelativeRelation from './components/RelativeRelation'
import RaanConfigList from './components/RaanConfigList'
let vm
export default {
  name: 'index',
  components: {
    SatelliteModal,
    SatelliteTable,
    ConditionBar,
    AddOrEditSatellite,
    TleDetailsDialog,
    RaanConfigList,
    MeanOrbitList,
    MeanOrbitChart,
    RelativeRelation,
  },
  created() {
    vm = this
  },
  mounted() {
    Promise.all([
      satelliteModel.getConstellationList(),
      StationModel.getStationList({}),
      StationModel.getProviderList(),
    ]).then((res) => {
      if (res[0].data.status) {
        const {
          data: { info },
        } = res[0]
        vm.options = info
      }
      if (res[1].data.status) {
        const {
          data: { info },
        } = res[1]
        info.forEach((v) => {
          if (!v.status) {
            v.disabled = true
          }
        })
        vm.stationOptions = info
      }
      if (res[2].data.info) {
        const {
          data: { info },
        } = res[2]
        vm.providerOptions = info
      }
    })

    vm.getData()

    this.getUserAll()

    this.$EventBus.$on('getRobotDetail', (id) => {
      this.getRobotDetail(id)
    })

    this.$EventBus.$on('getData', async (form) => {
      await vm.getData(vm.query)
      if (form.id) {
        this.form = vm.tableData.find((row) => row.id == form.id)
      } else {
        this.form = form
      }
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('getRobotDetail')
    this.$EventBus.$off('getData')
  },
  data() {
    return {
      isAddOrEdit: false,
      isVisible: false,
      query: {
        constellationId: '',
        cnName: '',
      },
      options: [],
      providerOptions: [],
      // 用户操作 true为新增 false为编辑
      option: true,
      isLoading: false,
      tableData: [],
      satelliteCascader: [],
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
        // 关闭对话框
        close: 'closeDialogFun',
        // 禁用
        unEnable: 'unEnableFun',
        // 查询
        query: 'getData',
        queryBySatelliteName: 'queryBySatelliteNameFun',
        // 修改
        edit: 'getSatelliteDetail',
        // 保存
        saveSatellite: 'saveEditSaveSatelliteFun',
        change: 'changeFun',
        // 获取选中的机器人
        satelliteAsRobot: 'satelliteAsRobotFun',
        getRobot: 'getRobotDetail',
        // 查看TLE
        TLE: 'getTLEDetail',
        // 平根轨道列表
        meanOrbitList: 'getMeanOrbitList',
        // 平根轨道图
        OrbitChart: 'getOrbitChart',
        // 星间相对关系图
        relativeRelation: 'getRelativeRelation',
        // 卫星构型配置列表
        raanConfigList: 'getRaanConfigList',
      },
      // 选中卫星ID
      satelliteIds: '',
      satelliteId: '',
      userList: [],
      userMaps: {},
    }
  },
  methods: {
    async getData(params) {
      vm.isLoading = true
      const res = await satelliteModel.getSatelliteList({
        constellationId: params?.constellationId || '',
        cnName: '', // 名称根据前端过滤，这里写死
      })
      if (res.data.status) {
        vm.tableData = await this.processTableData(res.data.info)
        if (!params?.constellationId) {
          vm.satelliteCascader = this.processCascader(res.data.info)
        }
        vm.$refs.satelliteTableRef.$refs.satelliteTable.reloadData(
          vm.filterTableByCnname(vm.tableData, params?.cnName)
        )
      }
      if (params) {
        vm.query = { ...params }
      }
      vm.isLoading = false
    },
    async processTableData(tableData) {
      if (this.options.length === 0) {
        await this.$threadUtil.sleep(200)
        return this.processTableData(tableData)
      }
      tableData.forEach((e) => {
        if (e.launchTime) {
          const now = new Date() // 获取当前时间
          const targetDate = new Date(e.launchTime) // 指定时间
          const formattedYearDiff = (now - targetDate) / (1000 * 60 * 60 * 24 * 365.25)
          e.onOrbitDuration = formattedYearDiff.toFixed(2)
        }
        e.constellationName = this.options.find(
          (v) => v.id === e.constellationId
        ).constellationName
      })

      // 先按星座ID排序，再按卫星名称排序
      tableData.sort((a, b) => {
        // 首先按星座ID排序
        if (a.constellationId !== b.constellationId) {
          return a.constellationId.localeCompare(b.constellationId)
        }
        // 如果星座ID相同，则按卫星名称排序
        return a.cnName.localeCompare(b.cnName)
      })

      return tableData
    },
    processCascader(tableData) {
      const cascader = []
      tableData.forEach((e) => {
        const constellation = cascader.find((v) => v.value === e.constellationId)
        if (!constellation) {
          cascader.push({
            value: e.constellationId,
            label: e.constellationName,
            children: [
              {
                value: e.id,
                label: e.cnName,
              },
            ],
          })
        } else {
          constellation.children.push({
            value: e.id,
            label: e.cnName,
          })
        }
      })
      cascader.forEach((e) => {
        if (e.children) {
          // 对e.children的元素进行排序
          e.children.sort((a, b) => {
            return a.label.localeCompare(b.label)
          })
        }
      })
      return cascader
    },
    /**
     * 通过卫星名前端过滤表格
     */
    queryBySatelliteNameFun(params) {
      if (params) {
        vm.query = { ...params }
      }
      vm.$refs.satelliteTableRef.$refs.satelliteTable.reloadData(
        vm.filterTableByCnname(vm.tableData, params.cnName)
      )
    },
    // 通过卫星名过滤table
    filterTableByCnname(tableList, cnname) {
      if (!cnname) {
        return tableList
      } else {
        return tableList.filter((item) => {
          // 字母变大写
          return item.cnName.toUpperCase().includes(cnname.toUpperCase())
        })
      }
    },
    sonEvent(event, params) {
      // 触发对应事件
      try {
        vm[vm.eventList[event]](params)
      } catch (err) {
        console.error('该事件不存在')
      }
    },
    addFun() {
      vm.option = true
      vm.form = {}
      this.satelliteId = null
      this.getRobotDetail(null)
    },
    // 同步选项
    changeNumericFun({ index, ids }) {
      vm.satelliteIds = ids
      this.checkNum = index
    },
    getSatelliteDetail(params) {
      console.log('卫星详情', params)
      vm.form = cloneDeep(params)
      vm.robotData = []
      vm.option = false
      const { id } = params
      this.satelliteId = id
      this.getRobotDetail(id)
    },
    // 获取卫星下属钉钉机器人
    getRobotDetail(satelliteId) {
      vm.isLoading = true
      satelliteModel
        .getSatelliteRobotInfo({ satelliteId })
        .then((res) => {
          const {
            data: { info },
          } = res
          if (res.status === 200) {
            vm.robotData = info
            vm.isAddOrEdit = true
          }
        })
        .finally(() => {
          // vm.isVisible = true
          vm.isLoading = false
        })
    },
    getTLEDetail(params) {
      vm.$refs.tleDetailsDialogRef.openDialog(params.id)
    },
    getMeanOrbitList() {
      vm.$refs.meanOrbitListRef.openDialog()
    },
    getOrbitChart(params) {
      vm.$refs.meanOrbitChartRef.openDialog(params.id)
    },
    getRelativeRelation() {
      vm.$refs.relativeRelationRef.openDialog()
    },
    getRaanConfigList() {
      vm.$refs.raanConfigListRef.openDialog()
    },
    satelliteAsRobotFun(params = []) {
      vm.robotIdList = params
    },
    // 保存基本配置信息
    saveEditSaveSatelliteFun() {
      // 新增或修改
      satelliteModel.addOrUpdateSatellite(vm.form).then((res) => {
        const {
          data: { status },
        } = res
        if (status) {
          vm.isVisible = false
          vm.getData()
        }
      })
      // 卫星关联机器人
    },
    // 启用禁用
    onChangeStatus(status) {
      const satelliteIds = vm.satelliteIds
      if (satelliteIds.length < 1) {
        vm.$message.warning('请至少选择一项进行操作!')
        return
      }
      satelliteModel
        .toggleSatelliteStatus({
          satelliteIds,
          status,
        })
        .then((res) => {
          if (res.status) {
            vm.satelliteIds = ''
            vm.$message.success('状态修改成功')
            vm.getData(vm.query)
          }
        })
    },
    // 启用
    enableFun(params) {
      this.onChangeStatus(true)
    },
    //关闭对话框
    closeDialogFun() {
      vm.isVisible = false
    },
    // 禁用
    unEnableFun(params) {
      this.onChangeStatus(false)
    },
    changeFun(params) {
      const { status, id } = params
      vm.satelliteIds = id
      this.onChangeStatus(!status)
    },
    delFun() {
      const satelliteIds = vm.satelliteIds
      if (satelliteIds.length < 1) {
        this.$message.warning('请至少选择一项进行操作!')
        return
      }
      vm.$confirm('此操作将删除该卫星, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() => {
          satelliteModel.delSatellite({ satelliteIds }).then((res) => {
            if (res.status) {
              vm.satelliteIds = ''
              vm.$message.success('成功')
              vm.getData()
            }
          })
        })
        .catch(() => {})
    },
    changeLayoutFun(params) {
      const { status } = params
      vm.form = {}
      vm.robotData = []
      this.isAddOrEdit = status
    },
    backToList() {
      this.isAddOrEdit = false
    },
    /* 获取用户列表 */
    async getUserAll() {
      const res = await monitor.getAllUser()
      if (res.data.status) {
        this.userMaps = res.data.info
        let userList = []
        Object.keys(res.data.info).forEach((key) => {
          userList.push({
            label: res.data.info[key],
            value: key,
          })
        })
        this.userList = userList
      }
    },
  },
}
</script>

<style lang="scss">
.satellite-main {
  background-color: #ffffff;
}
</style>
