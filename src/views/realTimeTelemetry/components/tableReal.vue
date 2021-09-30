<template>
  <div class="param-data-table__main-container">
    <!-- 指令搜索框 -->
    <div class="param-data-table__search-container">
      <p>参数查询</p>
      <el-input
        v-model="table.queryCondition"
        placeholder="请输入参数名称"
        size="small"
        @input="debounceQueryParamByName"
      />
    </div>

    <u-table
      :ref="'paramTable' + index"
      :border="false"
      :data-changes-scroll-top="false"
      :height="getTableHeight"
      :row-class-name="markErrorParam"
      :row-height="30"
      beautifyTable
      class="param-data-table__table"
      show-body-overflow="tooltip"
      size="mini"
      use-virtual
    >
      <u-table-column align="center" label="序号" type="index" width="60"/>
      <u-table-column
        align="center"
        label="参数代号"
        prop="paraCode"
        width="70"
      />
      <u-table-column
        align="center"
        label="参数名"
        min-width="100"
        prop="paraName"
      />
      <u-table-column
        align="center"
        label="源码值"
        prop="rawValue"
        width="80"
      />
      <u-table-column
        align="center"
        label="工程值"
        min-width="60"
        prop="paramValueDetail"
      />
      <u-table-column
        align="center"
        label="星上时间"
        prop="satelliteTime"
        width="135"
      />
      <u-table-column
        align="center"
        label="更新时间"
        prop="insertTime"
        width="135"
      />
      <u-table-column align="center" label="操作" width="180">
        <template slot-scope="{ row }">
          <div style="height: 30px;">
            <el-button
              v-if="!row.isSubscribed"
              type="text"
              @click="subscribeSingleParam(row)"
            >组订阅
            </el-button>
            <el-button v-else type="text" @click="unsubscribeSingleParam(row)"
            >取消订阅
            </el-button
            >
            <el-button type="text" @click="realCurve(row)">实时曲线</el-button>
          </div>
        </template>
      </u-table-column>
    </u-table>

    <el-dialog :visible.sync="dialogVisible" title="订阅设置" width="40%">
      <el-form :inline="true" :model="configForm">
        <el-form-item label="订阅组">
          <el-select v-model="configForm.id" placeholder="请选择订阅组">
            <template v-for="item in groupList">
              <el-option
                :key="item.id"
                :label="item.groupName"
                :value="item.id"
              ></el-option>
            </template>
          </el-select>
          <el-button
            style="margin-left: 15px"
            type="primary"
            @click="groupVisible = true"
          >新增分组
          </el-button
          >
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveConfig">确 定</el-button>
      </span>
    </el-dialog>

    <el-dialog :visible.sync="groupVisible" title="分组设置" width="40%">
      <el-input v-model="groupName" placeholder="输入分组名"></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button @click="groupVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveGroup">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex'
import store from 'store/store'
import globalFunction from 'utils/globalFunction'
import UserModel from 'api/sat-user/UserModel'
import { cloneDeep, uniq } from 'lodash'
import heightMinix from 'utils/heightMinix'

