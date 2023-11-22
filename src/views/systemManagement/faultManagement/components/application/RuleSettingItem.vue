<template>
  <div class="rule-container">
    <!-- 处置选项 -->
    <div class="rule-option">
      <div class="rule-option-title" :class="{ isFailClass }">{{ getHandleTitle }}</div>
      <el-select
        v-model="ruleValue"
        @change="changeRule"
        placeholder="请选择处置选项"
        multiple
      >
        <el-option
          v-for="item in ruleOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </div>
    <!-- 钉钉报警 -->
    <div class="ding-talk" v-if="isDingTalk">
      <span class="ding-talk-title">{{ ruleOptions[0].label }}</span>
      <div
        class="ding-talk-content"
        v-for="(item, index) in dingTalkOptions"
        :key="index"
      >
        <span>{{ item.name }}</span>
        <el-input
          v-if="item.component === 'input'"
          :placeholder="item.placeholder"
          v-model="message"
          @change="inputMessage"
        ></el-input>
        <el-select
          v-if="item.component === 'UserSelect'"
          v-model="persons"
          @change="changePersons"
          :placeholder="item.placeholder"
          multiple
          filterable
        >
          <el-option
            v-for="item in userOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </div>
    </div>
    <!-- 自动处置 -->
    <div class="auto-handle" v-if="isAutoHandle">
      <span class="auto-handle-title">{{ ruleOptions[2].label }}</span>
      <div
        class="auto-handle-content"
        v-for="(item, index) in autoHandleOptions"
        :key="index"
      >
        <span>{{ item.name }}</span>
        <el-button
          type="primary"
          plain
          size="small"
          v-if="item.component === 'InsQueueConfig'"
          :loading="isLoading"
          @click="showConfigDialog"
        >
          配置
        </el-button>
        <el-switch
          v-if="item.component === 'switch'"
          v-model="needConfirm"
          @change="changeSwitch"
        ></el-switch>
      </div>
    </div>
    <!-- 规则配置 -->
    <el-dialog
      title="故障指令配置"
      append-to-body
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :destroy-on-close="true"
      :show-close="false"
      custom-class="instruction-config-dialog"
    >
      <div class="instruction-config-content">
        <flowMainFault :faultInsConfig="faultInsConfig" />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelConfig">取 消</el-button>
        <el-button type="primary" @click="confirmConfig">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import flowMainFault from 'views/systemManagement/interpretationManagement/components/flowMainFault'
import { cloneDeep } from 'lodash'
import { mapState } from 'vuex'

