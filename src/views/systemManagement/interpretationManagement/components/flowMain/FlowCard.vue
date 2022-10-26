<template>
  <div class="flow-editor-node approval">
    <div class="flow-editor-node-container" @click="handleCard(index)">
      <div
        class="larkflow-steps-empty-card"
        :class="{ activeCard: isActiveCard, validatePass: getValidatePass }"
      >
        <div class="larkflow-steps-empty-card-title">
          {{ getHandleTypeLabel }}
        </div>
        <!-- 有数据时，显示数据内容 -->
        <div class="larkflow-steps-card-area" v-if="getValidatePass">
          <!-- 1. 选择分类 -->
          <div class="step-category" v-if="index === 0">
            <span>{{ getCategoryDesc }}</span>
            <span>{{ getInsDetail }}</span>
            <span>{{ getRuleDesc }}</span>
          </div>
          <!-- 2. 条件 -->
          <div class="step-front-condition" v-if="index === 1">
            {{ getFrontFormula }}
          </div>
          <!-- 3. 处置 -->
          <div class="step-handle" v-if="index === 2">
            <div class="successHandle">
              <h3 v-if="getFrontSuccessHandleTags.length">【成功处置】</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getFrontSuccessHandleTags"
                  size="small"
                  type="success"
                  style="margin-left: 4px"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
              </div>
              <div class="dingTalk-message" v-show="getDingTalkMsg('front', 'success')">
                消息内容：{{ getDingTalkMsg('front', 'success') }}
              </div>
              <div class="dingTalk-persons" v-show="getSelectPersons('front', 'success')">
                通知人员：{{ getSelectPersons('front', 'success') }}
              </div>
            </div>
            <div class="failHandle">
              <h3 v-if="getFrontFailHandleTags.length">【失败处置】</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getFrontFailHandleTags"
                  size="small"
                  type="success"
                  style="margin-left: 4px"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
              </div>
              <div class="dingTalk-message" v-show="getDingTalkMsg('front', 'fail')">
                消息内容：{{ getDingTalkMsg('front', 'fail') }}
              </div>
              <div class="dingTalk-persons" v-show="getSelectPersons('front', 'fail')">
                通知人员：{{ getSelectPersons('front', 'fail') }}
              </div>
            </div>
          </div>
          <!-- 4. 后判条件 -->
          <div class="step-front-condition" v-if="index === 3">
            {{ getBackFormula }}
          </div>
          <!-- 5. 后判处置 -->
          <div class="step-handle" v-if="index === 4">
            <div class="successHandle">
              <h3 v-if="getBackSuccessHandleTags.length">【成功处置】</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getBackSuccessHandleTags"
                  size="small"
                  type="success"
                  style="margin-left: 4px"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
              </div>
              <div class="dingTalk-message" v-if="getDingTalkMsg('back', 'success')">
                消息内容：{{ getDingTalkMsg('back', 'success') }}
              </div>
              <div class="dingTalk-persons" v-show="getSelectPersons('back', 'success')">
                通知人员：{{ getSelectPersons('back', 'success') }}
              </div>
            </div>
            <div class="failHandle">
              <h3 v-if="getBackFailHandleTags.length">【失败处置】</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getBackFailHandleTags"
                  size="small"
                  type="success"
                  style="margin-left: 4px"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
              </div>
              <div class="dingTalk-message" v-if="getDingTalkMsg('back', 'fail')">
                消息内容：{{ getDingTalkMsg('back', 'fail') }}
              </div>
              <div class="dingTalk-persons" v-show="getSelectPersons('back', 'fail')">
                通知人员：{{ getSelectPersons('back', 'fail') }}
              </div>
            </div>
          </div>
        </div>
        <!-- 无数据时，显示按钮 -->
        <div v-else class="larkflow-steps-empty-card-area">
          <el-button type="primary" icon="el-icon-plus" circle></el-button>
        </div>
      </div>
    </div>
    <!-- 垂直线 -->
    <div class="bottom-v-line"></div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import store from 'store/store'

