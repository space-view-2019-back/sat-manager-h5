<template>
  <div>
    <p class="task-detail-block__title">
      数传数据块<i class="el-icon-s-order"></i>
    </p>
    <p style="word-break: break-all;width: 50%;margin:8px 0 0 10px;letter-spacing: 0.6px">
      {{ row.dataBlock }}
    </p>
    <el-divider/>
    <p class="task-detail-block__title">
      目标站点信息<i class="el-icon-info"></i>
    </p>
    <el-form label-width="80px" inline>
      <el-form-item label="站点名称">
        <div>{{ row.targetStation.name }}</div>
      </el-form-item>
      <el-form-item label="运营商">
        <div>{{ row.targetStation.provider }}</div>
      </el-form-item>
      <el-form-item label="经度">
        <div>{{ row.targetStation.longitude }}°</div>
      </el-form-item>
      <el-form-item label="纬度">
        <div>{{ row.targetStation.latitude }}°</div>
      </el-form-item>
      <el-form-item label="负责人">
        <el-tooltip :content="'手机号:'+row.targetStation.managerMobile" placement="bottom">
          <div> {{ row.targetStation.manager }}</div>
        </el-tooltip>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  props: {
    row: {
      type: Object
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.task-detail-block {
  &__title {
    font-size: 15px;
    font-weight: bold
  }
}
</style>
