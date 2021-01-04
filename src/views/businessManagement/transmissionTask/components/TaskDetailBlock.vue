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
    <el-form label-width="80px" inline label-position="left">
      <el-form-item label="站点名称" style="width: 180px">
        <div>{{ row.targetStation.name }}</div>
      </el-form-item>
      <el-form-item label="运营商" style="width: 180px">
        <div>{{ row.targetStation.provider }}</div>
      </el-form-item>
      <el-form-item label="经度" style="width: 180px">
        <div>{{ row.targetStation.longitude }}°</div>
      </el-form-item>
      <el-form-item label="纬度" style="width: 180px">
        <div>{{ row.targetStation.latitude }}°</div>
      </el-form-item>
      <el-form-item label="负责人" style="width: 180px">
        <el-tooltip :content="'手机号:'+row.targetStation.managerMobile" placement="bottom">
          <div> {{ row.targetStation.manager }}</div>
        </el-tooltip>
      </el-form-item>
    </el-form>

    <el-divider/>
    <p class="task-detail-block__title">
      上注圈次信息<i class="el-icon-info"></i>
    </p>
    <el-form label-width="120px" inline label-position="left">
      <el-form-item label="圈次名称" style="width: 280px">
        <div>{{ row.scheduledPlan.code }}</div>
      </el-form-item>
      <el-form-item label="计划开始时间" style="width: 280px">
        <div>{{ row.scheduledPlan.scheduledStartTime }}</div>
      </el-form-item>
      <el-form-item label="计划结束时间" style="width: 280px">
        <div>{{ row.scheduledPlan.scheduledEndTime }}°</div>
      </el-form-item>
      <el-form-item label="计划时长" style="width: 280px">
        <div>{{ row.scheduledPlan.scheduledDuration }}°</div>
      </el-form-item>
    </el-form>
    <el-form label-width="120px" inline label-position="left">
      <el-form-item label="实际开始时间" style="width: 280px">
        <div>{{ row.scheduledPlan.actualStartTime || '圈次未开始' }}</div>
      </el-form-item>
      <el-form-item label="计划开始时间" style="width: 280px">
        <div>{{ row.scheduledPlan.actualEndTime || '圈次未结束' }}</div>
      </el-form-item>
      <el-form-item label="最高仰角" style="width: 280px">
        <div>{{ row.scheduledPlan.maxElevation }}°</div>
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
