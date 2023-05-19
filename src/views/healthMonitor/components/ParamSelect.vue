<template>
  <div class="main-container">
    <el-tabs
      v-model="selectedPackageName"
      v-loading="loading"
      style="height: 100%; overflow-y: scroll; border-right: 1px solid #e4e7ed"
      tab-position="left"
    >
      <el-tab-pane
        v-for="pkgName in packageNameBParamsMap.packages"
        :key="pkgName"
        :label="pkgName"
        :name="pkgName"
      >
        <div v-if="pkgName === selectedPackageName">
          <el-input
            class="search-input"
            clearable
            size="mini"
            v-model="selectSearchCondition"
            placeholder="请输入参数代号/名称"
            prefix-icon="el-icon-search"
          />

          <el-table
            ref="paramTable"
            :data="getParams(pkgName)"
            :height="560"
            fit
            size="mini"
            row-key="id"
            @select="onParamSelect"
            @select-all="onParamSelectAll"
          >
            <el-table-column type="selection" width="55" row-key="id" />
            <el-table-column label="参数代号" prop="paraCode" width="80" />
            <el-table-column
              label="参数名称"
              prop="paraName"
              show-overflow-tooltip
              width="240"
            />
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 统计参数 -->
    <div class="config">
      <div class="header">
        <div class="title">统计参数</div>
        <div class="select">
          <el-select
            v-model="queryConfig"
            clearable
            placeholder="请选择统计参数配置"
            size="mini"
            @change="setParams"
            style="width: 300px"
          >
            <el-option
              v-for="item in queryConfigs"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              class="param-select-config-select"
            >
              <span style="float: left">
                <div v-for="(range, index) in visibleRanges" :key="index">
                  <div v-if="range.value === item.permissionType">
                    <span
                      size="mini"
                      :class="[range.type, 'tag']"
                      effect="dark"
                      :type="range.type"
                    >
                      <span>
                        {{ range.label }}
                      </span>
                    </span>
                    <span style="margin-left: 5px">{{ item.label }}</span>
                  </div>
                </div>
              </span>
              <span
                style="float: right; color: #8492a6; font-size: 13px"
                @click.stop="() => {}"
              >
                <el-button
                  type="text"
                  circle
                  style="margin-right: 10px"
                  class="el-icon-edit"
                  @click="edit(item)"
                ></el-button>
                <el-popconfirm
                  confirm-button-text="确定"
                  cancel-button-text="取消"
                  icon="el-icon-info"
                  icon-color="red"
                  title="确定删除?"
                  @click.stop="() => {}"
                  @confirm="removeParamCondition(item)"
                >
                  <el-button slot="reference" type="text">
                    <i class="el-icon-delete"></i>
                  </el-button>
                </el-popconfirm>
              </span>
            </el-option>
          </el-select>
          <img src="~@/assets/images/icon/user.png" alt="" />
        </div>
      </div>
      <div class="body">
        <el-table
          ref="multiplesSelectedParamTree"
          :data="tableData"
          tooltip-effect="dark"
          style="width: 100%"
          height="550"
          @select="handleSelectionChange"
          @select-all="selectedParamAll"
        >
          <el-table-column type="selection" width="42"></el-table-column>
          <el-table-column label="统计类型" width="200">
            <template #default="{ row }">
              <div class="statistical-type">
                <!-- limits -->
                <div class="select">
                  <el-select v-model="row.totalType" placeholder="请选择" size="mini">
                    <el-option
                      :label="item.label"
                      :value="item.value"
                      v-for="item in totalTypes"
                      :key="item.label"
                    ></el-option>
                  </el-select>
                </div>
                <div class="limits" v-if="row.totalType === 1">
                  <el-input v-model="row.min" size="mini"></el-input>
                  <span>－</span>
                  <el-input v-model="row.max" size="mini"></el-input>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="统计主参数"
            align="center"
            show-overflow-tooltip
            width="200"
          >
            <template #default="{ row }">
              <div class="count-name">
                {{ row.paraName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="统计关联参数" align="center">
            <template #default="{ row }">
              <div class="relevance-query">
                <div v-if="row.paramList.length">
                  <div
                    v-for="item in row.paramList"
                    :key="item.id"
                    class="relevance-query-list"
                  >
                    <div class="para-name">
                      <el-tooltip
                        class="item"
                        effect="dark"
                        :content="item.paraName"
                        placement="top"
                        v-if="getParaNameLength(item.paraName) > 11"
                      >
                        <span>{{ getParamNameSubstr(item.paraName) }}...</span>
                      </el-tooltip>
                      <div v-else>
                        {{ item.paraName }}
                      </div>
                    </div>
                    <div class="select">
                      <div class="limits" v-if="!item.procDescOptions.length">
                        <el-input v-model="item.validInfoMin" size="mini"></el-input>
                        <span>－</span>
                        <el-input v-model="item.validInfoMax" size="mini"></el-input>
                      </div>

                      <el-select
                        v-else
                        v-model="item.validInfo"
                        :placeholder="
                          item.procDescOptions && item.procDescOptions.length
                            ? '请选择'
                            : ''
                        "
                        size="mini"
                        :disabled="!(item.procDescOptions && item.procDescOptions.length)"
                      >
                        <el-option
                          :label="item.label"
                          :value="item.value"
                          v-for="item in item.procDescOptions"
                          :key="item.label"
                        ></el-option>
                      </el-select>
                    </div>
                    <div class="icons" style="font-size: 14px">
                      <i
                        class="el-icon-delete"
                        @click="deleteparamList(row.id, item.paramId)"
                      ></i>
                      <i
                        class="el-icon-circle-plus"
                        style="color: #409eff; margin-left: 5px"
                        @click="showParamSelectDialog(row)"
                      ></i>
                    </div>
                  </div>
                </div>
                <div v-else>
                  <el-tag effect="dark" size="small" @click="showParamSelectDialog(row)">
                    设置关联参数
                  </el-tag>
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="footer">
        <el-button size="mini" type="danger" @click="removeRowData">移除</el-button>
        <el-button size="mini" type="primary" @click="showIsSaveDataDialog">
          保存
        </el-button>
      </div>
    </div>

    <!-- 设置关联参数弹窗 -->
    <el-dialog
      :visible.sync="ParamSelectVisible"
      width="800px"
      :show-close="false"
      :modal="false"
      class="param-select-dialog"
    >
      <ParamSelect
        :satellite="satellite"
        :ParamSelectRowIndex="ParamSelectRowIndex"
        :ParamSelectRowData="ParamSelectRowData"
        class="monitor-param-select"
        ref="paramSelect"
      />
    </el-dialog>
  </div>
</template>

<script>
import UserModel from 'api/sat-basic/UserModel'
import { uniqBy } from 'lodash'
import ParamSelect from 'components/ParamSelect'
import monitor from 'api/sat-basic/monitor'
import { visibleRanges } from './config'
import globalFunction from 'utils/globalFunction'

export default {
  props: ['satellite'],
  components: {
    ParamSelect,
  },
  data() {
    return {
      visibleRanges,
      loading: false,
      paramIdMapping: {},
      satIdPackageNameBParamsMaps: null,
      packageNameBParamsMap: {},
      selectedPackageName: '',
      pkgCodePkgNameMap: {}, // key-pkgCode,value-packageName的Map
      selectedParams: [],
      selectedParamsTree: [],
      categoryOptions: [],
      selectSearchCondition: '',
      selectedSearchCondition: '',
      isSaveDataDialog: false,
      isSetTableParams: false, // 设置了参数后防止窗口隐藏触发更新

      // 已有配置项
      queryConfigs: [],
      // 关联类型
      totalTypes: [
        { label: '区间类', value: 1 },
        { label: '计数类', value: 2 },
        { label: '状态类', value: 3 },
      ],
      // 选择保存的配置
      queryConfig: '',
      // 参数统计表格数据源
      tableData: [],
      // 参数统计表格多选
      multipleSelection: [],
      // 设置关联参数弹窗
      ParamSelectVisible: false,
      // 正在使用的row
      ParamSelectRowIndex: 0,
      ParamSelectRowData: [],
      // 统计中选中的ids
      statisticalIds: [],
      // 请求参数
      search: {},
    }
  },
  methods: {
    getParaNameLength(paraName) {
      if (!paraName) {
        return
      }
      const en = paraName.length - paraName.match(/[\u4E00-\u9FA5]/g)?.length
      return Math.ceil(en / 2) + paraName.match(/[\u4E00-\u9FA5]/g)?.length
    },
    getParamNameSubstr(paraName) {
      const strArr = paraName.split('')
      let str = ''
      let en = 2
      let cn = 0
      strArr.forEach((i) => {
        if (cn > 12) return
        if (i.match(/[\u4E00-\u9FA5]/)) {
          str += i
          cn++
        } else {
          str += i
          en--
          if (!en) {
            en = 2
            cn++
          }
        }
      })
      return str
    },
    /* 编辑参数 */
    edit(row) {
      this.$EventBus.$emit('showEditParameterDialog', row)
    },
    /* 移除参数查询条件 */
    async removeParamCondition(row) {
      this.queryConfig = ''
      const res = await monitor.removeParamCondition(row.id)
      if (res.data.status) {
        this.$message.success('删除成功!')
        this.getConditionList()
      }
    },
    /* 获取参数名称 */
    getParamName(id) {
      try {
        const [key, index] = this.paramIdMapping[id]?.split('@')
        const value = this.packageNameBParamsMap[key][index - 1] || {}
        return value.paraCode + '_' + value.paraName
      } catch (error) {
        console.log(id, '参数名称查询失败')
      }
    },
    getParamsValue(id) {
      const [key, index] = this.paramIdMapping[id]?.split('@')
      const value = this.packageNameBParamsMap[key][index - 1] || {}
      return value
    },

    /* 设置查询参数 */
    async setParams() {
      if (!this.queryConfig) {
        return
      }
      const params = this.queryConfigs.find((item) => item.id === this.queryConfig)
      let condition = JSON.parse(params.conditionContent)
      // 星座配置
      if (params.conditionType === 2) {
        const query = {
          conditionId: params.id,
          satelliteId: this.satellite.id,
        }
        const res = await monitor.showConditionDetail(query)
        if (!res.data.status) {
          return
        }
        condition = res.data.info
      }

      this.onParamSelectAll([])
      this.tableData = condition.paramList.map((item) => ({
        ...item,
        id: item.paramId,
        paraName: this.getParamName(item.paramId),
        rowIndex: this.tableData.length,
        min: item.totalType === 1 ? item.validInfo && item.validInfo.split(',')[0] : '',
        max: item.totalType === 1 ? item.validInfo && item.validInfo.split(',')[1] : '',
        paramList: item.joinParamList.map((param) => {
          const value = this.getParamsValue(param.paramId)
          const { totalType, validInfo = '' } = param
          return {
            ...param,
            paraName: this.getParamName(param.paramId),
            paraCode: value.paraCode,
            procDesc: value.procDesc,
            procId: value.procId,
            validInfoMin: totalType == 1 ? validInfo.split(',')[0] : '',
            validInfoMax: totalType == 1 ? validInfo.split(',')[1] : '',
            procDescOptions:
              value.procId == 77 &&
              value.procDesc
                ?.split('|')
                .map((node) => {
                  let [value, label] = node.split('-')
                  return { value, label }
                })
                .filter((i) => i.value),
          }
        }),
      }))
      this.recheckParamTableCheckbox()
    },

    /* 获取参数查询条件列表 */
    getConditionList: globalFunction.debounce(async function (change) {
      if (!this.satellite) {
        setTimeout(() => {
          this.getConditionList()
        }, 100)
        return
      }
      const res = await monitor.getConditionList(this.satellite.id)
      if (res.data.status) {
        this.queryConfigs = res.data.info.map((item) => ({
          ...item,
          value: item.id,
          label: item.conditionName,
        }))
      }
    }, 100),
    getQueryParams() {
      return this.tableData.map((item) => {
        const data = {
          totalType: item.totalType,
          paramId: item.id,
          validInfo: `${item.min},${item.max}`,
          joinParamList: item.paramList.map((node) => {
            const { paramId, totalType, validInfo, validInfoMax, validInfoMin, procId } =
              node
            return {
              totalType: procId == 77 ? totalType : 1,
              validInfo: procId == 77 ? validInfo : `${validInfoMin},${validInfoMax}`,
              paramId,
            }
          }),
        }
        item.totalType != 1 ? (data.validInfo = '') : ''
        return data
      })
    },

    showIsSaveDataDialog() {
      const params = this.queryConfigs.find((item) => item.id === this.queryConfig)
      this.$EventBus.$emit('showSaveParameterDialog', this.getQueryParams(), params)
    },
    /* 删除参数列 */
    removeRowData() {
      this.statisticalIds.forEach((item, index) => {
        const tableIndex = this.tableData.findIndex((i) => i.id === item.id)
        this.tableData.splice(tableIndex, 1)
      })
      this.statisticalIds = []
      this.recheckParamTableCheckbox()
    },
    deleteparamList(id, paramId) {
      const deleteIndex = this.tableData
        .find((i) => i.id == id)
        .paramList.findIndex((i) => i.paramId === paramId)
      this.tableData.find((i) => i.id == id).paramList.splice(deleteIndex, 1)
    },
    /**
     * 展示设置配置项
     */
    showParamSelectDialog(row) {
      this.ParamSelectRowIndex = row.id
      this.ParamSelectRowData = JSON.parse(
        JSON.stringify(this.tableData.find((i) => i.id == row.id).paramList)
      )
      this.ParamSelectRowData.forEach((item) => (item.id = item.paramId))
      this.ParamSelectVisible = true
      setTimeout(() => {
        this.ParamSelectRowData = this.ParamSelectRowData.map((item) => ({
          ...item,
          paraName: item.paraName.split(item.paraCode + '_')[1],
        }))
      }, 100)
    },
    /* 单选事件 */
    handleSelectionChange(selection, row) {
      /* 判断勾选还是取消勾选 */
      let selected = !!selection.length && selection.includes(row)
      if (selected) {
        if (this.statisticalIds.some((i) => i.id === row.id)) {
          return
        }
        this.statisticalIds.push(row)
      } else {
        this.statisticalIds = this.statisticalIds.filter((i) => i.id === row.id)
      }
    },
    /* 全选事件 */
    selectedParamAll(selection) {
      // 多选
      if (selection.length) {
        this.statisticalIds = [...new Set(this.statisticalIds.concat(selection))]
        return
      }
      // 取消多选
      this.statisticalIds = []
    },
    /**
     * 组件显示时触发此事件
     */
    async onParamSelectVisible() {
      /* 组件显示时,勾选已选择的参数 */
      this.recheckParamTableCheckbox()
    },
    /**
     * 查询用户拥有权限的参数
     */
    async queryAuthedParamGroup() {
      let res = await UserModel.queryAuthedParamGroup(this.satellite.id, true, true)
      this.satIdPackageNameBParamsMaps = res.data.info
      this.paramIdMappingAll = res.data.info
      this.paramIdMapping = res.data.info[this.satellite.id].paramIdMapping
      this.$EventBus.$emit(
        'paramIdMapping',
        this.paramIdMapping,
        this.satIdPackageNameBParamsMaps[this.satellite.id]
      )
    },
    /**
     * 多星配置下的映射
     */
    async getAuthedParamGroup(satelliteId) {
      paramIdMapping = this.paramIdMappingAll[satelliteId].paramIdMapping
      return paramIdMapping
    },
    /**
     * 参数包全选触发事件
     */
    onParamSelectAll(selection) {
      /* 取消全选 */
      if (!selection.length) {
        const removeIds = this.getParams(this.selectedPackageName)?.map((i) => i.id)
        this.tableData = this.tableData.filter((i) => !removeIds.includes(i.id))
        this.statisticalIds = []
      }

      /* 若是全选，则全部勾选 */
      if (selection.length) {
        selection.forEach((row) => {
          this.onParamSelect(selection, row)
        })
      }
    },
    /**
     * 参数选择变更触发事件
     */
    onParamSelect(selection, row) {
      /* 判断勾选还是取消勾选 */
      let selected = !!selection.length && selection.includes(row)

      if (selected) {
        if (this.tableData.some((i) => i.id === row.id)) return
        /* 如果是勾选参数 */
        this.tableData.push({
          ...row,
          rowIndex: this.tableData.length,
          totalType: 1,
          validInfo: ',',
          min: '',
          max: '',
          paramList: [],
          paraName: row.paraCode + '_' + row.paraName,
        })
      } else {
        /* 如果是取消勾选参数 */
        const index = this.tableData.findIndex((i) => i.id === row.id)
        this.tableData.splice(index, 1)
      }

      if (this.selectSearchCondition) {
        let selectedParamIds = this.tableData.map((param) => param.id)
        setTimeout(() => {
          this.getParams(this.pkgName).forEach((row) => {
            if (selectedParamIds.includes(row.id)) {
              this.$refs.paramTable[0].toggleRowSelection(row, true)
            }
          })
        }, 100)
      }
    },
    /**
     * 清空已选参数
     */
    emptySelectedParams() {
      this.tableData = []
      this.selectedParamsTree = []
      this.statisticalIds = []
      this.refreshSelectedParams()
      this.recheckParamTableCheckbox()
    },
    /**
     * 根据已选参数勾选paramTable的checkbox
     */
    recheckParamTableCheckbox() {
      if (!this.$refs.paramTable) {
        return
      }
      this.$refs.paramTable[0]?.clearSelection()
      /* 组件显示时,勾选已选择的参数 */
      let selectedParamIds = this.tableData.map((param) => param.id)
      this.$nextTick(() => {
        this.packageNameBParamsMap[this.selectedPackageName]?.forEach((row) => {
          if (selectedParamIds.includes(row.id)) {
            this.$refs.paramTable[0].toggleRowSelection(row, true)
          }
        })
      })
    },
    /**
     * 父组件获取子组件当前已选择参数
     */
    getSelectedParams() {
      return this.$objectUtil.deepClone(this.tableData)
    },
    /**
     * 更新当前已选择参数
     */
    refreshSelectedParams() {
      let selectedParams = []
      this.selectedParamsTree.forEach((pkgNode) => {
        selectedParams = selectedParams.concat(
          pkgNode.children.map((paramNode) => {
            return {
              id: paramNode.id,
              paraName: paramNode.paraName,
              procId: paramNode.procId,
              procDesc: paramNode.procDesc,
              paraCode: paramNode.paraCode,
            }
          })
        )
      })
      this.selectedParams = selectedParams
    },
    /**
     * 查询用户可选择参数
     */
    async getParamOptions(satId) {
      this.packageNameBParamsMap = this.satIdPackageNameBParamsMaps[satId]
      if (!this.packageNameBParamsMap) {
        this.$message.warning('您无此卫星参数查询权限！')
        this.packageNameBParamsMap = {}
      }

      /* 构造this.pkgCodePkgNameMap */
      let pkgNameArr = this.packageNameBParamsMap.packages
      this.pkgCodePkgNameMap = {}
      pkgNameArr.forEach((pkgName) => {
        this.pkgCodePkgNameMap[pkgName.substr(0, 2)] = pkgName
      })

      /* 默认选择第一个遥测包,默认选中的第一个遥测包在el-tabs中没有被选中样式，el-popover与el-tabs结合使用产生的bug */
      this.selectedPackageName = pkgNameArr[0]

      /* 切换卫星清空已选择参数 */
      this.selectedParamsTree = []
      this.selectedParams = []
    },
    /* 回显表格查询参数 */
    setTableParams(data) {
      this.onParamSelectAll([])
      this.tableData = data.map((item) => ({
        ...item,
        id: item.paramId,
        paraName: this.getParamName(item.paramId),
        rowIndex: this.tableData.length,
        min: item.totalType === 1 ? item.validInfo && item.validInfo.split(',')[0] : '',
        max: item.totalType === 1 ? item.validInfo && item.validInfo.split(',')[1] : '',
        paramList: item.joinParamList.map((param) => {
          const value = this.getParamsValue(param.paramId)
          return {
            ...param,
            paraName: this.getParamName(param.paramId),
            paraCode: value.paraCode,
            procDesc: value.procDesc,
            procId: value.procId,
            procDescOptions: value.procDesc
              ?.split('|')
              .map((node) => {
                let [value, label] = node.split('-')
                return { value, label }
              })
              .filter((i) => i.value),
          }
        }),
      }))
      this.recheckParamTableCheckbox()
      this.$nextTick(() => {
        this.isSetTableParams = true
      })
    },

    onEvents() {
      this.$EventBus.$on('saveParameterClose', () => {
        this.getConditionList()
      })
      this.$EventBus.$on('paramIdMapping', (paramIdMapping) => {
        this.paramIdMapping = paramIdMapping
      })
      /* 数据回显 */
      this.$EventBus.$on('showTableInfo', (data) => {
        this.queryConfig = ''
        const query = JSON.parse(data.reportCondition)
        this.setTableParams(query.paramList)
      })
    },
  },
  computed: {
    getParams() {
      return (pkgName) => {
        const condition = this.selectSearchCondition.toUpperCase()
        if (!condition) {
          return this.packageNameBParamsMap[pkgName]
        }
        this.pkgName = pkgName
        let searchResultArr = []
        Object.values(this.packageNameBParamsMap).forEach((e) => {
          if (!Array.isArray(e)) {
            return
          }
          let itemResArr = e.filter((v) => {
            return v?.paraCode?.includes(condition) || v?.paraName?.includes(condition)
          })
          if (this.$arrayUtil.isNotEmpty(itemResArr)) {
            searchResultArr.push(...itemResArr)
          }
        })
        return uniqBy(searchResultArr, 'id')
      }
    },
  },
  watch: {
    satellite: {
      immediate: true,
      async handler(newSat, oldSat) {
        if (!newSat || !newSat.id) {
          return
        }
        /* 清空已选参数 */
        this.emptySelectedParams()
        this.getConditionList()
        this.queryConfig = ''

        /* 清空搜索框的值 */
        this.selectSearchCondition = ''
        this.selectedSearchCondition = ''

        /* 获取用户可查询参数 */
        this.loading = true
        try {
          await this.queryAuthedParamGroup()
          await this.getParamOptions(newSat.id)
        } finally {
          this.loading = false
        }
      },
    },
    ruleTypeList: {
      handler: function (newValue) {
        if (newValue) {
          this.ruleTypeMaps = newValue
          let categoryOptions = []
          Object.keys(newValue).forEach((e, index) => {
            let item = {
              label: e,
              value: e,
              children: [],
            }
            item.children = newValue[e].map((e) => {
              return {
                value: e.code,
                label: e.desc,
                paramSize: e.paramSize,
              }
            })
            categoryOptions.push(item)
          })
          this.categoryOptions = categoryOptions
        }
      },
      immediate: true,
    },
    /**
     * 监控Tabs切换，el-tabs中无对应tab切换事件，故监听绑定值来实现
     */
    selectedPackageName(newVal, oldVal) {
      if (this.$refs.paramTable) {
        this.recheckParamTableCheckbox()
      }
    },
    /**
     * 已选参数根据参数名称搜索
     */
    selectedSearchCondition(val) {
      this.$refs.selectedParamTree.filter(val.toUpperCase())
    },
    ParamSelectVisible() {
      try {
        if (!this.ParamSelectVisible) {
          const params = this.$refs.paramSelect.getSelectedParams()
          const id = this.$refs.paramSelect.getParamSelectRowIndex()
          this.tableData.find((i) => i.id == id).paramList = params.map((item) => {
            item.procDescOptions = []
            if (item.procId == 77) {
              if (item.procDesc) {
                if (item.procDesc.includes('|')) {
                  item.procDescOptions = item.procDesc.split('|').map((node) => {
                    let [value, label] = node.split('-')
                    return { value, label }
                  })
                } else {
                  let [value, label] = item.procDesc.split('-')
                  item.procDescOptions = [{ value, label }]
                }
              }
            }

            return {
              paraCode: item.paraCode,
              paraName: item.paraName.includes(item.paraCode)
                ? item.paraName
                : item.paraCode + '_' + item.paraName,
              procDescOptions: item.procDescOptions,
              procDesc: item.procDesc,
              paramId: item.id,
              totalType: '3',
              validInfo: item.validInfo,
              validInfoMin: '',
              validInfoMax: '',
              paramList: [],
              id: item.id,
              procId: item.procId,
            }
          })
        }
      } catch (error) {
        console.log(error)
      }
    },
    tableData: {
      deep: true,
      handler() {
        this.isSetTableParams = false
      },
    },
  },
  mounted() {
    this.onEvents()
    this.getConditionList()
  },
  beforeDestroy() {
    this.$EventBus.$off('searchDataChange')
    this.$EventBus.$off('paramIdMapping')
    this.$EventBus.$off('saveParameterClose')
  },
}
</script>

<style lang="scss" scoped>
.main-container {
  height: 600px;
  width: 100%;
  display: flex;
  flex-wrap: nowrap;
  padding-bottom: 18px;
  border: 0 !important;

  ::v-deep .el-tabs__nav-scroll {
    overflow-y: scroll;
  }

  ::v-deep .el-tabs__nav-wrap {
    padding: 0 !important;
  }

  ::v-deep .el-tabs__item {
    font-size: 12px;
  }

  ::v-deep .count-name {
    font-size: 12px;
  }

  & > div:nth-of-type(1) {
    width: 40%;
    display: flex;
    flex-wrap: nowrap;
    flex-shrink: 0;

    ::v-deep .el-tabs__header {
      width: 35%;
      overflow-y: hidden;
    }

    ::v-deep .el-tabs__content {
      width: 65%;

      .el-input {
        width: 60%;
      }
    }
  }

  ::v-deep .el-tabs__nav-prev,
  ::v-deep .el-tabs__nav-next {
    display: none;
  }
  .search-input {
    margin-left: 10px;
    width: 70% !important;
    font-size: 12px;
  }
  .el-table::before {
    height: 0;
  }

  .config {
    width: 60%;
    height: 100%;
    padding: 0 10px;
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      .select {
        position: relative;
        ::v-deep input {
          text-indent: 20px;
        }
      }

      img {
        position: absolute;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 14px;
      }
    }
    .body {
      ::v-deep .statistical-type {
        position: relative;
        display: flex;
        .select {
          width: 80px;
          .el-select {
            width: 80px;
          }
          input {
            font-size: 12px;
            padding-left: 5px;
            padding-right: 20px;
            border-top-right-radius: 0 !important;
            border-bottom-right-radius: 0 !important;
            text-align: center;
          }
        }
        img {
          position: absolute;
          top: 0;
          left: 0;
        }
      }
      ::v-deep(.relevance-query) {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        justify-content: left;
        max-height: 200px;
        overflow: auto;
        padding: 10px 0;

        & > div {
          width: 100%;
        }

        ::-webkit-scrollbar {
          display: block;
          width: 20px;
        }

        .relevance-query-list {
          display: flex;
          width: 100%;
          align-items: center;
          margin-bottom: 5px;
          .para-name {
            flex: 1;
            text-align: right;
            margin-right: 5px;
            // 设置文本不换行
            white-space: nowrap;
            // 设置溢出隐藏
            // 设置溢出时用省略号替代
            overflow: hidden;
            text-overflow: ellipsis;
            font-size: 12px;
            .item {
              display: block;
              width: 100%;
            }
          }
          .el-select {
            margin-left: 5px;
            width: 80px;
            input {
              padding-left: 5px;
              padding-right: 20px;
            }
          }
          .icons {
            margin-left: 10px;
            width: 50px;
            i {
              cursor: pointer;
            }
          }
        }
      }
    }

    .footer {
      display: flex;
      justify-content: flex-end;
      padding-right: 20px;
      height: 40px;
      align-items: center;
    }
  }
}

.param-select-dialog {
  ::v-deep.el-dialog__header {
    height: 0;
    padding: 0;
  }
}

::v-deep .relevance-query-list {
  .select {
    width: 100px;
  }
}

::v-deep .limits {
  display: flex;
  .el-input {
    &:nth-child(1) {
      input {
        font-size: 12px;
        padding-right: 0;
        padding-left: 10px;
        border-top-left-radius: 0 !important;
        border-bottom-left-radius: 0 !important;
        border-right: 0;
        border-top-right-radius: 0 !important;
        border-bottom-right-radius: 0 !important;
        text-align: center;
      }
    }

    &:nth-child(3) {
      input {
        font-size: 12px;
        padding: 0 5px;
        border-left: 0;
        border-top-left-radius: 0 !important;
        border-bottom-left-radius: 0 !important;
        text-align: center;
      }
    }
  }
  > span {
    display: block;
    border-top: 1px solid #dcdfe6;
    border-bottom: 1px solid #dcdfe6;
  }
}
</style>

<style lang="scss">
.monitor-param-select {
  .el-table::before {
    height: 0 !important;
  }
  & > div:nth-of-type(2) {
    border-left-width: 1px !important;
  }
  .el-tab-pane {
    .el-input {
      width: 70% !important;
    }
    input {
      width: 100%;
      // height: 28px;
    }
  }
}
.param-select-config-select {
  padding: 0 10px;
  .el-tag {
    margin-right: 5px;
  }
  .tag {
    display: inline-block;
    padding: 0 10px;
    height: 22px;
    line-height: 22px;
    border-radius: 3px;
    font-size: 12px;
    font-weight: normal;
  }
  .success {
    background: #dcfce7;
    color: #16a34a;
  }
  .danger {
    background: #fee2e2;
    color: #dc2626;
  }
  .warning {
    background: #fff1e9;
    color: #e37318;
  }

  .el-icon-delete {
    &:hover {
      color: red;
    }
  }

  .el-icon-edit {
    &:hover {
      color: #e37318;
    }
  }
}
.save-parameter-footer {
  display: flex;
  justify-content: flex-end;
  padding-right: 20px;
  height: 30px;
  align-items: center;
}
</style>
