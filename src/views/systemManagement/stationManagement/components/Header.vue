<template>
  <div>
    <div class="put-box">
      <div class="put-item">
        <span class="put-title">地面站查找：</span>
        <el-input
          placeholder="请输入地面站"
          v-model="fromQuery.name">
        </el-input>
      </div>
      <div class="put-item">
        <span class="put-title">状态：</span>
        <el-select v-model="fromQuery.status" clearable placeholder="请选择">
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
      </div>
      <div class="put-item">
        <el-button type="primary" @click="eventTrigger('query')" :loading="loading">
          {{ loading ? '查询中' : '查询' }}
        </el-button>
      </div>
    </div>
    <div class="put-list">
      <el-button type="primary" icon="el-icon-plus" @click="eventTrigger('add')">添加</el-button>
      <el-button icon="el-icon-circle-check" @click="eventTrigger('enable')">启用</el-button>
      <el-button icon="el-icon-circle-close" @click="eventTrigger('unEnable')">禁用</el-button>
      <el-button icon="el-icon-delete" @click="eventTrigger('del')">删除</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'groundHeader',
  props: {
    loading: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    query: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      fromQuery: this.query,
      options: [{
        value: 'true',
        label: '启用'
      }, {
        value: 'false',
        label: '禁用'
      }]
    }
  },
  methods: {
    // 触发事件
    eventTrigger (event) {
      this.$emit('sonEvent', event)
    }
  }
}
</script>

<style scoped lang="scss">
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
</style>
