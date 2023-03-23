<template>
  <div class="config-list">
    <div class="config-list-title">已配置规则</div>
    <!-- 筛选 -->
    <div class="config-list-toolbar">
      <span>类型筛选：</span>
      <el-select
        :value="typeValue"
        placeholder="请选择类别"
        @change="selectChangeAction"
      >
        <el-option-group
          v-for="group in judgeTypeOptionsGroup"
          :key="group.label"
          :label="group.label"
        >
          <el-option
            v-for="item in group.options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-option-group>
      </el-select>
    </div>

    <vxe-grid
      ref="gridRef"
      resizable
      showOverflow
      :height="getHeight"
      align="center"
      :row-config="{ isHover: true, height: 46 }"
      :sort-config="{ trigger: 'cell' }"
      :data="tableData"
      v-loading="loading"
      element-loading-spinner="el-icon-loading"
      element-loading-text="规则加载中..."
    >
      <!-- 描述 -->
      <template #type="{ row }">
        <span>{{ getTypeDesc(row.target) }}</span>
      </template>
      <!-- 故障等级 -->
      <template #presetLevel="{ row }">
        <span>{{ getPresetLevel(row.errorInfo) }}</span>
      </template>
      <!-- 后判失败操作 -->
      <template #postOperate="{ row }">
        <el-tag
          v-for="(item, index) in getPostOperate(row)"
          type="success"
          style="margin-left: 4px"
          :key="index"
        >
          {{ item }}
        </el-tag>
      </template>
      <!-- 监视类型 -->
      <template #idFormulaDesc="{ row }">
        <span>{{ getMonitorType(row) }}</span>
      </template>
      <!-- 是否报警 -->
      <template #alarmOrNot="{ row }">
        <el-tag :type="getAlarmOrNot(row) ? 'success' : 'info'">
          {{ getAlarmOrNot(row) ? '是' : '否' }}
        </el-tag>
      </template>
      <!-- 是否自动处置 -->
      <template #autoDisposalOrNot="{ row }">
        <el-tag :type="getAutoDisposalOrNot(row) ? 'success' : 'info'">
          {{ getAutoDisposalOrNot(row) ? '是' : '否' }}
        </el-tag>
      </template>
    </vxe-grid>
  </div>
</template>

<script>
import WatchRule from 'api/sat-basic/WatchRuleModel'
import { judgeTypeOptionsGroup, createAutoHandleConfig } from '../data/basicData'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import store from 'store/store'