export default {
  components: { flowMainFault },
  props: {
    currentConfig: Array,
    userOptions: Array,
    status: String,
    type: Number,
  },
  data() {
    return {
      ruleValue: [],
      ruleOptions: [],
      dingTalkOptions: [],
      message: '',
      persons: [],
      autoHandleOptions: [],
      needConfirm: false,
      dialogVisible: false,
      faultInsConfig: [],
      faultInsConfigBackup: [],
      isLoading: false,
    }
  },
  computed: {
    ...mapState({
      flowMainData: (state) => state.flowManagement.flowMainData,
    }),
    isDingTalk() {
      return this.currentConfig[0].selected
    },
    isInstructionQueue() {
      return this.currentConfig[1].selected
    },
    isAutoHandle() {
      if (this.currentConfig.length === 3) {
        return this.currentConfig[2].selected
      }
    },
    getHandleTitle() {
      return this.status === 'success' ? '成功处置' : '失败处置'
    },
    isFailClass() {
      return this.status === 'fail' ? true : false
    },
  },
  created() {
    this.initData()
  },
  methods: {
    /**
     * 初始化数据
     */
    initData() {
      this.ruleValue = []
      this.ruleOptions = this.currentConfig.map((e) => {
        return {
          value: e.title,
          label: e.title,
        }
      })
      /* 如果类别是101或111，移除暂停指令队列 */
      if (this.type === 101 || this.type === 111) {
        this.ruleOptions.splice(1, 1)
      }
      this.currentConfig.forEach((e) => {
        if (e.selected) {
          this.ruleValue.push(e.title)
        }
        if (e.title === '钉钉报警' && e.selected) {
          this.message = e.children[0].message
          if (e.children[1].persons) {
            this.persons = e.children[1].persons.split(',')
          }
        } else if (e.title === '自动处置') {
          /* 交互式确认先不设置 */
          // this.needConfirm = e.children[1].needConfirm
        }
      })
      this.dingTalkOptions = this.currentConfig[0].children
      this.autoHandleOptions = this.currentConfig[2]?.children
      this.faultInsConfig = this.currentConfig[2]?.children[0].config
      /* 备份一份，取消时利用备份数据 */
      this.faultInsConfigBackup = cloneDeep(this.faultInsConfig)
    },
    /**
     * 勾选规则类型
     */
    changeRule(ruleType) {
      this.currentConfig.forEach((e) => {
        if (ruleType.includes(e.title)) {
          e.selected = true
        } else {
          e.selected = false
        }
      })
    },
    /**
     * 修改钉钉报警信息内容
     */
    inputMessage(message) {
      this.currentConfig[0].children[0].message = message
    },
    /**
     * 选择通知人员
     */
    changePersons(personIds) {
      let personIdsStr = personIds.join(',')
      this.currentConfig[0].children[1].persons = personIdsStr
    },
    /**
     * 交互式确认按钮切换
     */
    changeSwitch(flag) {
      this.currentConfig[2].children[1].needConfirm = flag
    },
    /**
     * 取消配置, 将备份旧数据替换新数据
     */
    cancelConfig() {
      this.updateVuexData(cloneDeep(this.faultInsConfigBackup))
      this.dialogVisible = false
    },
    /**
     * 故障指令配置确认
     */
    confirmConfig() {
      this.faultInsConfigBackup = cloneDeep(this.faultInsConfig)
      this.dialogVisible = false
    },
    updateVuexData(config) {
      let flowMainData = this.$store.state.flowManagement.flowMainData
      Object.values(flowMainData)[0].successHandleConfig[2].children[0].config = config
      this.faultInsConfig = config
    },
    /**
     * 显示故障指令配置对话框
     */
    showConfigDialog() {
      this.dialogVisible = true
    },
    /**
     * 回显故障指令配置中的preFormulaInfo和postFormulaInfo
     */
    // async getFormulaInfo(config) {
    //   for (let i = 0; i < config.length; i++) {
    //     let e = config[i]
    //     if (e.type === 'instruction') {
    //       if (e.preFormula) {
    //         let promise = await watchRule.analysisExp(e.preFormula)
    //         if (promise.data.status) {
    //           e.preFormulaInfo = promise.data.info
    //         }
    //       }
    //       if (e.postFormula) {
    //         let promise = await watchRule.analysisExp(e.postFormula)
    //         if (promise.data.status) {
    //           e.postFormulaInfo = promise.data.info
    //         }
    //       }
    //     } else if ((e.type = 'branch')) {
    //       for (let j = 0; j < e.children.length; j++) {
    //         const group = e.children[j]
    //         if (group.preFormula) {
    //           let promise = await watchRule.analysisExp(group.preFormula)
    //           if (promise.data.status) {
    //             group.preFormulaInfo = promise.data.info
    //           }
    //         }
    //         await this.getFormulaInfo(group.children)
    //       }
    //     }
    //   }
    // },
  },
}
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
.rule-container {
  border: 1px solid #ccc;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 18px;
  .rule-option {
    margin-bottom: 22px;
    &-title {
      font-size: 18px;
      margin-bottom: 8px;
      font-family: '微软雅黑';
      color: #409eff;
    }
    .el-select {
      width: 100%;
    }
  }
  .isFailClass {
    color: red;
  }
  .ding-talk {
    border: 1px dotted #ddd;
    border-radius: 4px;
    background-color: #f2f2f2;
    padding: 10px;
    margin-bottom: 10px;
    color: #444;
    &-title {
      display: block;
      font-size: 16px;
      margin-bottom: 12px;
      font-family: '微软雅黑';
    }
    &-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
      span {
        flex-shrink: 0;
      }
      .el-input {
        width: 85%;
      }
      .el-select {
        width: 85%;
      }
    }
  }
  .auto-handle {
    border: 1px dotted #ddd;
    border-radius: 4px;
    background-color: #f2f2f2;
    padding: 10px;
    color: #444;
    &-title {
      display: block;
      font-size: 16px;
      margin-bottom: 12px;
      font-family: '微软雅黑';
    }
    &-content {
      display: flex;
      align-items: center;
      height: 40px;
      span {
        display: inline-block;
        width: 86px;
        flex-shrink: 0;
      }
      .el-button {
        margin-left: 20px;
        width: 100px;
      }
      .el-switch {
        margin-left: 20px;
      }
    }
  }
}
.el-dialog__wrapper {
  z-index: 10001 !important;
}
::v-deep .instruction-config-dialog {
  width: 99vw;
  margin: 1vh auto !important;
  .el-dialog__body {
    padding: 0px 20px 10px;
  }
  .instruction-config-content {
    height: calc(98vh - 136px);
    width: 100%;
    background-color: #f5f6f7;
    overflow: scroll;
    position: relative;
    scroll-behavior: smooth;
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
      background-color: #f5f5f5;
      display: unset !important;
    }
    /* 滚动槽 */
    &::-webkit-scrollbar-track {
      border-radius: 4px;
    }
    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      cursor: pointer;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.1);
    }
  }
}
</style>
