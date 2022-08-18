<template>
  <div>
    <MessageLabel class="message-label">
      <span>已选择指令:&nbsp;</span>
      <span v-show="getCurrentInsShow">
        {{ getCurrentInsDetail }}
      </span>
    </MessageLabel>
    <el-tabs
      v-loading="isLoading"
      element-loading-text="拼命加载中..."
      class="tab-container"
      tab-position="left"
      v-model="currentInsType"
      @tab-click="onCurrentInsTypeChange"
    >
      <el-tab-pane v-for="item in insTypes" :key="item" :name="item" :label="item">
        <el-card shadow="never" :body-style="{ padding: '0px' }">
          <!-- 指令搜索框 -->
          <div class="ins-search-container">
            <p>指令查询</p>
            <el-input
              v-model="searchContent"
              @input="queryInsListByName"
              placeholder="请输入指令名称"
            />
          </div>
          <!--  指令选择Table -->
          <u-table
            :data="insList"
            use-virtual
            beautifyTable
            stripe
            size="small"
            empty-text="暂无数据..."
            :excess-rows="0"
            :row-height="40"
            :border="false"
            :height="340"
            :max-height="340"
            show-body-overflow="tooltip"
            class="ins-table"
          >
            <u-table-column label="指令代号" align="center" width="70">
              <template slot-scope="{ row }">
                <div v-text="row.code" />
              </template>
            </u-table-column>

            <u-table-column label="指令名称" align="center" min-width="140">
              <template slot-scope="{ row }">
                <div v-text="row.name" :class="{ instructionDisabled: row.isDisable }" />
              </template>
            </u-table-column>

            <u-table-column label="指令数据" align="center" min-width="100">
              <template slot-scope="{ row }">
                <div v-text="row.content" />
              </template>
            </u-table-column>
            <u-table-column label="操作 " align="center" width="75">
              <template slot-scope="{ row }">
                <el-button
                  size="mini"
                  plain
                  type="primary"
                  @click="chooseInstruction(row)"
                >
                  选择
                </el-button>
              </template>
            </u-table-column>
          </u-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import MessageLabel from 'components/MessageLabel'
import InstructionModel from 'api/sat-instruction/InstructionModel'
import store from 'store/store'
import { cloneDeep } from 'lodash'

export default {
  components: {
    MessageLabel,
  },
  props: {
    satelliteId: {
      type: Number,
    },
    flowMainData: {
      type: Object,
      default: false,
    },
  },
  data() {
    return {
      isLoading: false,
      /* 指令类型Arr */
      insTypes: [],
      /* key-指令类型 value-指令Arr 的Map */
      insTypeInsListMap: {},
      /* 当前选择的指令类型 */
      currentInsType: '',
      /* 搜索的指令内容 */
      searchContent: '',
      /* 当前展示指令列表 */
      insList: [],
      /* 自定义遥测注入数据 */
      dataBlock: {
        description: '',
        type: 3,
        content: '',
      },
      /* 当前选中的指令对象 */
      currentIns: null,
    }
  },
  computed: {
    /* 等加载完数据再查询 */
    getCurrentInsShow() {
      let insId = Object.values(this.flowMainData)[0]['typeId']
      if (!insId) return false
      let results = []
      Object.values(this.insTypeInsListMap).forEach((insList) => {
        results = results.concat(
          insList.filter((ins) => {
            return ins.id.indexOf(insId) !== -1
          })
        )
      })
      if (results[0]) {
        this.currentIns = results[0]
        store.commit('flowManagement/SET_CURRENT_PRIVATE_INS', results[0])
        return true
      }
    },
    getCurrentInsDetail() {
      if (this.currentIns) {
        return `${this.currentIns['code']} - ${this.currentIns['name']}`
      }
    },
  },
  methods: {
    /**
     * 根据卫星ID获取指令组
     */
    async getInstructionGroup(jumpToFirst = true) {
      this.isLoading = true
      let res = await InstructionModel.queryInstructionGroupBySatelliteId(
        this.satelliteId
      )
      let result = res.data
      if (!result.status) {
        this.$toastUtil.showMessage(`获取指令信息失败,原因${result.msg}`, '')
        return
      }
      this.insTypeInsListMap = result.info
      this.insTypes = Object.keys(this.insTypeInsListMap)

      /* 判断是否要跳到首个tab */
      if (jumpToFirst) {
        this.currentInsType = this.insTypes[0]
      }
      this.onCurrentInsTypeChange()
      this.isLoading = false
    },
    /**
     * 指令类型Tab Change时触发
     */
    onCurrentInsTypeChange() {
      this.insList = this.insTypeInsListMap[this.currentInsType]
    },
    /**
     * 根据指令名称搜索指令
     */
    queryInsListByName() {
      let insName = this.searchContent
      if (!insName) {
        this.insList = this.insTypeInsListMap[this.currentInsType]
        return
      }
      let results = []
      Object.values(this.insTypeInsListMap).forEach((insList) => {
        results = results.concat(
          insList.filter((ins) => {
            return ins.name.indexOf(insName) !== -1
          })
        )
      })
      this.insList = results
    },
    /**
     * 选择指令,存储当前指令，并更新FlowMainData
     */
    chooseInstruction(row) {
      this.currentIns = row
      let copyFlowMainData = cloneDeep(this.flowMainData)
      Object.values(copyFlowMainData).forEach((e) => {
        e.typeId = row.id
      })
      store.commit('flowManagement/SET_FLOW_MAIN_DATA', copyFlowMainData)
    },
  },
  watch: {
    satelliteId: {
      immediate: true,
      handler() {
        /* 刷新指令分类 */
        this.currentIns = null
        this.getInstructionGroup()
      },
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.message-label {
  margin-bottom: 4px;
  font-size: 14px;
  height: 32px;
  line-height: 32px;
  color: #444;
}
.tab-container {
  height: 400px;
}

/* 标红被禁用的指令 */
.instructionDisabled {
  width: 100%;
  height: 100%;
  color: darkred;
}

/* 指令搜索框 */
.ins-search-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  height: 30px;

  p {
    font-size: 13px;
    font-weight: bold;
    color: #515a6e;
    vertical-align: middle;
    margin-right: 2%;
  }

  .el-input {
    width: 85%;

    input {
      height: 36px;
      width: 100%;
    }
  }
}

/* 指令选择结果 */
.ins-select-result {
  span:first-child {
    font-size: 13px;
    font-weight: bold;
    color: #515a6e;
    margin-left: 2%;
  }
  span:nth-child(2) {
    font-size: 13px;
  }
}

/* 指令table */
.ins-table {
  /deep/ td {
    .cell {
      height: 100%;
      padding: 0 !important;
      user-select: none;
      cursor: pointer;

      div {
        height: 100%;
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }
  }
}

/* el-tabs样式 */
/deep/ .el-tabs__header {
  width: 20%;
  height: 100%;
  min-width: 100px;
  margin-right: 1px !important;

  .el-tabs__nav-wrap {
    padding: 0 !important;
  }

  .el-tabs__nav-prev,
  .el-tabs__nav-next {
    display: none;
  }

  .el-tabs__nav {
    height: 100%;
    overflow-y: scroll;
  }
}

/* el-tabs中的选项item */
/deep/ .el-tabs__item {
  color: gray;
  font-size: 12px;
  text-align: center !important;
}
</style>
