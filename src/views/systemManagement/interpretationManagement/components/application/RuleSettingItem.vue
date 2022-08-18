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
          @input="inputMessage"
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
            v-for="item in personOptions"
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
          v-if="item.component === 'InsQueueConfig'"
          icon="el-icon-plus"
          @click="showDialog"
        ></el-button>
        <el-switch
          v-if="item.component === 'switch'"
          v-model="needConfirm"
          @change="changeSwitch"
        ></el-switch>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  props: {
    personOptions: Array,
    flowMainData: Object,
    label: String,
    status: String,
  },
  data() {
    return {
      currentConfig: [],
      ruleValue: [],
      ruleOptions: [],
      dingTalkOptions: [],
      message: '',
      persons: [],
      autoHandleOptions: [],
      needConfirm: false,
      /* 防抖定时器 */
      timer: null,
    }
  },
  computed: {
    isDingTalk() {
      return this.currentConfig[0].selected
    },
    isInstructionQueue() {
      return this.currentConfig[1].selected
    },
    isAutoHandle() {
      return this.currentConfig[2].selected
    },
    getHandleTitle() {
      return this.status === 'success' ? '成功处置' : '失败处置'
    },
    isFailClass() {
      return this.status === 'fail' ? true : false
    },
  },
  watch: {},
  created() {
    this.initConfig()
    this.initData()
  },
  mounted() {},
  beforeDestroy() {},
  methods: {
    /**
     * 初始化配置，
     */
    initConfig() {
      let flowMainDataValues = Object.values(this.flowMainData)
      if (this.label === 'front') {
        if (this.status === 'success') {
          this.currentConfig = flowMainDataValues[0]['successHandleConfig']
        } else {
          this.currentConfig = flowMainDataValues[0]['failHandleConfig']
        }
      } else {
        if (this.status === 'success') {
          this.currentConfig = flowMainDataValues[1]['successHandleConfig']
        } else {
          this.currentConfig = flowMainDataValues[1]['failHandleConfig']
        }
      }
    },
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
      this.currentConfig.forEach((e) => {
        if (e.selected) {
          this.ruleValue.push(e.title)
        }
        if (e.title === '钉钉报警') {
          this.message = e.children[0].message
          if (e.children[1].persons) {
            this.persons = e.children[1].persons.split(',')
          }
        } else if (e.title === '自动处置') {
          this.needConfirm = e.children[1].needConfirm
        }
      })
      this.dingTalkOptions = this.currentConfig[0].children
      this.autoHandleOptions = this.currentConfig[2].children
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
      this.timer && clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        this.currentConfig[0].children[0].message = message
      }, 1000)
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
    showDialog() {
      console.log(this.label)
    },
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
      margin-bottom: 10px;
      height: 40px;
      span {
        display: inline-block;
        width: 86px;
        flex-shrink: 0;
      }
      .el-button {
        margin-left: 20px;
        width: 120px;
      }
      .el-switch {
        margin-left: 20px;
      }
    }
  }
}
</style>
