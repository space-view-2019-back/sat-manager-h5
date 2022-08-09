<template>
  <div class="flow-editor-node approval">
    <div class="flow-editor-node-container">
      <div
        class="larkflow-steps-empty-card"
        :class="{ activeCard: isActiveCard, validatePass: data.behaviors.isValidatePass }"
      >
        <div class="larkflow-steps-empty-card-title">{{ data.handleTypeLabel }}</div>
        <span class="guanbi" v-if="data.stepId !== 't' && data.isDrawer">
          <i class="el-icon-close filter-close" @click="delCard"></i>
        </span>
        <!-- 有数据时，显示数据内容 -->
        <div
          class="larkflow-steps-card-area"
          v-if="data.behaviors.isValidatePass"
          @click="handleCard"
        >
          <span>判读类型：{{ getInsTypeStr }}</span>
          <span>指令详情：{{ getInsDetail}}</span>
        </div>
        <!-- 有数据时，显示数据内容 -->
        <div v-else class="larkflow-steps-empty-card-area" @click="handleCard">
          <el-button type="primary" icon="el-icon-plus" circle></el-button>
        </div>
      </div>
    </div>
    <!-- 垂直线 -->
    <div class="bottom-v-line"></div>
    <!-- 添加操作或分支 -->
    <div v-if="data.isDrawer">
      <i
        class="el-icon-circle-plus-outline add-node-btn"
        @click="addBranchOrCard('card')"
      ></i>
      <el-tooltip placement="right">
        <div slot="content">
          <el-button type="text" @click="addBranchOrCard('card')">操作</el-button>
          <el-button type="text" @click="addBranchOrCard('branch')">分支</el-button>
        </div>
        <i class="el-icon-circle-plus-outline add-node-btn"></i>
      </el-tooltip>
    </div>
  </div>
</template>
<script>
import { mapState } from 'vuex'
export default {
  components: {},
  mixins: [],
  props: {
    data: Object,
  },
  data() {
    return {}
  },
  watch: {},
  computed: {
    ...mapState({
      currentStep: (state) => state.flowManagement.currentStep,
    }),
    isActiveCard() {
      return !this.data.isDrawer && this.data.handleTypeValue === this.currentStep
    },
    getInsTypeStr() {
      let insTypeStr =
        this.data.behaviors.interpretationType === 1 ? '指令判读' : '卫星健康判读'
      if (this.data.behaviors.interpretationType === 1) {
        insTypeStr +=
          this.data.behaviors.instructionDetail === 1
            ? ' - 指令公共前/后判'
            : ' - 指令私有前/后判'
      } else {
        insTypeStr += this.data.behaviors.instructionDetail === 1 ? '参数判读报警' : '故障诊断处置'
      }
      return insTypeStr
    },
    getInsDetail() {
      return this.data.behaviors.currentIns.name
    }
  },
  methods: {
    handleCard() {
      this.$EventBus.$emit('showApplication')
    },
    delCard() {
      this.$EventBus.$emit('delCard', this.data.stepId)
    },
    /**
     * 添加分支或操作
     * @param { 'branch' | 'card' } type
     */
    addBranchOrCard(type) {
      if (type === 'branch') {
        this.$EventBus.$emit('addBranch', this.data.stepId)
      } else {
        this.$EventBus.$emit('addCard', this.data.stepId)
      }
    },
  },
  created() {},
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
  background-color: #f3f3f3;
}
</style>
