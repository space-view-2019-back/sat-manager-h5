<template>
  <div>
    <el-drawer
      title="编辑"
      ref="drawer"
      :visible.sync="drawerVisible"
      :modal="false"
      :show-close="false"
      direction="rtl"
    >
      <div class="drawer-content">
        <div>内容区域</div>
        <div class="drawer-footer">
          <el-button @click="cancelForm">取 消</el-button>
          <el-button type="primary" @click="handleConfirm" :loading="loading">{{
            loading ? "提交中 ..." : "确 定"
          }}</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script>
export default {
  components: {},
  data() {
    return {
      drawerVisible: false,
      loading: false,
    }
  },
  mounted() {
    this.$EventBus.$on('showApplication',() => {
      console.log(123);
      this.drawerVisible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showApplication')
  },
  methods: {
    cancelForm() {
      this.loading = false
      this.drawerVisible = false
    },
    handleConfirm() {
      this.$refs.drawer.closeDrawer()
    },
  },
};
</script>

<style lang="scss" rel="stylesheet/scss" scoped>
  .el-drawer {
    width: 620px;
  }
  /deep/.el-drawer__header {
    font-size: 20px;
    font-weight: 700;
    color: #333;
  }
  .drawer-content {
    padding: 0 15px;
    height: calc(100vh - 100px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .drawer-footer {
      text-align: right;
    }
  }
</style>