export default {
  props: {
    records: {
      type: Object,
      default: () => {
        return {}
      },
    },
    index: Number,
  },
  data() {
    return {
      stepLabelMap: {
        5: ['指令选择', '指令前判配置', '指令前判处置', '指令后判配置', '指令后判处置'],
        3: ['选择分类', '条件设置', '设置规则'],
      },
      categoryMap: {
        11: '直接指令公共前/后判',
        21: '间接指令公共前/后判',
        31: '程控数据块公共前/后判',
        41: '程控指令块公共前/后判',
        51: '指令私有前/后判',
        61: '故障指令私有前/后判',
        71: '故障指令组私有前/后判',
        101: '遥测参数判读规则',
        111: '自定义参数判读规则',
        201: '故障判读规则',
      },
    }
  },
  computed: {
    ...mapState({
      cardCount: (state) => state.flowManagement.cardCount,
      currentStep: (state) => state.flowManagement.currentStep,
      currentPrivateIns: (state) => state.flowManagement.currentPrivateIns,
      currentParam: (state) => state.flowManagement.currentParam,
      userOptions: (state) => state.flowManagement.userOptions,
    }),
    /* 获取分类描述 */
    getCategoryDesc() {
      let currentCategory = Object.keys(this.records)[0]
      return `当前分类： ${this.categoryMap[currentCategory]}`
    },
    /* 获取指令详情 */
    getInsDetail() {
      let isPrivateIns = Object.keys(this.records)[0] == 51
      if (isPrivateIns && this.currentPrivateIns['code']) {
        return `已选指令： ${this.currentPrivateIns['code']} - ${this.currentPrivateIns['name']}`
      }
    },
    /* 获取规则描述 */
    getRuleDesc() {
      let preJudgeObj = Object.values(this.records)[0]
      if (preJudgeObj.type == 101 || preJudgeObj.type == 111) {
        return `规则描述： ${preJudgeObj.ruleDesc}`
      }
    },
    /* 获取前判公式 */
    getFrontFormula() {
      let formula = Object.values(this.records)[0]['formula']
      return formula
    },
    /* 获取钉钉消息内容 */
    getDingTalkMsg() {
      return (type, status) => {
        let recordsArr = Object.values(this.records)
        if (type === 'front') {
          if (status === 'success') {
            return recordsArr[0].successHandleConfig[0]?.children[0].message
          } else {
            return recordsArr[0].failHandleConfig[0]?.children[0].message
          }
        } else {
          if (status === 'success') {
            return recordsArr[1].successHandleConfig[0]?.children[0].message
          } else {
            return recordsArr[1].failHandleConfig[0]?.children[0].message
          }
        }
      }
    },
    /* 根据id获取通知人员 */
    getSelectPersons() {
      return (type, status) => {
        let recordsArr = Object.values(this.records)
        let userIdArr = []
        let nicknamesStr = ''
        if (type === 'front') {
          if (status === 'success') {
            userIdArr =
              recordsArr[0].successHandleConfig[0].children[1].persons.split(',')
          } else {
            userIdArr = recordsArr[0].failHandleConfig[0].children[1].persons.split(',')
          }
        } else {
          if (status === 'success') {
            userIdArr =
              recordsArr[1].successHandleConfig[0].children[1].persons.split(',')
          } else {
            userIdArr = recordsArr[1].failHandleConfig[0].children[1].persons.split(',')
          }
        }
        this.userOptions.forEach((e) => {
          if (userIdArr.includes(e.value)) {
            nicknamesStr = e.label + ' ' + nicknamesStr
          }
        })
        return nicknamesStr
      }
    },
    /* 获取前判处置 */
    getFrontSuccessHandleTags() {
      let successHandleConfig = Object.values(this.records)[0].successHandleConfig
      let tagNameArr = []
      successHandleConfig?.forEach((e) => {
        if (e.selected) {
          tagNameArr.push(e.title)
        }
      })
      return tagNameArr
    },
    getBackSuccessHandleTags() {
      let successHandleConfig = Object.values(this.records)[1].successHandleConfig
      let tagNameArr = []
      successHandleConfig?.forEach((e) => {
        if (e.selected) {
          tagNameArr.push(e.title)
        }
      })
      return tagNameArr
    },
    getFrontFailHandleTags() {
      let failHandleConfig = Object.values(this.records)[0].failHandleConfig
      let tagNameArr = []
      failHandleConfig?.forEach((e) => {
        if (e.selected) {
          tagNameArr.push(e.title)
        }
      })
      return tagNameArr
    },
    getBackFailHandleTags() {
      let failHandleConfig = Object.values(this.records)[1].failHandleConfig
      let tagNameArr = []
      failHandleConfig?.forEach((e) => {
        if (e.selected) {
          tagNameArr.push(e.title)
        }
      })
      return tagNameArr
    },
    /* 获取后判公式 */
    getBackFormula() {
      let formula = Object.values(this.records)[1]['formula']
      return formula
    },
    getValidatePass() {
      switch (this.index) {
        /* 指令选择 */
        case 0:
          return true
        /* 指令前判配置 */
        case 1:
          if (this.getFrontFormula) {
            return true
          } else {
            return false
          }
        /* 前判处置 */
        case 2:
          let frontSuccessChecked = this.getFrontSuccessHandleTags.length > 0
          let frontFailChecked = this.getFrontFailHandleTags.length > 0
          if (frontSuccessChecked || frontFailChecked) {
            return true
          } else {
            return false
          }
        /* 指令后判配置 */
        case 3:
          if (this.getBackFormula) {
            return true
          } else {
            return false
          }
        /* 后判处置 */
        case 4:
          let backSuccessChecked = this.getBackFailHandleTags.length > 0
          let backFailChecked = this.getBackSuccessHandleTags.length > 0
          if (backSuccessChecked || backFailChecked) {
            return true
          } else {
            return false
          }
        default:
          return true
      }
    },
    /* 获取卡片处理标题 */
    getHandleTypeLabel() {
      return this.stepLabelMap[this.cardCount][this.index]
    },
    isActiveCard() {
      return this.index === this.currentStep - 1
    },
  },
  methods: {
    handleCard(index) {
      store.commit('flowManagement/SET_CURRENT_STEP', index + 1)
      this.$nextTick(() => {
        this.$EventBus.$emit('showApplication')
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.activeCard {
  border: 1px solid #00ee00 !important;
}
.validatePass {
  background-color: #3370ff !important;
  .larkflow-steps-empty-card-title {
    color: #fff !important;
  }
}
.larkflow-steps-card-area {
  color: #555;
  width: 276px;
  height: 98px;
  padding: 4px 6px;
  border: 1px dotted #8b8b8b;
  border-radius: 5px;
  background-color: #e7f7ff;
  overflow: auto;
  .step-category {
    display: flex;
    flex-direction: column;
  }
  .step-handle {
    .dingTalk-message,
    .dingTalk-persons {
      padding-left: 8px;
      white-space: nowrap;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .step-front-condition {
    display: flex;
    flex-direction: column;
    word-wrap: break-word;
    div {
      display: flex;
      justify-content: space-between;
      word-wrap: break-word;
      span:nth-child(2) {
        color: red;
      }
    }
  }
}
</style>
