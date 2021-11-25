<template>
  <div class="instruction-manage-header">
    <div class="instruction-manage-header-main">
      <div class="instruction-manage-header-item">
        <div class="header-item-title">
          卫星选择
        </div>
        <div class="header-item-input">
          <el-select v-model="value" placeholder="请选择">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
        </div>
      </div>
      <div class="instruction-manage-header-item">
        <div class="header-item-title">
          模板类型
        </div>
        <div class="header-item-input">
          <el-select v-model="value" placeholder="请选择">
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value">
            </el-option>
          </el-select>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PageHeader',
  data () {
    return {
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
      }],
      value: ''
    }
  }
}
</script>

<style lang="scss" scoped>
.instruction-manage-header {
  .instruction-manage-header-main {
    display: flex;
    .instruction-manage-header-item {
      display: flex;
      align-items: center;
      margin-right: 10px;
      .header-item-title {
        margin-right: 5px;
      }
    }
  }
}
</style>
