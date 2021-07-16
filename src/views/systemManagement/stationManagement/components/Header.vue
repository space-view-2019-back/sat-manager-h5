<template>
  <div>
    <div class="put-box">
      <div class="put-item">
        <span class="put-title">地面站查找：</span>
        <el-input
          placeholder="请输入地面站"
          v-model="input1">
        </el-input>
      </div>
      <div class="put-item">
        <span class="put-title">状态：</span>
        <el-select v-model="input1" placeholder="请选择">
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
  name: 'grounHeader',
  props: {
    loading: {
      type: Boolean,
      default: () => {
        return false
      }
    }
  },
  data () {
    return {
      input1: '',
      options: [{
        value: '选项1',
        label: '黄金糕'
      }, {
        value: '选项2',
        label: '双皮奶'
      }, {
        value: '选项3',
        label: '蚵仔煎'
      }, {
        value: '选项4',
        label: '龙须面'
      }, {
        value: '选项5',
        label: '北京烤鸭'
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
