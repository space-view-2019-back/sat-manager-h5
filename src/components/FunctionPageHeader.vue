<!-- 星座信息面包屑+星座及卫星选择头 -->
<template>
  <div class="common-pager-header">
    <div class="pager-header-title">
      <!-- 面包屑 -->
      <el-button class="pager-header-title-btn" @click="toggleOpen">
        <slot name="breadcrumb">
          <el-breadcrumb separator=">">
            <!-- 星座/卫星信息面包屑 -->
            <el-breadcrumb-item>
              {{ selected.className }}
            </el-breadcrumb-item>
            <el-breadcrumb-item>{{ selected.name }}</el-breadcrumb-item>
          </el-breadcrumb>
        </slot>
        <slot name="others"></slot>
      </el-button>
      <div class="header-title-right">
        <slot name="header-title-right"></slot>
      </div>
    </div>

    <div class="pager-header-main" ref="content" :class="isOpen ? '' : 'pager-open'">
      <FunctionHeader @onNameChange="onNameChange" v-bind="$attrs">
        <template #extend>
          <slot name="extend"></slot>
        </template>
      </FunctionHeader>
      <slot></slot>
    </div>
  </div>
</template>

<script>
import store from 'store/store'
import { mapGetters } from 'vuex'
import FunctionHeader from 'components/FunctionHeader'

export default {
  name: 'FunctionPageHeader',
  components: {
    FunctionHeader,
  },
  data() {
    return {
      isOpen: false,
      path: null,
      selected: {
        className: '',
        name: '',
      },
    }
  },
  mounted() {
    this.path = this.$route.path
  },
  methods: {
    async onNameChange(selected) {
      // await store.dispatch('commonState/setSatellite', satellite)
      this.selected = { ...selected }
      this.$emit('onNameChange', this.selected)
    },
    toggleOpen() {
      this.isOpen = !this.isOpen
      setTimeout(
        () =>
          this.$nextTick(() => {
            const { offsetHeight: height } = this.$refs.content
            // 向父组件发送当前header的高度 不展开就是0
            this.$emit('onPageHeaderHeightChange', height)
          }),
        500
      )
    },
  },
  computed: {
    ...mapGetters(['satellite']),
  },
}
</script>
<style lang="scss" rel="stylesheet/scss" scoped>
.common-pager-header {
  width: 100%;

  .pager-header-title {
    position: relative;
    &:hover {
      background-color: #ecf5ff;
    }

    margin-top: 3px !important;
    padding: 0 !important;

    .pager-header-title-btn {
      width: 100%;

      ::v-deep  .el-breadcrumb__item {
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        align-items: center;
      }
    }

    .header-title-right {
      position: absolute;
      top: 0;
      right: 20px;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
  }

  .pager-header-main {
    overflow: hidden;
    transition: max-height 0.4s;
    max-height: 600px;
    background-color: #ffffff;
  }

  .pager-open {
    max-height: 0;
  }
}
</style>
