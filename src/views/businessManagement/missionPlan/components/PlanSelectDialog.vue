<template>
  <!-- 上注圈次选择Dialog -->
  <el-dialog title="上注圈次选择" :visible.sync="data.visible" width="80%"
             @open="onDialogOpen" :before-close="onDialogClose">
    <u-table ref="plTable" :data="data.data" :height="'500px'" use-virtual beautifyTable>
      <u-table-column align="center" label="序号" type="index" width="100"/>
      <u-table-column align="center" label="代号" prop="code" min-width="180"/>
      <u-table-column align="center" label="站点" prop="station" min-width="120"/>
      <u-table-column align="center" label="计划开始时间" prop="scheduledStartTime" min-width="160"/>
      <u-table-column align="center" label="计划结束时间" prop="scheduledEndTime" min-width="160"/>
      <u-table-column align="center" label="计划时长(min)" min-width="110">
        <template slot-scope="{row}">
          <div v-if="row.scheduledDuration" v-text="parseFloat(row.scheduledDuration).toFixed(2)"/>
          <div v-else v-text="'暂无'" style="color: gray;"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="最高仰角(°)" width="120">
        <template slot-scope="{row}">
          <div v-if="row.maxElevation"
               v-text="parseFloat(row.maxElevation).toFixed(2)"/>
          <div v-else v-text="'暂无'" style="color: gray;"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="最低仰角(°)" width="120">
        <template slot-scope="{row}">
          <div v-if="row.minElevation"
               v-text="parseFloat(row.minElevation).toFixed(2)"/>
          <div v-else v-text="'暂无'" style="color: gray;"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="值班人员" width="100">
        <template slot-scope="{row}">
          <el-tooltip v-if="row.caretakerUser" :content="'手机号:'+row.caretakerUser.mobile"
                      placement="bottom">
            <el-tag v-text="row.caretakerUser.nickname"/>
          </el-tooltip>
          <span v-else style="color: gray" v-text="'暂未设定'"/>
        </template>
      </u-table-column>
      <u-table-column align="center" label="操作" width="150">
        <template slot-scope="{row}">
          <el-button type="text" size="small" @click="onSelectPlanConfirm(row)">选择</el-button>
        </template>
      </u-table-column>
    </u-table>
    <!-- 分页组件 -->
    <div class="mission-planning__pagination-container">
      <el-pagination background layout="total,prev, pager, next,jumper"
                     :page-size="data.page.size"
                     :total="data.page.total"
                     :current-page.sync="data.page.current"
                     @current-change="onCurrentPageChange"/>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'PlanSelectDialog',
  props: {
    data: {
      type: Object
    }
  },
  methods: {
    onDialogOpen () {
      this.$parent.onPlanSelectDialogOpen()
    },
    onDialogClose () {
      this.$parent.onPlanSelectDialogClose()
    },
    onCurrentPageChange () {
      this.$parent.onPlanSelectDialogOpen()
    },
    onSelectPlanConfirm (row) {
      this.$parent.onSelectPlanConfirm(row)
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>

</style>
