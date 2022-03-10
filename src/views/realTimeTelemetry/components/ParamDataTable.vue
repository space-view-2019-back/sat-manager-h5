<template>
  <div class="main-container">
    <!-- 指令搜索框 -->
    <div class="search-container">
      <p>参数查询</p>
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
      :border="false"
      :data-changes-scroll-top="false"
      :height="getTableHeight"
      :row-class-name="markErrorParam"
      :row-height="30"
      beautifyTable
      class="table"
      show-body-overflow="tooltip"
      size="mini"
      use-virtual>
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
        width="100"
      />
      <u-table-column
        align="center"
        label="工程值"
        min-width="100"
        prop="paramValueDetail"
      />
      <u-table-column
        align="center"
        label="星上时间"
        prop="satelliteTime"
        width="165"
      />
      <u-table-column
        align="center"
        label="更新时间"
        prop="insertTime"
        width="165"
      />
      <u-table-column align="center" label="操作" width="180">
        <template slot-scope="{ row }">
          <div style="height: 30px;">
            <el-button
              v-if="!row.isSubscribed"
              type="text"
              @click="subscribeParam(row)">
              组订阅
            </el-button>
            <el-button
              v-else
              type="text"
              @click="unsubscribeParam(row)">
              取消订阅
            </el-button>
            <el-button
              type="text"
              @click="openCurveDialog(row)">
              实时曲线
            </el-button>
          </div>
        </template>
      </u-table-column>
    </u-table>

    <!-- 组订阅Dialog -->
    <el-dialog :visible.sync="subscribe.isVisible" title="订阅设置" width="40%">
      <el-form :inline="true">
        <el-form-item label="订阅组">
          <el-select v-model="subscribe.config.id" placeholder="请选择订阅组">
            <template v-for="item in subscribeGroupAdd.groupOptions">
              <el-option
                :key="item.id"
                :label="item.groupName"
                :value="item.id"
              />
            </template>
          </el-select>
          <el-button
            style="margin-left: 15px"
            type="primary"
            @click="subscribeGroupAdd.isVisible = true">
            新增分组
          </el-button>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          @click="subscribe.isVisible = false">
          取 消
        </el-button>
        <el-button
          type="primary"
          @click="saveConfig">
          确 定
        </el-button>
      </span>
    </el-dialog>

    <!-- 组订阅——新增分组 -->
    <el-dialog :visible.sync="subscribeGroupAdd.isVisible" title="分组设置" width="40%">
      <el-input v-model="subscribeGroupAdd.name" placeholder="输入分组名"></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button
          @click="subscribeGroupAdd.isVisible = false">
          取 消
        </el-button>
        <el-button
          type="primary"
          @click="saveGroup">
          确 定
        </el-button>
      </span>
    </el-dialog>

    <!-- 实时曲线Dialog -->
    <el-dialog :visible.sync="curve.isVisible" title="曲线分组显示" width="40%">
      <el-form :inline="true">
        <el-form-item label="分组">
          <el-select
            v-model="curve.selectedGroup"
            placeholder="请选择分组"
            value-key="label">
            <template v-for="item in curve.groupOptions">
              <el-option
                :key="item.id"
                :label="item.label"
                :value="item"
              />
            </template>
          </el-select>
          <el-button
            style="margin-left: 15px"
            type="primary"
            @click="subscribeGroupAdd.isVisible = true">
            新增分组
          </el-button>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          @click="curve.isVisible = false">
          取 消
        </el-button>
        <el-button
          type="primary"
          @click="saveCurve">
          确 定
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import store from 'store/store'
import { cloneDeep, uniq } from 'lodash'
import { mapGetters, mapState } from 'vuex'
import globalFunction from 'utils/globalFunction'
import UserModel from 'api/sat-user/UserModel'
import heightMinix from 'utils/heightMinix'