export default {
  props: ['tableData', 'index'],
  mixins: [heightMinix],
  data () {
    return {
      table: {
        queryCondition: '',
        data: [],
        height: 300,
        paramIdParamMap: {}, // key-paramId,value-data中的数据，建立索引
        updateTableDataIntervalId: null
      },
      websocket: {
        obj: null,
        heartBeatIntervalId: null,
        reconnectIntervalId: null
      }, // 订阅设置
      dialogVisible: false,
      params: null,
      configForm: {},
      groupVisible: false,
      groupName: null,
      groupList: [],
      // 保存第一次进入页面时默认选中的用户自定义分组
      defaultGroup: [],
      openNum: 0,
      deepData: []
    }
  },
  mounted () {
    // this.getData()
    // this.initParamTableHeight()
    this.initWS()
    this.updateTableData()
    this.setData()
  },
  beforeDestroy () {
    this.stopWSHeartBeat()
    this.stopWSReconnect()
    this.stopUpdateTableData()
  },
  methods: {
    // 查询用户订阅组信息及其下参数信息
    async getData () {
      const res = await UserModel.queryAllGroup()
      const {
        data: {
          status,
          info
        }
      } = res
      if (status) {
        const { satelliteId } = await this.$storageUtil.getSessionStorage(
          'selectedPackageNames'
        )
        let cloneSubscribedParamIds = cloneDeep(this.subscribedParamIds)
        let cloneSubscribedParamsMap = cloneDeep(this.subscribedParamsMap)
        const obj = {}
        Object.keys(info).forEach(v => {
          info[v].forEach(b => {
            if (b.params && b.params.length > 0) {
              if (v === satelliteId) {
                obj[b.groupName] = b.params
              }
              b.params.forEach(s => {
                if (v === satelliteId) {
                  let cloneParam = cloneDeep(s)
                  cloneSubscribedParamIds.push(s.id)
                  cloneSubscribedParamsMap[s.id] = cloneParam
                }
              })
            }
            // else {
            //   obj[b.groupName] = []
            // }
          })
        })
        // if (info[v] && info[v].length > 0) {
        //   info[v].params.forEach(s => {
        //     if (v === satelliteId) {
        //       let cloneParam = cloneDeep(s)
        //       cloneSubscribedParamIds.push(s.id)
        //       cloneSubscribedParamsMap[s.id] = cloneParam
        //       obj[v] = s.params
        //     }
        //   })
        // } else {
        //   obj[v] = []
        // }
        // uniq去重
        store.commit(
          'realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS',
          uniq(cloneSubscribedParamIds)
        )
        store.commit(
          'realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP',
          cloneSubscribedParamsMap
        )
        await store.dispatch('realTimeDisplay/setSubMerge', obj)
      }
    },
    async queryGroupList () {
      const { satelliteId } = await this.$storageUtil.getSessionStorage(
        'selectedPackageNames'
      )
      const subscribeGroup = { satelliteId }
      const res = await UserModel.queryGroupMsg(subscribeGroup)
      const {
        data: {
          status,
          info
        }
      } = res
      if (status) {
        let arr = []
        Object.keys(info).forEach(v => {
          arr = [...arr, ...info[v]]
        })
        this.groupList = arr
      }
    },
    recoverySelectedPackages () {
      let satellite = this.$storageUtil.getSessionStorage('satellite')
      let packageInfo = this.$storageUtil.getSessionStorage(
        'selectedPackageNames'
      )
      if (packageInfo && packageInfo.satelliteId === satellite?.id) {
        this.$EventBus.$emit(
          'setSelectedPackages',
          packageInfo.selectedPackageNames || []
        )
      } else {
        this.$EventBus.$emit('setSelectedPackages', [])
      }
    },
    /**
     * 对参数名称查询遥测参数函数做防抖处理
     */
    debounceQueryParamByName: globalFunction.debounce(function () {
      this.queryParamByCondition()
    }, 500),
    /**
     * 根据参数名称查询对应遥测参数
     */
    queryParamByCondition () {
      if (!this.table.queryCondition) {
        this.setParamTableData(this.deepData)
        this.changeWSSubscribedParam()
        this.buildParamIdParamMap()
        return
      }

      let resultParams = []
      // Object.values(this.packageNameBParamsMap).forEach(params => {
     // this.packageNameBParamsMap[this.tableData].forEach(params => {
        let searchResult = this.packageNameBParamsMap[this.tableData].filter(param => {
          return (
            param.paraName.indexOf(this.table.queryCondition) !== -1 ||
            param.paraCode.indexOf(this.table.queryCondition) !== -1
          )
        })
        if (searchResult) {
          resultParams = resultParams.concat(searchResult)
        }
      // })
      // this.table.data = resultParams
      this.setParamTableData(resultParams)
      this.changeWSSubscribedParam()
      this.buildParamIdParamMap()
    },
    /**
     * 标记paramTable中错误参数
     */
    markErrorParam (row) {
      if (this.table.data[row.rowIndex]?.errorFlag) {
        return 'error-param-row'
      }
    },
    /**
     * 初始化paramTable高度
     */
    initParamTableHeight () {
      this.$nextTick(() => {
        const searchContainerHeight = 80
        this.table.height =
          document.getElementsByClassName('param-data-table__main-container')[0]
            .clientHeight -
          searchContainerHeight -
          35 // 需要减去表头高度
      })
    },
    /**
     * 设置paramTable数据
     */
    setParamTableData (tableData) {
      if (tableData) {
        this.table.data = tableData
        this.$refs['paramTable' + this.index]?.reloadData(tableData)
      }
    },
    /**
     * table中expand change事件
     */
    onExpandChange (prop) {
      store.commit('realTimeDisplay/SET_CURRENT_EXPAND_PARAM', prop.row)
    },
    /**
     * 建立key-paramId,value-param对象的索引
     */
    buildParamIdParamMap () {
      this.table.data.forEach(param => {
        this.table.paramIdParamMap[param.id] = param
      })
    },
    /**
     * 初始化WebSocket
     */
    initWS () {
      if (this.websocket.obj) {
        this.websocket.obj.close()
        this.websocket.obj = undefined
      }
      const url = `${this.$var.config.enableSecureWSS ? 'wss' : 'ws'}://${
        this.$var.baseUrl.webSocket
      }/infoWebSocket/${this.$fun.getUUID()}`
      this.websocket.obj = new WebSocket(url)
      this.websocket.obj.onmessage = this.onWSMessage
      this.websocket.obj.onopen = this.onWSOpen
      this.websocket.obj.onerror = this.onWSError
      this.websocket.obj.onclose = this.onWSClose
    },
    /**
     * 连接建立之后执行回调函数
     */
    onWSOpen () {
      // this.recoverySelectedPackages()
      this.$toastUtil.showNotification(
        '提示',
        '与服务器连接成功，遥测数据显示正常！',
        'success',
        800
      )
      this.changeWSSubscribedParam()
      this.stopWSReconnect() // 断开重连
      this.startWSHeartBeat() // 开启心跳
    },
    /**
     * 连接建立失败重连
     */
    onWSError () {
      this.$toastUtil.showNotification(
        '错误',
        'WebSocket断开连接，遥测数据显示异常！'
      )
    },
    /**
     * 数据接收
     */
    onWSMessage (e) {
      this.handleWSMessage(e.data)
    },
    /**
     * 断开连接
     */
    onWSClose () {
      this.stopWSHeartBeat()
      this.startReconnectWS()
    },
    /**
     * 数据发送
     */
    sendWSMessage (Data) {
      this.websocket.obj.send(Data)
    },
    /**
     * 开始WebSocket与后端的长连接心跳
     */
    startWSHeartBeat () {
      this.websocket.heartBeatIntervalId = setInterval(() => {
        this.sendWSMessage(JSON.stringify({ type: 'heart' }))
      }, 3000)
    },
    /**
     * 停止WebSocket与后端的长连接心跳
     */
    stopWSHeartBeat () {
      if (this.websocket.heartBeatIntervalId) {
        clearInterval(this.websocket.heartBeatIntervalId)
        this.websocket.heartBeatIntervalId = null
      }
    },
    /**
     * 开始重连WebSocket
     */
    startReconnectWS () {
      this.stopWSReconnect()
      this.websocket.reconnectIntervalId = setInterval(() => {
        this.initWS()
      }, 3000)
    },
    /**
     * 停止WebSocket重连
     */
    stopWSReconnect () {
      if (this.websocket.reconnectIntervalId) {
        clearInterval(this.websocket.reconnectIntervalId)
        this.websocket.reconnectIntervalId = null
      }
    },
    /**
     * 处理WebSocket接收到的数据
     */
    handleWSMessage (data) {
      data = this.$objectUtil.isJsonString(data)
      if (!data) {
        return
      }
      let paramIdParamMap = this.table.paramIdParamMap
      let paramId = data.paramId
      paramIdParamMap[paramId].rawValue = data.rawValue
      paramIdParamMap[paramId].paramValueDetail = data.paramValueDetail
      paramIdParamMap[paramId].satelliteTime = data.satelliteTime
      paramIdParamMap[paramId].insertTime = data.insertTime
      paramIdParamMap[paramId].paramValue = data.paramValue

      /* 判断当前参数是否被订阅 */
      if (this.subscribedParamIds.indexOf(paramId) !== -1) {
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
    changeWSSubscribedParam () {
      if (!this.table.data) return
      let params = this.$objectUtil.deepClone(this.table.data)
      /* 清除原有订阅参数 */
      let clearKey = {
        type: 'param',
        params: '',
        clearParams: true
      }
      this.sendWSMessage(JSON.stringify(clearKey))

      /* 参数拆分 */
      let smallGroup = this.$arrayUtil.splitToFixedLength(params, 200)
      smallGroup.forEach(params => {
        let paramIds = params
          .map(param => {
            return param.id
          })
          .join(',')

        let subscribeKey = {
          type: 'param',
          params: paramIds,
          clearParams: false
        }
        this.sendWSMessage(JSON.stringify(subscribeKey))
      })
    },
    /**
     * 定时批量更新表格数据
     */
    updateTableData () {
      this.table.updateTableDataIntervalId = setInterval(() => {
        this.setParamTableData(this.table.data)
      }, 330)
    },
    /**
     * 停止更新表格数据
     */
    stopUpdateTableData () {
      clearInterval(this.table.updateTableDataIntervalId)
      this.table.updateTableDataIntervalId = null
    },
    /**
     * 订阅配置
     * */
    async saveConfig () {
      if (!this.configForm.id) {
        this.$message.warning('必须选择分组')
        return
      }
      const param = this.params
      /* 加入订阅队列中 */
      let cloneSubscribedParamIds = this.$objectUtil.deepClone(
        this.subscribedParamIds
      )
      let cloneSubscribedParamsMap = this.$objectUtil.deepClone(
        this.subscribedParamsMap
      )

      let cloneParam = this.$objectUtil.deepClone(param)
      cloneSubscribedParamIds.push(param.id)
      cloneSubscribedParamsMap[param.id] = cloneParam
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS',
        uniq(cloneSubscribedParamIds)
      )
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP',
        cloneSubscribedParamsMap
      )
      const { satelliteId } = this.$storageUtil.getSessionStorage(
        'selectedPackageNames'
      )
      this.configForm.paramIds = [param.id]
      this.configForm.satelliteId = satelliteId
      const res = await UserModel.saveOrUpdateGroup(this.configForm)
      const {
        data: { status }
      } = res
      if (status) {
        this.$set(this.params, 'isSubscribed', true)
        this.$message.success('新增成功')
        await this.changeStatus(this.params, true)
        this.dialogVisible = false
        const name = this.groupList.find(v => v.id === this.configForm.id)
          ?.groupName
        let packageInfo = this.$storageUtil.getSessionStorage(
          'selectedPackageNames'
        )
        if (name) {
          const index = packageInfo.selectedPackageNames.findIndex(
            v => v === name
          )
          if (index === -1) {
            packageInfo.selectedPackageNames.push(name)
            this.$storageUtil.setSessionStorage(
              'selectedPackageNames',
              packageInfo
            )
            this.$EventBus.$emit(
              'setSelectedPackages',
              packageInfo.selectedPackageNames
            )
          }
        }
        await this.getData()
      } else {
        this.$message.error('新增失败')
      }
    }, // 保存分组
    async saveGroup () {
      const { satelliteId } = await this.$storageUtil.getSessionStorage(
        'selectedPackageNames'
      )
      const form = {
        groupName: this.groupName,
        satelliteId
      }
      const res = await UserModel.saveOrUpdateGroup(form)
      const {
        data: { status }
      } = res
      if (status) {
        this.$message.success('新增成功')
        await this.queryGroupList()
        this.groupVisible = false
      } else {
        this.$message.error('新增失败')
      }
    },
    /**
     * 订阅单个遥测参数
     */
    subscribeSingleParam (param) {
      this.queryGroupList()
      this.params = param
      this.configForm = {}
      this.dialogVisible = true
    },
    /**
     * 取消订阅单个遥测参数
     */
    async unsubscribeSingleParam (param) {
      let cloneSubscribedParamIds = this.$objectUtil.deepClone(
        this.subscribedParamIds
      )
      let cloneSubscribedParamsMap = this.$objectUtil.deepClone(
        this.subscribedParamsMap
      )
      this.$set(param, 'isSubscribed', false)
      let index = cloneSubscribedParamIds.findIndex(item => {
        return item === param.id
      })
      cloneSubscribedParamIds.splice(index, 1)
      // 删除订阅
      const res = await UserModel.unSubParam(param.id)
      const {
        data: { status }
      } = res
      if (status) {
        this.$message.success('删除成功')
      } else {
        this.$message.error('删除失败')
      }
      delete cloneSubscribedParamsMap[param.id]
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS',
        cloneSubscribedParamIds
      )
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP',
        cloneSubscribedParamsMap
      )
      await this.changeStatus(param, false)
      await this.getData()
    },
    // 修改订阅后本地状态
    changeStatus (param, status) {
      const obj = this.packageNameBParamsMap
      const {
        packageName = null,
        id
      } = param
      Object.keys(obj).forEach(v => {
        if (v === packageName) {
          obj[v].forEach(v => {
            if (v.id === id) {
              v.isSubscribed = status
            }
          })
        }
      })
    },
    /**
     * 页面显示参数变更时，恢复已订阅参数状态（将其 订阅->取消订阅）
     */
    resumeSubscribedSingleParam () {
      Object.keys(this.table.paramIdParamMap).forEach(item => {
        this.table.paramIdParamMap[item].isSubscribed = true
      })
    },
    setData () {
      const data = this.packageNameBParamsMap[this.tableData]
      if (this.tableData?.length >= 1 && data) {
        this.table.data = data
        this.deepData = cloneDeep(data)
        this.setParamTableData(data)
      }
    },
    // 实时曲线
    realCurve (row) {
      let cloneSubscribedParamsMap = cloneDeep(this.subscribedParamsMap)
      const {
        packageName,
        id
      } = row
      const arr = [
        {
          name: id,
          title: packageName
        }
      ]
      cloneSubscribedParamsMap[id] = row
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP',
        cloneSubscribedParamsMap
      )
      const obj = {}
      obj[packageName] = [row]
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED',
        obj
      )
      let cloneSubscribedParamIds = cloneDeep(this.subscribedParamIds)
      cloneSubscribedParamIds.push(id)
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS',
        uniq(cloneSubscribedParamIds)
      )
      store.dispatch('realTimeDisplay/setPageChartTabs', arr)
    }
  },
  computed: {
    ...mapState({
      // displayParams: state => state.realTimeDisplay.displayParams,
      packageNameBParamsMap: state =>
        state.realTimeDisplay.packageNameBParamsMap,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    }),
    ...mapGetters(['activeTab']),
    getTableHeight () {
      return this.innerHeight - 215
    }
  },
  watch: {
    // displayParams (newValue, oldValue) {
    //   let newParams = this.$objectUtil.deepClone(newValue)
    //   this.setParamTableData(newParams)
    //   this.changeWSSubscribedParam()
    //   this.buildParamIdParamMap()
    //   // this.resumeSubscribedSingleParam()
    // },
    tableData () {
      this.setData()
      // this.changeWSSubscribedParam()
      this.buildParamIdParamMap()
    },
    // 防止多页面同时更新数据
    activeTab () {
      if (this.activeTab.toString() !== this.index.toString()) {
        console.log('换页了')
        this.stopWSHeartBeat()
        this.stopWSReconnect()
        this.stopUpdateTableData()
      } else {
        console.log('更新')
        this.initWS()
        this.updateTableData()
        // this.setData()
      }
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss">
.param-data-table__main-container {
  background: #FFFFFF;
  .param-data-table {
    /* 搜索框 */
    &__search-container {
      display: flex;
      justify-content: flex-start;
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

      & > .el-input {
        width: 61.8%;
        font-size: 13px;
      }
    }

    /* 表格 */
    &__table {
      width: 100%;
      /* 选中栏样式 */
      .el-table__body tr.current-row > td {
        background: #ebeef5 !important;
      }

      /* row warning样式 */
      .el-table .error-param-row td {
        background: #ffb2b2 !important;
      }
    }
  }
}
</style>
