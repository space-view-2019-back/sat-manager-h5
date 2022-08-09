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
      <!-- 自定义注入数据pane -->
      <el-tab-pane
        style="padding: 15px"
        name="自定义注入数据"
        label="自定义注入数据"
        key="自定义注入数据"
      >
        <el-form label-width="75px" size="medium">
          <el-form-item label="数据类型:">
            <el-select v-model="dataBlock.type">
              <el-option :key="3" label="程控指令块" :value="3" />
              <el-option :key="4" label="程控数据块" :value="4" />
            </el-select>
          </el-form-item>
          <el-form-item label="数据描述:">
            <el-input size="medium" v-model="dataBlock.description"></el-input>
          </el-form-item>
          <el-form-item label="数据内容:">
            <el-input
              type="textarea"
              :rows="8"
              resize="none"
              v-model="dataBlock.content"
              placeholder="请输入遥测注入数据，例如：03A240FF00B00004111099B69C90033FAD202FBE0511ADEF68191099B775F002000000010C02AAAAAAAA191099B779F00501030303AAAAAAAAAAAA191099B77DF0060101090AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA447B"
            />
          </el-form-item>
        </el-form>
        <div style="float: right">
          <el-button type="primary" size="small" plain @click="addDataBlock">
            确认添加
          </el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import MessageLabel from 'components/MessageLabel'
import InstructionModel from 'api/sat-instruction/InstructionModel'

export default {
  components: {
    MessageLabel,
  },
  props: {
    satelliteId: {
      type: Number,
    },
    isShowInsContent: {
      type: Boolean,
      default: false,
    },
    hasManagePermissions: {
      type: Boolean,
      default: false,
    },
    instructionData: {
      type: Array,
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
    }
  },
  computed: {
    getCurrentInsShow() {
      return this.instructionData[0].behaviors.currentPrivateIns?.name
    },
    getCurrentInsDetail() {
      return `${this.instructionData[0].behaviors.currentPrivateIns?.code} - ${this.instructionData[0].behaviors.currentPrivateIns?.name}`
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
     * 添加自定义注入数据
     */
    addDataBlock() {
      let content = this.dataBlock.content.replaceAll(/\s*/g, '')
      console.log(content)
      if (!content.startsWith('03')) {
        this.$toastUtil.showMessage('自定义上注数据格式错误，不以03开头,', 'error')
        return
      }
      if (content.length % 32 !== 0) {
        this.$toastUtil.showMessage('自定义上注数据长度不正确，请检查长度,', 'error')
        return
      }
      let ins = {
        code: 'Block',
        name: this.dataBlock.description,
        content: content,
        type: this.dataBlock.type,
        instructionSendType: true,
        uuid: this.$fun.getUUID(),
      }
      this.$emit('chooseInstruction', ins)
      this.$toastUtil.showMessage('自定义上注数据添加成功,', 'success')
      this.dataBlock.description = ''
      this.dataBlock.content = ''
      this.dataBlock.type = 3
    },
    async removeInstruction(id) {
      let promise = await InstructionModel.removeInstruction(id)
      if (promise.data.status) {
        this.$toastUtil.showSuccessMessage('系统指令删除成功!')
        await this.getInstructionGroup(false)
      }
    },
    /**
     * 选择指令
     */
    chooseInstruction(row) {
      this.$emit('chooseInstruction', row)
    },
  },
  watch: {
    satelliteId: {
      immediate: true,
      handler() {
        /* 刷新指令分类 */
        this.getInstructionGroup()
      },
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.message-label {
  margin-bottom: 4px;
  font-size: 12px;
  height: 24px;
  line-height: 24px;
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
