<template>
  <div class="instruction-manage-header">
    <div class="instruction-manage-header-main">
      <div class="header-main-left">
        <div class="instruction-manage-header-item">
          <div class="header-item-title">
            卫星选择
          </div>
          <div class="header-item-input">
            <el-select v-model="value" size="small" placeholder="请选择">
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
            <el-select v-model="value" size="small" placeholder="请选择">
              <el-option
                v-for="item in instructionType"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </div>
        </div>
        <div class="instruction-manage-header-item">
          <div class="header-item-title">
            任务类型
          </div>
          <div class="header-item-input">
            <el-select v-model="value" size="small"  placeholder="请选择">
              <el-option
                v-for="item in taskType"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </div>
        </div>
      </div>
      <div class="header-main-right">
        <div class="instruction-manage-header-item">
          <el-button size="small">新建模板</el-button>
        </div>
        <div class="instruction-manage-header-item">
          <el-button size="small">新建数据块</el-button>
        </div>
        <div class="instruction-manage-header-item">
          <el-button size="small">新建指令块</el-button>
        </div>
        <div class="instruction-manage-header-item">
          <el-button size="small">新建数据块数据域</el-button>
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
      value: '',
      instructionType: [
        { value: 0, label: '指令模板' },
        { value: 1, label: '指令块模板' },
        { value: 2, label: '数据块模板' },
        { value: 3, label: '数据块数据域模板' }
      ],
      taskType: [
        { value: 0, label: '成像' },
        { value: 1, label: '数传' },
        { value: 2, label: '其他' }
      ]
    }
  }
}
</script>

<style lang="scss" scoped>
.instruction-manage-header {
  height: 8vh;
  padding: 0 5px;
  background-color: #FFFFFF;
  border-radius: 3px;
  margin-bottom: 5px;
  .instruction-manage-header-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    height: 100%;
    .header-main-left, .header-main-right {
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
}
</style>
