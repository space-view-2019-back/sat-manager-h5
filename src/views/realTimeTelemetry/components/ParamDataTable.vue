<template>
  <div class="main-container">
    <!-- 指令搜索框 -->
    <div class="search-container">
      <div class="frequency-band" v-if="satellite?.constellation == '微厘星座'">
        <p>频段选择</p>
        <el-select
          v-model="frequencyBand"
          placeholder="请选择"
          size="small"
          style="width: 110px; margin-right: 30px"
          clearable
        >
          <el-option
            v-for="(item, index) in [
              { label: '全部', value: '' },
              { label: 'S频道', value: '01' },
              { label: 'X频道', value: '06' },
            ]"
            :key="index"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>

      <p>参数查询</p>
      <el-select
        size="small"
        v-model="packageType"
        :disabled="isCrossPackageQuery"
        style="width: 110px"
        @change="debounceQueryByCondition"
      >
        <el-option
          v-for="item in queryPackageTypes"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-input
        size="small"
        clearable
        v-model="table.queryCondition"
        placeholder="请输入参数代号/名称"
        @input="debounceQueryByCondition"
      />
    </div>

    <!-- 实时遥测Table -->
    <u-table
      ref="paramDataTable"
      v-loading="tableLoading"
      :border="false"
      :data-changes-scroll-top="false"
      :height="getTableHeight"
      :row-class-name="markErrorParam"
      :row-height="30"
      beautifyTable
      class="table"
      show-body-overflow="tooltip"
      size="mini"
      use-virtual
    >
      <u-table-column align="center" label="序号" type="index" width="60" />
      <u-table-column align="center" label="参数代号" prop="paraCode" width="70" />
      <u-table-column align="center" label="参数名" min-width="100" prop="paraName" />
      <u-table-column align="center" label="源码值" prop="rawValue" width="100" />
      <u-table-column
        align="center"
        label="工程值"
        min-width="100"
        prop="paramValueDetail"
      />
      <u-table-column align="center" label="星上时间" prop="satelliteTime" width="165" />
      <u-table-column align="center" label="更新时间" prop="insertTime" width="165" />
      <u-table-column align="center" label="操作" width="180">
        <template slot-scope="{ row }">
          <div style="height: 30px">
            <el-button
              v-if="row.type === 1 || row.type === 2"
              type="text"
              @click="subscribeParam(row)"
            >
              组订阅
            </el-button>
            <el-button v-else type="text" @click="unsubscribeParam(row)">
              取消订阅
            </el-button>
            <el-button v-if="row.type !== 3" type="text" @click="openCurveDialog(row)">
              实时曲线
            </el-button>
          </div>
        </template>
      </u-table-column>
    </u-table>

    <!-- 参数组订阅Dialog -->
    <el-dialog :visible.sync="subscribe.isVisible" title="订阅设置" width="40%">
      <el-form :inline="true">
        <el-form-item label="订阅组">
          <el-select
            v-model="subscribe.config.id"
            v-loading="loading"
            multiple
            placeholder="请选择订阅组"
          >
            <template v-for="item in subscribeGroupAdd.groupOptions">
              <el-option :key="item.id" :label="item.groupName" :value="item.id" />
            </template>
          </el-select>
          <el-button
            style="margin-left: 15px"
            type="primary"
            @click="subscribeGroupAdd.isVisible = true"
          >
            新增分组
          </el-button>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="subscribe.isVisible = false">取 消</el-button>
        <el-button type="primary" @click="addToSubscribe">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 组订阅——新增分组 -->
    <el-dialog :visible.sync="subscribeGroupAdd.isVisible" title="分组设置" width="40%">
      <el-input v-model.trim="subscribeGroupAdd.name" placeholder="输入分组名"></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button @click="subscribeGroupAdd.isVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveGroup">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 实时曲线Dialog -->
    <el-dialog :visible.sync="curve.isVisible" title="曲线分组显示" width="40%">
      <el-form :inline="true">
        <el-form-item label="分组">
          <el-select
            v-model="curve.selectedGroup"
            placeholder="请选择分组"
            value-key="label"
          >
            <template v-for="item in curveGroupOptions">
              <el-option :key="item.id" :label="item.label" :value="item" />
            </template>
          </el-select>
          <el-button
            style="margin-left: 15px"
            type="primary"
            @click="subscribeGroupAdd.isVisible = true"
          >
            新增分组
          </el-button>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="curve.isVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveCurve">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import store from 'store/store'
