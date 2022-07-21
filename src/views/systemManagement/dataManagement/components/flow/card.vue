<template>
  <div class="flow-editor-node approval">
    <div class="flow-editor-node-container">
      <div v-if="handleCondition(data)">
        <div class="larkflowpath node-card" style="background: rgb(51, 112, 255)">
          <!-- 隐藏第一个卡片，第一个卡片设置特殊stepId:'t' -->
          <span class="guanbi" v-if="data.stepId !== 't'">
            <i class="el-icon-close filter-close" @click="delCard"></i>
          </span>
          <div class="steps-ui-card-head">
            <div class="steps-ui-card-head-img-wrap">
              <img :src="data.group && data.group.groupIcon" />
            </div>
            <div class="h3">{{ data.group && data.group.groupName }}</div>
          </div>
          <div class="sel-wrap-uicard">
            <div class="sel-wrap-uicard-sel" @click="handleCard">
              <i class="el-icon-setting Action"></i>
              <span class="text">{{ data.behavior && data.behavior.behaviorName }}</span
              ><i class="el-icon-arrow-right rightarrow"></i>
            </div>
          </div>
        </div>
      </div>
      <!-- 空模板 -->
      <div v-else>
        <div class="larkflow-steps-empty-card">
          <div class="larkflow-steps-empty-card-title">选择操作</div>
          <span class="guanbi">
            <i class="el-icon-close filter-close" @click="delCard"></i>
          </span>
          <div class="larkflow-steps-empty-card-area">
            <el-button type="primary" icon="el-icon-plus" circle></el-button>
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
    data: Object,
  },
  data() {
    return {}
  },
  watch: {},
  computed: {},
  methods: {
    handleCondition(data) {
      return !!data.group.groupName
    },
    handleCard() {
      this.$EventBus.$emit('showApplication')
    },
    delCard() {
      console.log('删除卡片', this.data)
    },
  },
  created() {},
  mounted() {},
}
</script>
<style lang="scss" scoped>
</style>