export default {
  props: {
    flexHeight: Number,
  },
  data() {
    return {
      loading: false,
      judgeTypeOptionsGroup,
      judgeTypeMaps: {},
      tableData: [],
      /* 故障等级可选 */
      presetLevelOptions: [
        {
          key: 1,
          label: '灾难性故障',
        },
        {
          key: 2,
          label: '关键性故障',
        },
        {
          key: 3,
          label: '非主要故障',
        },
        {
          key: 4,
          label: '轻度故障',
        },
      ],
    }
  },
  computed: {
    getHeight() {
      return document.body.offsetHeight - 408 - this.flexHeight
    },
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      typeValue: (state) => state.flowManagement.typeValue,
    }),
    /* 获取判读类型描述 */
    getTypeDesc() {
      return (target) => {
        return this.judgeTypeMaps[target]
      }
    },
    /* 获取故障等级 */
    getPresetLevel() {
      return (errorInfo) => {
        let presetLevel = errorInfo?.presetLevel
        if (presetLevel) {
          return this.presetLevelOptions.find((e) => e.key === presetLevel)?.label
        }
      }
    },
    /* 获取后判失败操作 */
    getPostOperate() {
      return (row) => {
        if (!row?.watchMap) return
        const postJudge = Object.values(row.watchMap)[1]
        if (!postJudge) return
        const failHandleConfigArr = JSON.parse(postJudge.failHandleConfig)
        let titleArr = []
        failHandleConfigArr.forEach((e) => {
          e.selected && titleArr.push(e.title)
        })
        return titleArr
      }
    },
  },
  watch: {
    satellite: {
      handler: function (newSat) {
        this.queryRuleList(this.typeValue, newSat.id)
      },
      deep: true,
    },
  },
  mounted() {
    this.judgeTypeOptionsGroup.forEach((e) => {
      e.options.forEach((item) => {
        this.judgeTypeMaps[item.value] = item.label
      })
    })
    this.queryRuleList(this.typeValue, this.satellite?.id)
  },
  methods: {
    /**
     * 生产表格列
     * @param {number} type
     * type:5代表指令私有前后判、10代表遥测参数判读规则、20代表故障判读规则
     */
    produceColumns(type) {
      const cols = []
      cols.push({
        title: '序号',
        type: 'seq',
        width: '60',
        resizable: true,
      })
      if (type === 20) {
        cols.push({
          title: '故障等级',
          slots: {
            default: 'presetLevel',
          },
        })
      }
      if (!type || type < 5) {
        cols.push({
          title: '类型',
          slots: {
            default: 'type',
          },
        })
      }
      cols.push({
        field: 'desc',
        title: '描述',
      })
      if (type === 10) {
        cols.push({
          title: '监视类型',
          slots: {
            default: 'idFormulaDesc',
          },
        })
      }
      if (type === 5) {
        cols.push({
          title: '后判失败操作',
          slots: {
            default: 'postOperate',
          },
        })
      }
      if (type === 10) {
        cols.push({
          title: '是否报警',
          slots: {
            default: 'alarmOrNot',
          },
        })
      }
      if (type === 20) {
        cols.push({
          title: '是否自动处置',
          slots: {
            default: 'autoDisposalOrNot',
          },
        })
      }
      cols.push({
        field: 'updateUser',
        title: '配置人员',
      })
      cols.push({
        field: 'updateTime',
        title: '更新时间',
      })
      /* 操作列 */
      cols.push({
        field: 'operate',
        title: '操作',
        showOverflow: true,
        slots: {
          default: ({ row }) => {
            return [
              <el-button
                type="primary"
                loading={row.loading}
                onClick={() => this.modifyConfig(row)}
                style="margin-right: 10px"
                size="small"
              >
                修改
              </el-button>,
              <el-popconfirm
                cancel-button-text="取消"
                confirm-button-text="确定"
                icon="el-icon-info"
                icon-color="red"
                title="是否确认删除此配置?"
                onConfirm={() => this.deleteConfig(row)}
              >
                <el-button slot="reference" type="danger" size="small">
                  删除
                </el-button>
              </el-popconfirm>,
            ]
          },
        },
      })
      this.$refs.gridRef.reloadColumn(cols)
    },
    /**
     * 获取监视类型
     */
    getMonitorType(row) {
      if (!row?.watchMap) return
      const preJudge = Object.values(row.watchMap)[0]
      return preJudge?.idFormulaDesc
    },
    /**
     * 是否自动报警
     */
    getAlarmOrNot(row) {
      if (!row?.watchMap) return
      const preJudge = Object.values(row.watchMap)[0]
      const failHandleConfig = JSON.parse(preJudge.failHandleConfig)
      const target = failHandleConfig.find((e) => e.title === '钉钉报警')
      return target?.selected
    },
    /**
     * 是否自动处置
     */
    getAutoDisposalOrNot(row) {
      if (!row?.watchMap) return
      const preJudge = Object.values(row.watchMap)[0]
      const successHandleConfig = JSON.parse(preJudge.successHandleConfig)
      const target = successHandleConfig.find((e) => e.title === '自动处置')
      return target?.selected
    },
    /**
     * 获取判读配置列表
     */
    async queryRuleList(type, satelliteId) {
      this.loading = true
      this.produceColumns(type)
      if (!satelliteId) return
      let promise = await WatchRule.queryRuleList({
        type,
        satelliteId,
      })
      if (promise.data.status) {
        if (type === 10) {
          this.tableData = await this.getAllFormulaDesc(promise.data.info)
        } else {
          this.tableData = promise.data.info
        }
      }
      this.loading = false
    },
    /**
     * 获取所有的公式描述
     */
    async getAllFormulaDesc(info) {
      info.forEach((e) => {
        let watchMap = e.watchMap
        let preJudgeObj = Object.values(watchMap)[0]
        if (preJudgeObj.idFormula) {
          try {
            WatchRule.translateExp(preJudgeObj.idFormula).then((res) => {
              if (res.data.status) {
                this.$set(preJudgeObj, 'idFormulaDesc', res.data.info)
              }
            })
          } catch (error) {
            console.error(error)
          }
        }
      })
      return info
    },
    /**
     * 选择框事件，角色或状态发生变化时，查询用户
     */
    async selectChangeAction(type) {
      store.commit('flowManagement/SET_TYPE_VALUE', type)
      await this.queryRuleList(type, this.satellite.id)
    },
    /**
     * 编辑判读
     */
    async modifyConfig(row) {
      this.$set(row, 'loading', true)
      let config = {}
      config.mode = 'modify'
      /* target值是1-7时，有前后判，否则没有后判 */
      config.cardCount = row.target < 8 ? 5 : 3
      let watchMap = cloneDeep(row.watchMap)
      let errorInfo = cloneDeep(row.errorInfo)
      let promiseList = []
      try {
        Object.values(watchMap).forEach((item) => {
          errorInfo && (item.errorInfo = errorInfo)
          if (item.failHandleConfig) {
            item.failHandleConfig = JSON.parse(item.failHandleConfig)
          }
          if (item.successHandleConfig) {
            item.successHandleConfig = JSON.parse(item.successHandleConfig)
          }
          if (item.formula) {
            promiseList.push(
              WatchRule.analysisExp({
                exp: item.formula,
                satelliteId: item.satelliteId,
              })
            )
          }
        })
        const res = await Promise.all(promiseList)
        let isAllValid = res.every((e, index) => {
          Object.values(watchMap)[index]['formulaInfo'] = e.data?.info
          return e.data.status
        })
        /* 只有所有的公式转JSON成功之后，才进行后续操作 */
        if (!isAllValid) {
          this.$toastUtil.showErrorMessage('存在转换失败的公式，请重试！')
          return
        }
        /* 如果是故障判读，请求故障信息 */
        if (row.target === 20) {
          let errorId = row.errorInfo?.id
          let {
            data: { status, info },
          } = await WatchRule.getErrorConfig(errorId)
          if (!status) return false
          /* info如果为空时,证明之前没有配置，创建一个空的对象 */
          if (info) {
            Object.values(watchMap)[0].successHandleConfig[2].children[0].config = info
          } else {
            Object.values(watchMap)[0].successHandleConfig[2] = createAutoHandleConfig()
          }
        }
        config.flowData = watchMap
        this.$EventBus.$emit('handleJudge', config)
      } catch (error) {
        this.$message.error(error)
      } finally {
        this.$set(row, 'loading', false)
      }
    },
    /**
     * 注销用户
     */
    async deleteConfig(row) {
      let removeIds = Object.values(row.watchMap).map((e) => e.id)
      let promise = await WatchRule.removeRuleByIds(removeIds)
      if (promise.data.status) {
        this.$message.success('删除成功')
        this.queryRuleList(this.typeValue, this.satellite?.id)
      }
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.config-list {
  margin-top: 20px;
  &-title {
    color: #444;
    margin: 0 20px 10px;
    font-weight: 700;
    font-size: 18px;
  }
  &-toolbar {
    display: flex;
    align-items: center;
    padding: 0 30px;
    margin-bottom: 3px;
    color: #555;
    span:nth-child(n + 2) {
      margin-left: 20px;
    }
    ::v-deep .el-input {
      width: 280px;
    }
  }
}
</style>
