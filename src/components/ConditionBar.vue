<!-- 数据筛选条件 -->
<template>
  <div class="condition-bar__container">
    <div class="label-container">
      <p>{{ label }}：</p>
    </div>

    <!-- 条件选择组 -->
    <div class="condition-container">
      <el-form :inline="true">
        <!-- 要求传el-form-item进来  -->
        <slot name="conditions">
          <!--
          <el-form-item label="示例选项:">
            <el-input placeholder="请输入内容" size="mini"/>
          </el-form-item>
          -->
        </slot>
      </el-form>
    </div>

    <!-- 按钮组 -->
    <div class="button-container">
      <slot name="buttons">
        <!-- 要求父组件覆写 -->
        <!--
        <el-button size="small" type="primary">示例按钮1</el-button>
        <el-button size="small" type="primary">示例按钮2</el-button>
        <el-button size="small" type="primary">示例按钮3</el-button>
        -->
      </slot>
    </div>
  </div>
</template>

<script>

export default {
  props: {
    label: {
      type: String,
      default: '查询条件'
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.condition-bar__container {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  border: 1px solid #ebeef5;
  background-color: #FFF;
  margin-top: 3px;
  height: 75px;

  & > * {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
  }

  .label-container {
    width: 5%;
    min-width: 85px;
    height: 100%;
    background-color: #f8f8f8;

    > p {
      color: #515a6e;
      font-size: 13px;
      font-weight: 600;
    }
  }

  .condition-container {
    width: 70%;
    height: 100%;

    > .el-form--inline {
      width: 100%;
      height: 45px;

      > ::v-deep .el-form-item {
        margin-left: 1%;
      }
    }
  }

  .button-container {
    width: 25%;
    height: 100%;
  }
}
</style>
