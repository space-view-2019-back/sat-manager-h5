<template>
  <div class="flow-editor-node condition">
    <div class="flow-editor-node-container">
      <div class="larkflowpath node-condition">
        <div class="larkflow-filter-container" @click="handleCard">
          <i class="el-icon-close filter-close" @click.stop="delBranch"></i>
          <div class="node-condition-con">
            <span style="font-weight: bold">条件设置</span>
            <div class="condition-content">
              <span>{{ getPreFormula }}</span>
            </div>
          </div>
        </div>
        <!-- 删除分支时的蒙版 -->
        <div v-if="isShowMask" :class="{ 'condition-mask': isShowMask }">
          <el-button @click="isShowMask = false" size="small">取消</el-button>
          <el-button @click="confirmDelBranch" size="small">删除</el-button>
        </div>
      </div>
    </div>
    <div class="bottom-v-line"></div>
    <i class="el-icon-circle-plus-outline add-node-btn" @click="addCard"></i>
  </div>
</template>
<script>
export default {
  components: {},
  mixins: [],
  props: {
    data: Object,
  },
  data() {
    return {
      isShowMask: false,
    }
  },
  watch: {},
  computed: {
    getPreFormula() {
      return this.data.preFormula
    },
  },
  methods: {
    handleCard() {
      console.log(this.data)
      this.$EventBus.$emit('showApplicationFault', this.data)
    },
    addCard() {
      this.$EventBus.$emit('addCard', this.data)
    },
    handleCondition() {},
    /**
     * 删除分支（条件）
     */
    delBranch() {
      this.isShowMask = true
    },
    confirmDelBranch() {
      this.$EventBus.$emit('delBranch', this.data)
      this.isShowMask = false
    },
  },
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped>
.condition-content {
  height: 42px;
  overflow-y: scroll;
}
.condition-mask {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  height: 102px;
  width: 310px;
  left: 0;
  top: 0;
  border-radius: 8px;
  background-color: rgba(0, 0, 0, 0.8);
  .el-button:nth-child(1) {
    background-color: transparent;
    color: #fff;
  }
}
</style>
