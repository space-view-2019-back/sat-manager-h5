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
            <span>{{ getParamDetail }}</span>
          </div>
          <!-- 2. 条件 -->
          <div class="step-front-condition" v-if="index === 1">
            {{ getFrontFormula }}
          </div>
          <!-- 3. 处置 -->
          <div class="step-handle" v-if="index === 2">
            <div class="successHandle">
              <h3>成功处置：</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getFrontSuccessHandleTags"
                  type="success"
                  style="margin-left: 4px;"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
              </div>
            </div>
            <div class="failHandle">
              <h3>失败处置：</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getFrontFailHandleTags"
                  type="success"
                  style="margin-left: 4px;"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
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
              <h3>成功处置：</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getBackSuccessHandleTags"
                  type="success"
                  style="margin-left: 4px;"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
              </div>
            </div>
            <div class="failHandle">
              <h3>失败处置：</h3>
              <div>
                <el-tag
                  v-for="(item, index) in getBackFailHandleTags"
                  type="success"
                  style="margin-left: 4px;"
                  :key="index"
                >
                  {{ item }}
                </el-tag>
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
  components: {},
  mixins: [],
  props: {
    records: Object,
    index: Number,
  },
  data() {
    return {
      /* true:指令判读，false:卫星健康判读 */
      intFlag: true, //
      /* true:公共前后判 | 参数判读报警，false:公共前后判 | 故障诊断处置 */
      insFlag: true,
      intDetailFlag: true,
      stepLabelMap: {
        5: [
          '指令选择',
          '指令前判配置',
          '指令前判处置',
          '指令后判配置',
          '指令后判处置',
        ],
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
    /* 获取参数详情 */
    getParamDetail() {
      let preType = Object.keys(this.records)[0]
      if ((preType == 101 || preType == 111) && this.currentParam['paraCode']) {
        return `已选参数： ${this.currentParam['paraCode']} - ${this.currentParam['paraName']}`
      }
    },
    /* 获取前判公式 */
    getFrontFormula() {
      let formula = Object.values(this.records)[0]['formula']
      return formula
    },
    /* 获取前判处置 */
    getFrontSuccessHandleTags() {
      let successHandleConfig = Object.values(this.records)[0][
        'successHandleConfig'
      ]
      let tagNameArr = []
      successHandleConfig.forEach((e) => {
        if (e.selected) {
          tagNameArr.push(e.title)
        }
      })
      return tagNameArr
    },
    getBackSuccessHandleTags() {
      let successHandleConfig = Object.values(this.records)[1][
        'successHandleConfig'
      ]
      let tagNameArr = []
      successHandleConfig.forEach((e) => {
        if (e.selected) {
          tagNameArr.push(e.title)
        }
      })
      return tagNameArr
    },
    getFrontFailHandleTags() {
      let failHandleConfig = Object.values(this.records)[0]['failHandleConfig']
      let tagNameArr = []
      failHandleConfig.forEach((e) => {
        if (e.selected) {
          tagNameArr.push(e.title)
        }
      })
      return tagNameArr
    },
    getBackFailHandleTags() {
      let failHandleConfig = Object.values(this.records)[1]['failHandleConfig']
      let tagNameArr = []
      failHandleConfig.forEach((e) => {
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
    getInsTypeStr() {
      return '测试'
    },
  },
  methods: {
    handleCard(index) {
      this.$EventBus.$emit('showApplication')
      store.commit('flowManagement/SET_CURRENT_STEP', index + 1)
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
  padding: 10px;
  border: 1px dotted #8b8b8b;
  border-radius: 5px;
  background-color: #e7f7ff;
  overflow: auto;
  .step-category {
    display: flex;
    flex-direction: column;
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
