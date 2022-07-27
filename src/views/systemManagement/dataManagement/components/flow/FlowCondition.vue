<template>
  <div class="flow-editor-node condition">
    <div class="flow-editor-node-container">
      <div class="larkflowpath node-condition">
        <div class="larkflow-filter-container">
          <i class="el-icon-close filter-close" @click="delBranch"></i>
          <div class="node-condition-con">
            <p v-if="handleCondition(data)" class="p">
              <em class="em">发送人</em>
              <span class="span">(文本)包含</span>
              <span class="span">as</span>
            </p>

            <div v-else class="node-condition-con-empty">
              <p class="p" title="工作流可进入该分支，无条件限制">
                工作流可进入该分支，无条件限制
              </p>
              <el-button
                class="node-condition-con-empty-btn"
                type="primary"
                plain
                round
                size="mini"
              >
                设置条件
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="bottom-v-line"></div>
    <el-tooltip placement="right">
      <div slot="content">
        <el-button type="text">操作</el-button>
        <el-button type="text">分支</el-button>
      </div>
      <i class="el-icon-circle-plus-outline add-node-btn"></i>
    </el-tooltip>
  </div>
</template>
<script>
export default {
  components: {},
  mixins: [],
  props: {
    data: [Array, Object],
  },
  data() {
    return {}
  },
  watch: {},
  computed: {},
  methods: {
    handleCondition(data) {
      let filters = data && JSON.parse(data.form.filters)
      return filters.length > 0
    },
    /**
     * 删除分支（条件）
     */
    delBranch() {
      this.$EventBus.$emit('delBranch', this.data)
    },
  },
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped></style>
