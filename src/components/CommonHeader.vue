<template>
  <div class="common-header-component">
    <div style="display: flex;justify-content: space-between">
      <div class="put-box"  v-if="isShowButton">
        <slot name="put-box"></slot>
        <div class="put-item">
          <el-button type="primary" @click="eventTrigger('query')" :loading="loading">
            {{ loading ? '查询中' : '查询' }}
          </el-button>
        </div>
      </div>
      <div class="put-list">
        <slot name="button">
          <el-button type="primary" icon="el-icon-plus" :loading="loading" @click="eventTrigger('add')">添加</el-button>
          <el-button icon="el-icon-circle-check" @click="eventTrigger('enable')">启用</el-button>
          <el-button icon="el-icon-circle-close" @click="eventTrigger('unEnable')">禁用</el-button>
          <el-button icon="el-icon-delete" @click="eventTrigger('del')">删除</el-button>
        </slot>
      </div>
    </div>
    <el-alert :closable="false" type="info" show-icon>
      <span slot="title">
        当前选中了<span class="color">{{ checkNum }}</span>项 <span class="color" @click="setCurrent">清空</span>
      </span>
    </el-alert>
  </div>
</template>

<script>
export default {
  name: 'CommonHeader',
  props: {
    loading: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    checkNum: {
      type: Number,
      default: () => {
        return 0
      }
    },
    isShowButton: {
      type: Boolean,
      default: () => {
        return true
      }
    }
  },
  methods: {
    // 触发事件
    eventTrigger (event) {
      this.$emit('sonEvent', event)
    },
    // 取消多选框选中
    setCurrent () {
      // this.$refs.stationTable.clearSelection()
      this.$emit('sonEvent', 'cancelCurrent')
    }
  }
}
</script>

<style lang="scss">
.common-header-component {
  .el-alert--info.is-light {
    background-color: rgba(230, 247, 255, 1) !important;
    border: 1px solid rgba(186, 231, 255, 1) !important;
    margin-bottom: 20px;
  }

  .el-icon-info {
    color: #268FE7 !important;
  }

  .color {
    color: #1890FF;
    cursor: pointer;
  }

  .el-button {
    padding: 10px 18px !important;
  }

  .put-box {
    display: flex;

    .put-item {
      display: flex;
      align-items: center;
      margin-right: 20px;

      .el-input {
        width: 240px;
      }
    }
  }

  .put-list {
    padding: 20px 0;
  }
}
</style>
