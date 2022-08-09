<template>
  <div class="flow-editor-node approval">
    <div class="flow-editor-node-container" @click="handleCard(index)">
      <div
        class="larkflow-steps-empty-card"
        :class="{ activeCard: isActiveCard, validatePass: data.behaviors.isValidatePass }"
      >
        <div class="larkflow-steps-empty-card-title">{{ data.handleTypeLabel }}</div>
        <!-- 有数据时，显示数据内容 -->
        <div class="larkflow-steps-card-area" v-if="data.behaviors.isValidatePass">
          <span>判读类型：{{ getInsTypeStr }}</span>
          <span v-show="getInsDetail">{{ getInsDetail }}</span>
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
    data: Object,
    index: Number,
  },
  data() {
    return {
      /* true:指令判读，false:卫星健康判读 */
      intFlag: true, //
      /* true:公共前后判 | 参数判读报警，false:公共前后判 | 故障诊断处置 */
      insFlag: true,
      intDetailFlag: true,
    }
  },
  watch: {},
  computed: {
    ...mapState({
      currentStep: (state) => state.flowManagement.currentStep,
    }),
    isActiveCard() {
      return this.data.handleTypeValue === this.currentStep
    },
    getInsTypeStr() {
      console.log()
      this.intFlag = this.data.behaviors.interpretationType === 1
      this.insFlag = this.data.behaviors.instructionDetail === 1
      this.intDetailFlag = this.data.behaviors.interpretationDetail === 1
      let insTypeStr = this.intFlag ? '指令判读' : '卫星健康判读'
      if (this.intFlag) {
        insTypeStr += this.insFlag ? ' - 指令公共前/后判' : ' - 指令私有前/后判'
      } else {
        insTypeStr += this.intDetailFlag ? ' - 参数判读报警' : ' - 故障诊断处置'
      }
      return insTypeStr
    },
    getInsDetail() {
      if (this.data.behaviors.interpretationType === 1) {
        /* 指令判读 */
        if (this.data.behaviors.instructionDetail === 1) {
          /* 指令公共前后判 */
          return '指令详情：' + this.data.behaviors.currentPublicIns.name
        } else {
          /* 指令私有前后判 */
          return '指令详情：' + this.data.behaviors.currentPrivateIns.name
        }
      } else {
        /* 卫星健康判读 */
        return
      }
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
  border: 1px solid #3370ff !important;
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
}
</style>