import { cloneDeep, uniq } from 'lodash'
import { mapGetters, mapState } from 'vuex'
import globalFunction from 'utils/globalFunction'
import UserModel from 'api/sat-basic/UserModel'
import heightMinix from 'utils/heightMinix'
import ParamDataModel from 'api/sat-telemetry/ParamDataModel'
import SatTelemetryConsumer from 'api/sat-telemetry-consumer'

export default {
  mixins: [heightMinix],
  props: ['currentPackageName', 'tableId', 'defaultPageHeight'],
  data() {
    return {
      loading: false,
      tableLoading: false,
      packageType: '包内查询',
      queryPackageTypes: [
        {
          value: '包内查询',
          label: '包内查询',
        },
        {
          value: '跨包查询',
          label: '跨包查询',
        },
      ],
      table: {
        queryCondition: '',
        data: [],
        paramIdParamMap: {}, // key-paramId,value-data中的数据，建立索引
        updateTableDataIntervalId: null,
      },
      /* 组订阅相关 */
      subscribe: {
        isVisible: false,
        currentRow: null,
        config: {},
      },
      /* 组订阅——新增分组相关 */
      subscribeGroupAdd: {
        isVisible: false,
        name: null,
        groupOptions: [], // 已有的订阅组
      },
      /* 实时曲线相关 */
      curve: {
        isVisible: false,
        selectedGroup: {
          id: 0,
          label: '默认为当前分组',
        },
        currentRow: null,
      },
      /* 频段选择 */
      frequencyBand: '-1',
      /* table初始值备份 */
      tableDataBackup: [],
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      packageNameBParamsMap: (state) => state.realTimeDisplay.packageNameBParamsMap,
      subscribedParamIds: (state) => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: (state) => state.realTimeDisplay.subscribedParamsMap,
      selectedPkgNamesInTab: (state) => state.realTimeDisplay.selectedPkgNamesInTab,
      curveGroupOptions: (state) => state.realTimeDisplay.curveGroupOptions,
    }),
    ...mapGetters(['activeTab', 'pageNameChartTabs', 'subscribedUserConfig', 'pkgArr']),
    getTableHeight() {
      return this.innerHeight - (215 + this.defaultPageHeight)
    },
    /**
     * 判断是否是跨包查询
     */
    isCrossPackageQuery() {
      if (
        this.pkgArr.find((i) => i.type && i.type == 'crossPkg' && this.tableId == i.name)
      ) {
        this.packageType = '跨包查询'
        this.table.queryCondition = this.currentPackageName.split('跨包查询-')[1]
        this.queryAuthedParamInfo()
        return true
      }
    },
  },
  mounted() {
    this.setFrequencyBand()
    this.initParamTableData()
    this.buildParamIdParamMap()
    this.updateTableData()
    if (!this.isCrossPackageQuery) {
      this.$EventBus.$emit('changeWssData')
    }
    this.$EventBus.$on('reconnectSocket', this.changeWSSubscribedParam)
  },
  beforeDestroy() {
    this.stopUpdateTableData()
    this.$EventBus.$off('reconnectSocket')
  },
  methods: {
    /**
     * 查询用户订阅组信息及其下参数信息
     */
    async getUserSubscribeData() {
      /* 查询所有的订阅组信息 */
      const promise = await UserModel.querySubscribeParamGroup()
      if (!promise.data.status || !promise.data.info) return
      const satelliteId = this.satellite.id
      let subscribedParamIds = []
      let subscribedParamsMap = {}
      let satGroupInfo = promise.data.info
      Object.keys(satGroupInfo).forEach((satId) => {
        satGroupInfo[satId].forEach((groupInfo) => {
          if (groupInfo.params && groupInfo.params.length > 0) {
            groupInfo.params.forEach((param) => {
              if (satId === satelliteId) {
                let cloneParam = cloneDeep(param)
                subscribedParamIds.push(param.id)
                subscribedParamsMap[param.id] = cloneParam
              }
            })
          }
        })
      })
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS', uniq(subscribedParamIds))
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', subscribedParamsMap)
    },
    async queryGroupList(param) {
      this.loading = true
      const satelliteId = this.satellite.id
      const paramId = param.id
      const subscribeGroup = { satelliteId, paramId }
      const res = await UserModel.querySubscribeGroup(subscribeGroup)
      const {
        data: { status, info },
      } = res
      this.loading = false
      if (status) {
        this.$set(this.subscribe.config, 'id', [])
        info.forEach((e) => {
          if (e.subscribe) {
            this.subscribe.config.id.push(e.id)
          }
        })
        this.subscribeGroupAdd.groupOptions = info
      }
    },
    /**
     * 对参数名称查询遥测参数函数做防抖处理
     */
    debounceQueryByCondition: globalFunction.debounce(function () {
      if (this.packageType === '跨包查询') {
        this.$emit(
          'setCrossPkgParam',
          this.table.queryCondition,
          this.isCrossPackageQuery
        )
        return
      }
      this.queryParamByCondition()
    }, 500),

    /**
     * 跨包查询
     */
    async queryAuthedParamInfo() {
      this.timer = null
      clearTimeout(this.timer)
      this.timer = setTimeout(async () => {
        if (!this.table.queryCondition) return
        const query = {
          paramInfo: this.table.queryCondition.toUpperCase(),
          satelliteId: this.satellite.id,
        }
        this.tableLoading = true
        const res = await ParamDataModel.queryAuthedParamInfo(query)
        this.setParamTableData(res.data.info, 'crossPkg')
        this.crossPkgParamInfo = res.data.info
        this.changeWSSubscribedParam()
        this.tableLoading = false
      }, 300)
      return
    },
    /**
     * 根据参数名称查询对应遥测参数
     */
    queryParamByCondition() {
      let queryCondition = this.table.queryCondition.toUpperCase()
      if (!queryCondition) {
        this.setParamTableData(this.tableDataBackup)
        this.changeWSSubscribedParam()
        this.buildParamIdParamMap()
        return
      }

      let resultParams = this.packageNameBParamsMap[this.currentPackageName].filter(
        (param) =>
          param.paraName.includes(queryCondition) ||
          param.paraCode.includes(queryCondition)
      )
      this.setParamTableData(resultParams)
      this.changeWSSubscribedParam()
      this.buildParamIdParamMap()
    },
    /**
     * 标记paramTable中错误参数
     */
    markErrorParam(row) {
      if (this.table.data[row.rowIndex]?.errorFlag) {
        return 'error-param-row'
      }
    },
    /**
     * 设置paramTable数据
     */
    setParamTableData(tableData, type) {
      if (this.isCrossPackageQuery && type != 'crossPkg') return
      if (tableData) {
        this.table.data = tableData
        this.$refs.paramDataTable?.reloadData(tableData)
      }
    },
    /**
     * 建立key-paramId,value-param对象的索引
     */
    buildParamIdParamMap() {
      /* build当前table参数Map */
      this.table.data.forEach((param) => {
        this.table.paramIdParamMap[param.id] = param
      })
    },
    setTableDataParams(data) {
      this.table.data.find((item) => {
        if (item.id === data.paramId) {
          item.rawValue = data.rawValue
          item.paramValueDetail = data.paramValueDetail
          item.satelliteTime = data.satelliteTime
          item.insertTime = data.insertTime
          item.paramValue = data.paramValue
          return true
        }
      })
      this.setParamTableData(this.table.data, 'crossPkg')
    },
    /**
     * 处理WebSocket接收到的数据
     */
    handleWSMessage(data) {
      if (this.isCrossPackageQuery) {
        this.setTableDataParams(data)
      }
      let paramIdParamMap = this.table.paramIdParamMap
      let paramId = data.paramId

      const isInParamMap = !!paramIdParamMap[paramId]
      const isInSubscribeMap = this.subscribedParamIds.includes(paramId)
      /* 如果收到数据的不在当前处理的索引Map和订阅参数中，直接返回 */
      if (!isInParamMap && !isInSubscribeMap) {
        return
      }

      /* 如果收到的数据不在当前页面，却在订阅的参数中 */
      if (!isInParamMap && isInSubscribeMap) {
        // 将订阅参数加入索引Map中
        paramIdParamMap[paramId] = this.subscribedParamsMap[paramId]
      }

      paramIdParamMap[paramId].rawValue = data.rawValue
      paramIdParamMap[paramId].paramValueDetail = data.paramValueDetail
      paramIdParamMap[paramId].satelliteTime = data.satelliteTime
      paramIdParamMap[paramId].insertTime = data.insertTime
      paramIdParamMap[paramId].paramValue = data.paramValue

      /* 更新已订阅参数数值 */
      if (isInSubscribeMap) {
        this.subscribedParamsMap[paramId] = paramIdParamMap[paramId]
        store.commit(
          'realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP',
          this.subscribedParamsMap
        )
      }
    },
    /**
     * 修改通过WebSocket订阅的参数，此方法一定要放在setParamTableData之后
     */
    changeWSSubscribedParam() {
      if (!this.table.data) return
      let params = this.$objectUtil.deepClone(this.table.data)
      let subscribedParams = Object.values(this.subscribedParamsMap).map((param) => param)
      params = params.concat(subscribedParams)

      /* 清除原有订阅参数 */
      let clearKey = {
        type: 'param',
        params: '',
        clearParams: true,
      }
      this.$emit('sendWSMessage', JSON.stringify(clearKey))

      /* 参数拆分 */
      let smallGroup = this.$arrayUtil.splitToFixedLength(params, 200)
      smallGroup.forEach((params) => {
        // check选择器触发的参数
        let paramIds = params
          .map((param) => {
            return param.id
          })
          .join(',')

        // 跨包参数
        if (this.isCrossPackageQuery) {
          paramIds = this.crossPkgParamInfo
            .map((param) => {
              return param.id
            })
            .join(',')
        }
        let subscribeKey = {
          type: 'param',
          params: paramIds,
          clearParams: false,
        }
        this.$emit('sendWSMessage', JSON.stringify(subscribeKey))
      })
    },
    /**
     * 定时批量更新表格数据
     */
    updateTableData() {
      if (!this.currentPackageName) return
      this.table.updateTableDataIntervalId = setInterval(() => {
        this.setParamTableData(this.table.data)
      }, 330)
    },
    /**
     * 停止更新表格数据
     */
    stopUpdateTableData() {
      clearInterval(this.table.updateTableDataIntervalId)
      this.table.updateTableDataIntervalId = null
    },
    /**
     * 订阅配置
     */
    async addToSubscribe() {
      const param = this.subscribe.currentRow
      const satelliteId = this.satellite.id
      this.subscribe.config.paramId = param.id
      this.subscribe.config.satelliteId = satelliteId
      let groupInfo = []
      this.subscribeGroupAdd.groupOptions.forEach((e) => {
        if (this.subscribe.config.id.includes(e.id)) {
          // id包含'-'时，为新增的组
          if (e.id.includes('-')) {
            groupInfo.push({ groupName: e.groupName })
          } else {
            groupInfo.push({ id: e.id, groupName: e.groupName })
          }
        }
      })
      this.subscribe.config.groupInfo = groupInfo
      /* paramId、satelliteId、groupInfo */
      const promise = await UserModel.saveOrUpdateGroup(this.subscribe.config)
      if (!promise.data.status) {
        this.$message.error('设置失败')
        return
      }
      this.$message.success('设置成功')
      this.subscribe.isVisible = false

      /* 如果新增的组没有勾选的话，设置为勾选 */
      const namesArr = []
      this.subscribeGroupAdd.groupOptions.forEach((e) => {
        if (this.subscribe.config.id.includes(e.id)) {
          namesArr.push(e.groupName)
        }
      })
      let packageInfo = this.$storageUtil.getLocalStorage('satIdSelectedPkgNameMap')[
        this.satellite.id
      ]
      let packageInfoUniq = uniq(packageInfo.concat(namesArr))
      let satIdSelectedPkgNameMap = this.$storageUtil.getLocalStorage(
        'satIdSelectedPkgNameMap'
      )
      satIdSelectedPkgNameMap[this.satellite.id] = packageInfoUniq
      this.$storageUtil.setLocalStorage(
        'satIdSelectedPkgNameMap',
        satIdSelectedPkgNameMap
      )
      this.$EventBus.$emit('refreshBParamsAndTabs', packageInfoUniq)
      // await this.getUserSubscribeData()
    },
    // 保存分组
    async saveGroup() {
      if (!this.subscribeGroupAdd.name) {
        this.$message.warning('请输入分组名称！')
        return
      }
      let addName = this.subscribeGroupAdd.name
      const index1 = this.curveGroupOptions.findIndex((v) => v.label === addName)
      const index2 = this.subscribeGroupAdd.groupOptions.findIndex(
        (v) => v.groupName === addName
      )
      let groupNameInPackageNameBParamsMap = this.packageNameBParamsMap[addName]
      if (index1 > -1 || index2 > -1 || groupNameInPackageNameBParamsMap) {
        this.$message.warning('该分组已存在，请重新输入分组名！')
        return
      }

      if (this.curve.isVisible) {
        const obj = {
          id: this.$fun.getUUID(),
          label: this.subscribeGroupAdd.name,
        }
        const data = cloneDeep(this.curveGroupOptions)
        store.commit('realTimeDisplay/SET_CURVE_GROUP_OPTIONS', [...data, obj])
        this.curve.selectedGroup = obj
        this.$message.success('新增成功')
        // const nameObj = {}
        // nameObj[this.subscribeGroupAdd.name] = []
        // await store.dispatch('realTimeDisplay/setSubMerge', nameObj)
        this.subscribeGroupAdd.isVisible = false
      } else {
        let groupName = this.subscribeGroupAdd.name
        let newGroup = {
          groupName,
          id: this.$fun.getUUID(),
          subscribe: false,
        }
        this.subscribeGroupAdd.groupOptions.push(newGroup)
        this.$message.success('新增成功')
        this.subscribeGroupAdd.isVisible = false
      }
    },
    /**
     * 订阅单个遥测参数
     */
    async subscribeParam(param) {
      this.queryGroupList(param)
      this.subscribe.currentRow = param
      this.subscribe.config = {}
      this.subscribe.isVisible = true
    },
    /**
     * 取消订阅单个遥测参数
     */
    async unsubscribeParam(param) {
      let currentPackageName = this.currentPackageName
      const res = await UserModel.cancelSubscribe(param.aliasId)
      const {
        data: { status },
      } = res
      if (status) {
        /* 这里采用前端先删除，避免后端数据更新较慢导致前端不刷新 */
        this.table.data.find((e, index) => {
          if (e.aliasId === param.aliasId) {
            this.table.data.splice(index, 1)
            return true
          }
        })
        /* 如果table.data为空时，关闭tab, 激活第一个*/
        if (this.table.data.length === 0) {
          let tabNamesArr = this.selectedPkgNamesInTab.filter((e) => {
            return e.title !== currentPackageName
          })
          store.commit('realTimeDisplay/SET_SELECTED_PKG_NAMES_IN_TAB', tabNamesArr)
          let pkgArr = this.pkgArr.filter((e) => {
            return e.title !== currentPackageName
          })
          store.commit('realTimeDisplay/SET_PKG_ARR', pkgArr)
          let activeTab = pkgArr[pkgArr.length - 1]
          this.$EventBus.$emit('refreshActive', activeTab)
        }
        /* 更新subscribedUserConfig */
        let subscribedUserConfig = {}
        Object.keys(this.subscribedUserConfig).forEach((key) => {
          let subscribedArr = this.subscribedUserConfig[key].filter((e) => {
            return e.id !== param.id
          })
          subscribedArr.length && (subscribedUserConfig[key] = subscribedArr)
        })
        /* 更新pageNameChartTabs */
        let tabNamesArr = Object.keys(subscribedUserConfig)
        let pageNameChartTabs = this.pageNameChartTabs.filter((e) => {
          return tabNamesArr.includes(e.title)
        })
        store.commit('realTimeDisplay/SET_PAGE_CHART_TABS', pageNameChartTabs)
        store.commit('realTimeDisplay/SET_CHART_CONFIG', subscribedUserConfig)
        this.$message.success('删除成功')
        this.$EventBus.$emit('refreshBParams')
        this.getUserSubscribeData()
      } else {
        this.$message.error('删除失败')
      }
    },
    initParamTableData() {
      const data = this.packageNameBParamsMap[this.currentPackageName]
      if (this.currentPackageName?.length >= 1 && data) {
        this.table.data = data
        this.tableDataBackup = cloneDeep(data)
      }
    },
    // 实时曲线
    openCurveDialog(row) {
      this.curve.currentRow = row
      this.subscribeGroupAdd.name = null
      this.curve.isVisible = true
    },
    // 分组显示曲线
    async saveCurve() {
      let row = cloneDeep(this.curve.currentRow)
      let packageName = null
      // 是否默认分组
      if (this.curve.selectedGroup.id !== 0) {
        const label = this.curve.selectedGroup.label
        packageName = label
      } else {
        packageName = this.currentPackageName
      }
      let cloneSubscribedParamsMap = cloneDeep(this.subscribedParamsMap)
      let id = this.$fun.getUUID()
      // let id = row.id
      const arr = [
        {
          name: id,
          title: packageName,
        },
      ]
      cloneSubscribedParamsMap[id] = row
      store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', cloneSubscribedParamsMap)
      const obj = {}
      obj[packageName] = [row]
      store.commit('realTimeDisplay/SET_SUBSCRIBED', obj)
      let cloneSubscribedParamIds = cloneDeep(this.subscribedParamIds)
      cloneSubscribedParamIds.push(id)
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS',
        uniq(cloneSubscribedParamIds)
      )
      await store.dispatch('realTimeDisplay/setPageChartTabs', arr)
      const data = cloneDeep(this.pageNameChartTabs)
      const viewItem = data.find((item) => item.title === packageName)
      this.$emit('viewChartTab', viewItem)
      this.curve.isVisible = false
    },
    // 更新微厘数推送渠道
    async updateAlnesPushChannel() {
      await SatTelemetryConsumer.updateAlnesPushChannel({
        pushChannel: this.frequencyBand,
        satelliteId: this.satellite.id,
      })
    },
    setFrequencyBand() {
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        const localFrequencyBand = localStorage.getItem('frequencyBand')
        // 优先使用内存的参数
        if (localFrequencyBand) {
          const localData = JSON.parse(localFrequencyBand)

          if (Object.keys(localData)?.includes(this.satellite?.id)) {
            // 判断参数是否一致
            if (localData[this.satellite?.id] == this.frequencyBand) {
              this.updateAlnesPushChannel()
            }
            this.$set(this, 'frequencyBand', localData[this.satellite?.id] || '')
          } else {
            // 判断参数是否一致
            if (this.satellite.pushChannel == this.frequencyBand) {
              this.updateAlnesPushChannel()
            }
            this.$set(this, 'frequencyBand', this.satellite.pushChannel || '')
          }
          return
        }
        // 使用卫星自带的参数
        // 判断参数是否一致
        if (this.satellite.pushChannel == this.frequencyBand) {
          this.updateAlnesPushChannel()
        }
        this.$set(this, 'frequencyBand', this.satellite.pushChannel || '')
      }, 300)
    },
  },
  watch: {
    frequencyBand() {
      const localFrequencyBand = localStorage.getItem('frequencyBand')
      if (localFrequencyBand) {
        if (this.satellite?.id) {
          const localData = JSON.parse(localFrequencyBand)
          localData[this.satellite.id] = this.frequencyBand
          localStorage.setItem('frequencyBand', JSON.stringify(localData))
        }
      } else {
        localStorage.setItem(
          'frequencyBand',
          JSON.stringify({
            [this.satellite.id]: this.frequencyBand,
          })
        )
      }

      this.updateAlnesPushChannel()
    },
    satellite() {
      this.setFrequencyBand()
    },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.main-container {
  background: #ffffff;

  /* 搜索框 */
  .search-container {
    display: flex;
    justify-content: center;
    padding-left: 20px;
    align-items: center;
    height: 60px;

    & > p {
      width: 60px;
      padding-right: 5px;
      font-size: 13px;
      font-weight: bold;
      color: #515a6e;
    }

    & > ::v-deep .el-input {
      width: 42%;
      font-size: 13px;
      input {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
      }
    }

    .el-select {
      :deep(input) {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
      }
    }

    .frequency-band .el-select {
      :deep(input) {
        border-top-right-radius: 0.25rem;
        border-bottom-right-radius: 0.25rem;
      }
    }

    .frequency-band {
      display: flex;
      align-items: center;

      & > p {
        width: 60px;
        padding-right: 5px;
        font-size: 13px;
        font-weight: bold;
        color: #515a6e;
      }
    }
  }

  /* 表格 */
  .table {
    width: 100%;
    /* 选中栏样式 */
    ::v-deep .el-table__body tr.current-row > td {
      background: #ebeef5 !important;
    }

    /* row warning样式 */
    ::v-deep .el-table .error-param-row td {
      background: #ffb2b2 !important;
    }
  }
}
</style>