export default {
  mixins: [heightMinix],
  props: ['currentPackageName', 'tableId', 'defaultPageHeight'],
  data () {
    return {
      table: {
        queryCondition: '',
        data: [],
        paramIdParamMap: {}, // key-paramId,value-data中的数据，建立索引
        updateTableDataIntervalId: null
      },
      /* 组订阅相关 */
      subscribe: {
        isVisible: false,
        currentRow: null,
        config: {}
      },
      /* 组订阅——新增分组相关 */
      subscribeGroupAdd: {
        isVisible: false,
        name: null,
        groupOptions: [] // 已有的订阅组
      },
      /* 实时曲线相关 */
      curve: {
        isVisible: false,
        groupOptions: [{
          id: 0,
          label: '默认为当前分组'
        }],
        selectedGroup: {
          id: 0,
          label: '默认为当前分组'
        },
        currentRow: null
      },
      /* table初始值备份 */
      tableDataBackup: []
    }
  },
  mounted () {
    this.initParamTableData()
    this.buildParamIdParamMap()
    this.updateTableData()
    this.$EventBus.$emit('changeWssData')
  },
  beforeDestroy () {
    this.stopUpdateTableData()
  },
  methods: {
    /**
     * 查询用户订阅组信息及其下参数信息
     */
    async getUserSubscribeData () {
      const promise = await UserModel.queryAllGroup()
      if (!promise.data.status) {
        return
      }

      const { satelliteId } = await this.$storageUtil.getSessionStorage(
        'selectedPackageNames'
      )
      let cloneSubscribedParamIds = cloneDeep(this.subscribedParamIds)
      let cloneSubscribedParamsMap = cloneDeep(this.subscribedParamsMap)

      let satGroupInfo = promise.data.info
      const groupNameParamsMap = {}
      Object.keys(satGroupInfo).forEach(satId => {
        satGroupInfo[satId].forEach(groupInfo => {
          if (groupInfo.params && groupInfo.params.length > 0) {
            if (satId === satelliteId) {
              groupNameParamsMap[groupInfo.groupName] = groupInfo.params
            }
            groupInfo.params.forEach(param => {
              if (satId === satelliteId) {
                let cloneParam = cloneDeep(param)
                cloneSubscribedParamIds.push(param.id)
                cloneSubscribedParamsMap[param.id] = cloneParam
              }
            })
          } else {
            groupNameParamsMap[groupInfo.groupName] = []
          }
        })
      })
      // uniq去重
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAM_IDS',
        uniq(cloneSubscribedParamIds)
      )
      store.commit(
        'realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP',
        cloneSubscribedParamsMap
      )
      await store.dispatch('realTimeDisplay/setSubMerge', groupNameParamsMap)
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
        this.subscribeGroupAdd.groupOptions = arr
      }
    },
    recoverySelectedPackages () {
      let satellite = this.$storageUtil.getSessionStorage('satellite')
      let packageInfo = this.$storageUtil.getSessionStorage(
        'selectedPackageNames'
      )
      if (packageInfo && packageInfo.satelliteId === satellite?.id) {
        this.$EventBus.$emit(
          'setSelectedPkgNames',
          packageInfo.selectedPackageNames || []
        )
      } else {
        this.$EventBus.$emit('setSelectedPkgNames', [])
      }
    },
    /**
     * 对参数名称查询遥测参数函数做防抖处理
     */
    debounceQueryByCondition: globalFunction.debounce(function () {
      this.queryParamByCondition()
    }, 500),
    /**
     * 根据参数名称查询对应遥测参数
     */
    queryParamByCondition () {
      let queryCondition = this.table.queryCondition.toUpperCase()
      if (!queryCondition) {
        this.setParamTableData(this.tableDataBackup)
        this.changeWSSubscribedParam()
        this.buildParamIdParamMap()
        return
      }

      let resultParams = this.packageNameBParamsMap[this.currentPackageName].filter(param =>
        param.paraName.includes(queryCondition) || param.paraCode.includes(queryCondition)
      )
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
     * 设置paramTable数据
     */
    setParamTableData (tableData) {
      if (tableData) {
        this.table.data = tableData
        this.$refs.paramDataTable?.reloadData(tableData)
      }
    },
    /**
     * 建立key-paramId,value-param对象的索引
     */
    buildParamIdParamMap () {
      /* build当前table参数Map */
      this.table.data.forEach(param => {
        this.table.paramIdParamMap[param.id] = param
      })
    },
    /**
     * 处理WebSocket接收到的数据
     */
    handleWSMessage (data) {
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
        store.commit('realTimeDisplay/SET_SUBSCRIBED_PARAMS_MAP', this.subscribedParamsMap)
      }
    },
    /**
     * 修改通过WebSocket订阅的参数，此方法一定要放在setParamTableData之后
     */
    changeWSSubscribedParam () {
      if (!this.table.data) return
      let params = this.$objectUtil.deepClone(this.table.data)
      let subscribedParams = Object.values(this.subscribedParamsMap).map(param => param)
      params = params.concat(subscribedParams)

      /* 清除原有订阅参数 */
      let clearKey = {
        type: 'param',
        params: '',
        clearParams: true
      }
      this.$emit('sendWSMessage', JSON.stringify(clearKey))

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
        this.$emit('sendWSMessage', JSON.stringify(subscribeKey))
      })
    },
    /**
     * 定时批量更新表格数据
     */
    updateTableData () {
      if (!this.currentPackageName) return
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
     */
    async saveConfig () {
      if (!this.subscribe.config.id) {
        this.$message.warning('必须选择分组')
        return
      }
      const param = this.subscribe.currentRow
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
      this.subscribe.config.paramIds = [param.id]
      this.subscribe.config.satelliteId = satelliteId
      const res = await UserModel.saveOrUpdateGroup(this.subscribe.config)
      const {
        data: { status }
      } = res
      if (status) {
        this.$set(this.subscribe.currentRow, 'isSubscribed', true)
        this.$message.success('新增成功')
        await this.changeStatus(this.subscribe.currentRow, true)
        this.subscribe.isVisible = false
        const name = this.subscribeGroupAdd.groupOptions.find(v => v.id === this.subscribe.config.id)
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
              'setSelectedPkgNames',
              packageInfo.selectedPackageNames
            )
          }
        }
        await this.getUserSubscribeData()
      } else {
        this.$message.error('新增失败')
      }
    }, // 保存分组
    async saveGroup () {
      if (this.curve.isVisible) {
        if (!this.subscribeGroupAdd.name) {
          this.$message.warning('请输入分组名称！')
          return
        }
        const index = this.curve.groupOptions.findIndex(v => v.label === this.subscribeGroupAdd.name)
        if (index > -1) {
          this.$message.warning('该分组已存在，请重新输入分组名！')
          return
        }
        const obj = {
          id: this.$fun.getUUID(),
          label: this.subscribeGroupAdd.name
        }
        const data = cloneDeep(this.curve.groupOptions)
        this.curve.groupOptions = [...data, obj]
        this.$message.success('新增成功')
        const nameObj = {}
        nameObj[this.subscribeGroupAdd.name] = []
        await store.dispatch('realTimeDisplay/setSubMerge', nameObj)
        this.subscribeGroupAdd.isVisible = false
      } else {
        const { satelliteId } = await this.$storageUtil.getSessionStorage(
          'selectedPackageNames'
        )
        const form = {
          groupName: this.subscribeGroupAdd.name,
          satelliteId
        }
        const res = await UserModel.saveOrUpdateGroup(form)
        const {
          data: { status }
        } = res
        if (status) {
          this.$message.success('新增成功')
          await this.queryGroupList()
          this.subscribeGroupAdd.isVisible = false
        } else {
          this.$message.error('新增失败')
        }
      }
    },
    /**
     * 订阅单个遥测参数
     */
    subscribeParam (param) {
      this.queryGroupList()
      this.subscribe.currentRow = param
      this.subscribe.config = {}
      this.subscribe.isVisible = true
    },
    /**
     * 取消订阅单个遥测参数
     */
    async unsubscribeParam (param) {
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
      await this.getUserSubscribeData()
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
    initParamTableData () {
      const data = this.packageNameBParamsMap[this.currentPackageName]
      if (this.currentPackageName?.length >= 1 && data) {
        this.table.data = data
        this.tableDataBackup = cloneDeep(data)
        this.setParamTableData(data)
      }
    },
    // 实时曲线
    openCurveDialog (row) {
      this.curve.currentRow = row
      this.subscribeGroupAdd.name = null
      this.curve.isVisible = true
    },
    // 分组显示曲线
    async saveCurve () {
      let row = cloneDeep(this.curve.currentRow)
      let name = null
      // 是否默认分组
      if (this.curve.selectedGroup.id !== 0) {
        const {
          label
        } = this.curve.selectedGroup
        row.packageName = name = label
      } else {
        name = this.curve.currentRow.packageName
      }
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
      await store.dispatch('realTimeDisplay/setPageChartTabs', arr)
      const data = cloneDeep(this.pageNameChartTabs)
      const viewItem = data.find(item => item.title === name)
      this.$emit('viewChartTab', viewItem)
      this.curve.isVisible = false
    }
  },
  computed: {
    ...mapState({
      packageNameBParamsMap: state => state.realTimeDisplay.packageNameBParamsMap,
      subscribedParamIds: state => state.realTimeDisplay.subscribedParamIds,
      subscribedParamsMap: state => state.realTimeDisplay.subscribedParamsMap
    }),
    ...mapGetters(['activeTab', 'pageNameChartTabs']),
    getTableHeight () {
      return this.innerHeight - (215 + this.defaultPageHeight)
    }
  }
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.main-container {
  background: #FFFFFF;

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

    & > /deep/ .el-input {
      width: 42%;
      font-size: 13px;
    }
  }

  /* 表格 */
  .table {
    width: 100%;
    /* 选中栏样式 */
    /deep/ .el-table__body tr.current-row > td {
      background: #ebeef5 !important;
    }

    /* row warning样式 */
    /deep/ .el-table .error-param-row td {
      background: #ffb2b2 !important;
    }
  }
}
</style>
