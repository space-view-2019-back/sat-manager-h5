<template>
  <div>
    <el-collapse accordion
                 value="searchForm"
                 class="telemetry-plan__search-form-collapse"
                 @change="onSearchCollapseChange">
      <el-collapse-item name="searchForm">
        <template slot="title">
          查询条件<i class="header-icon el-icon-search"></i>
        </template>
        <el-form :inline="true"
                 class="telemetry-plan__search-form">
          <!-- 是否过境 -->
          <el-form-item label="是否过境">
            <el-select v-model="tempSearch.passType"
                       placeholder="过境类型"
                       style="width: 125px;">
              <el-option v-for="item in option.passType"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-form-item>
          <!-- 卫星型号 -->
          <el-form-item label="卫星型号">
            <el-select v-model="tempSearch.satelliteId"
                       placeholder="请选择卫星型号"
                       clearable
                       style="width: 150px;">
              <el-option v-for="item in option.satellites"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-form-item>
          <!-- 站点名称 -->
          <el-form-item label="值班人员">
            <el-select v-model="tempSearch.caretakerUserId"
                       placeholder="值班人员"
                       clearable
                       style="width: 110px;">
              <el-option v-for="item in option.caretakers"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-form-item>
          <!-- 站点名称 -->
          <el-form-item label="站点名称">
            <el-input v-model="tempSearch.station"
                      placeholder="请输入站点名称"
                      style="width: 135px;" />
          </el-form-item>
          <!-- 时间类型 -->
          <el-form-item label="时间类型">
            <el-select v-model="tempSearch.timeType"
                       placeholder="时间类型"
                       style="width: 135px">
              <el-option v-for="item in option.timeType"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
            <el-date-picker v-model="tempSearch.timeRange"
                            type="datetimerange"
                            :picker-options="tempSearch.timePickerOptions"
                            range-separator="至"
                            start-placeholder="开始时间"
                            end-placeholder="结束时间"
                            class="telemetry-plan__time-condition"
                            value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- SubmitButton -->
          <el-form-item>
            <el-button type="primary"
                       @click="getTelemetryPlansByCondition(1,true)">查询</el-button>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <!-- Plan Table  -->
    <u-table ref="plTable"
             :data="table.data"
             :height="table.height"
             v-loading.body="table.isLoading"
             element-loading-text="拼命加载中"
             element-loading-spinner="el-icon-loading"
             element-loading-background="rgba(255, 255, 255, 0.8)"
             :border="false"
             fit
             highlight-current-row
             class="telemetry-plan__table"
             beautifyTable
             :row-class-name="paintRow"
             :data-changes-scroll-top="false">
      <u-table-column align="center"
                      type="index"
                      label="序号"
                      width="70" />
      <u-table-column align="center"
                      label="名称"
                      prop="code"
                      min-width="100" />
      <u-table-column align="center"
                      label="所属卫星"
                      prop="satellite.cnName"
                      width="80" />
      <u-table-column align="center"
                      label="站点"
                      prop="station"
                      min-width="70" />
      <u-table-column align="center"
                      label="计划开始时间"
                      min-width="105">
        <template slot-scope="scope">
          <div v-html="scope.row.scheduledStartTime.slice(0,10)+'<br/>'+scope.row.scheduledStartTime.slice(11)" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="计划结束时间"
                      min-width="105">
        <template slot-scope="scope">
          <div v-html="scope.row.scheduledEndTime.slice(0,10)+'<br/>'+scope.row.scheduledEndTime.slice(11)" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="实际开始时间"
                      min-width="105">
        <template slot-scope="scope">
          <div v-if="scope.row.actualStartTime"
               v-html="scope.row.actualStartTime.slice(0,10)+'<br/>'+scope.row.actualStartTime.slice(11)" />
          <div v-else
               v-text="'暂无'"
               style="color: gray;" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="实际结束时间"
                      min-width="105">
        <template slot-scope="scope">
          <div v-if="scope.row.actualEndTime"
               v-html="scope.row.actualEndTime.slice(0,10)+'<br/>'+scope.row.actualEndTime.slice(11)" />
          <div v-else
               v-text="'暂无'"
               style="color: gray;" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="计划时长(min)"
                      min-width="110">
        <template slot-scope="scope">
          <div v-if="scope.row.scheduledDuration"
               v-text="parseFloat(scope.row.scheduledDuration).toFixed(2)" />
          <div v-else
               v-text="'暂无'"
               style="color: gray;" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="最高仰角(°)"
                      prop="maxElevation"
                      width="100">
        <template slot-scope="scope">
          <div v-if="scope.row.maxElevation"
               v-text="parseFloat(scope.row.maxElevation).toFixed(2)" />
          <div v-else
               v-text="'暂无'"
               style="color: gray;" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="是否上注指令"
                      width="140">
        <template slot-scope="scope">
          <el-button v-if="scope.row.instructionListCount"
                     type="text"
                     @click="showInstructionDetailDialog(scope.row)">
            上注指令信息
          </el-button>
          <div v-else
               style="color: gray">无上注指令</div>
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="值班人员"
                      width="80">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.caretakerUser"
                      :content="'手机号:'+scope.row.caretakerUser.mobile"
                      placement="bottom">
            <el-tag v-text="scope.row.caretakerUser.nickname" />
          </el-tooltip>
          <span v-else
                style="color: gray"
                v-text="'暂未设定'" />
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="圈次详情"
                      width="200">
        <template slot-scope="scope">
          <div v-if="scope.row.actualStartTime"
               class="telemetry-plan__detail">
            <span style="color: seagreen;">质量
              <el-badge class="badge-quality"
                        v-if="scope.row.actualEndTime"
                        :value="scope.row.qualityScore" />
              <el-badge class="badge-quality"
                        v-else
                        :value="0" />
            </span>
            <span style="color: seagreen;margin-left: 6px">报警
              <el-badge class="badge-warning"
                        :value="scope.row.dingTalkLogListCount" />
            </span>
            <br />
            <span style="color: seagreen;">错误
              <el-badge class="badge-log"
                        :value="scope.row.planLogListCount" />
            </span>
            <span style="color: seagreen;margin-left: 6px;">日志
              <el-badge class="badge-description"
                        :value="scope.row.description?1:0" />
            </span>
            <br />
            <el-button style="margin-top: -20px"
                       type="text"
                       @click="togglePlanDetailVisible(scope.row)">
              {{ '查看详情' }}
            </el-button>
          </div>
          <div v-else-if="!scope.row.actualStartTime && (new Date()-new Date(scope.row.scheduledEndTime))>0"
               class="telemetry-plan__detail">
            <span style="color: seagreen;">质量
              <el-badge class="badge-disabled"
                        :value="0" />
            </span>
            <span style="color: seagreen;margin-left: 6px">报警
              <el-badge class="badge-disabled"
                        :value="0" />
            </span>
            <br />
            <span style="color: seagreen;">错误
              <el-badge class="badge-disabled"
                        :value="0" />
            </span>
            <span style="color: seagreen;margin-left: 6px;">日志
              <el-badge class="badge-description"
                        :value="scope.row.description?1:0" />
            </span>
            <br />
            <el-button style="margin-top: -20px"
                       type="text"
                       @click="togglePlanDetailVisible(scope.row)">
              {{ '查看详情' }}
            </el-button>
          </div>
          <div v-else
               style="color: grey">未过境暂无详情</div>
        </template>
      </u-table-column>
      <u-table-column align="center"
                      label="管理"
                      min-width="100"
                      v-if="permissions.includes(`${menu.id}:manage`)">
        <template slot-scope="scope">
          <el-button type="primary"
                     @click="showManageDialog(scope.row.id)">管理</el-button>
        </template>
      </u-table-column>
    </u-table>
    <!-- Plan Pagination -->
    <div class="telemetry-plan__pagination-container">
      <el-pagination background
                     layout="total,prev, pager, next,jumper"
                     :page-size="table.page.size"
                     :total="table.page.total"
                     :current-page.sync="table.page.current"
                     @current-change="getTelemetryPlansByCondition" />
    </div>

    <!-- 管理dialog -->
    <el-dialog class="telemetry-plan__manage-dialog"
               :title="manageDialog.activeTab"
               :visible.sync="manageDialog.visible">
      <el-tabs v-model="manageDialog.activeTab"
               style="height:55vh;overflow-y: scroll">
        <!-- 圈次管理Tab -->
        <el-tab-pane label="圈次管理"
                     name="圈次管理">
          <el-form :model="manageDialog.plan"
                   label-position="right"
                   label-width="100px">
            <el-form-item label="圈次名称"
                          required>
              <el-input type="text"
                        v-model="manageDialog.plan.code"
                        disabled />
            </el-form-item>
            <el-form-item label="站点"
                          required>
              <el-input type="text"
                        v-model="manageDialog.plan.station" />
            </el-form-item>
            <el-form-item label="计划开始时间"
                          required>
              <el-date-picker v-model="manageDialog.plan.scheduledStartTime"
                              type="datetime"
                              placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              @change="onManageTimeChange()" />
            </el-form-item>
            <el-form-item label="计划结束时间"
                          required>
              <el-date-picker v-model="manageDialog.plan.scheduledEndTime"
                              type="datetime"
                              placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              @change="onManageTimeChange()">
              </el-date-picker>
            </el-form-item>
            <el-form-item label="实际开始时间"
                          required>
              <el-date-picker v-model="manageDialog.plan.actualStartTime"
                              type="datetime"
                              placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss" />
            </el-form-item>
            <el-form-item label="实际结束时间"
                          required>
              <el-date-picker v-model="manageDialog.plan.actualEndTime"
                              type="datetime"
                              placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss">
              </el-date-picker>
            </el-form-item>
            <el-form-item label="计划时长(min)"
                          required>
              <el-input type="text"
                        v-model="manageDialog.plan.scheduledDuration"
                        disabled />
            </el-form-item>
            <el-form-item label="最高仰角(°)"
                          required>
              <el-input type="text"
                        v-model="manageDialog.plan.maxElevation" />
            </el-form-item>
            <el-form-item label="卫星型号"
                          required>
              <el-select v-model="manageDialog.plan.satelliteId"
                         placeholder="请选择卫星型号">
                <el-option v-for="item in option.satellites"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="值班人员"
                          required>
              <el-select v-model="manageDialog.plan.caretakerUserId"
                         placeholder="值班人员">
                <el-option v-for="item in option.caretakers"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <!-- 值班管理Tab -->
        <el-tab-pane label="值班日志管理"
                     name="值班日志管理">
          <el-form label-position="right"
                   label-width="100px">
            <el-form-item label="分系统日志"
                          required>
              <transition-group enter-active-class="animate__animated animate__slideInLeft animate__faster"
                                leave-active-class="animate__animated animate__fadeOutRight animate__faster">
                <p v-for="(item,index) in manageDialog.duty.planLogs"
                   :key="item.key"
                   class="telemetry-plan__system-log-item">
                  <el-select v-model="manageDialog.duty.planLogs[index].systemType"
                             placeholder="分系统类别"
                             style="width: 125px;"
                             clearable>
                    <el-option v-for="item in option.systemType"
                               :key="item"
                               :label="item"
                               :value="item" />
                  </el-select>
                  <el-input type="text"
                            placeholder="请输入分系统描述"
                            style="width: 420px"
                            v-model="manageDialog.duty.planLogs[index].content" />
                  <i class="el-icon-circle-plus telemetry-plan__system-log-plus"
                     @click="addPlanLog(index)" />
                  <i v-if="index"
                     class="el-icon-remove telemetry-plan__system-log-plus"
                     @click="minusPlanLog(index)" />
                </p>
              </transition-group>
            </el-form-item>
            <el-form-item label="值班日志"
                          required>
              <el-input type="textarea"
                        :rows="10"
                        show-word-limit
                        placeholder="请输入值班日志"
                        style="width: 560px;"
                        v-model="manageDialog.duty.description" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <!-- 指令上注管理Tab -->
        <el-tab-pane label="指令上注管理"
                     name="指令上注管理">
          <el-form label-position="right"
                   label-width="100px"
                   style='width: 90%; margin-left:50px;'>
            <el-form-item label="上注指令"
                          required>
              <el-input type="textarea"
                        v-model="manageDialog.instruction.content"
                        :autosize="{ minRows: 8, maxRows:14}"
                        @input="onInstructionContentInput" />
            </el-form-item>
            <el-form-item label="解析指令"
                          required
                          v-if="manageDialog.instruction.instructions">
              <u-table :data="manageDialog.instruction.instructions"
                       border
                       fit
                       highlight-current-row
                       stripe
                       beautifyTable>
                <u-table-column align="center"
                                label="序号"
                                type="index"
                                width="55"
                                sortable />
                <u-table-column align="center"
                                label="描述"
                                prop="description"
                                min-width="45" />
                <u-table-column align="center"
                                label="指令内容"
                                prop="rawContent"
                                min-width="150" />
              </u-table>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
      <div slot="footer">
        <el-popconfirm confirmButtonText='确认'
                       cancelButtonText='取消'
                       icon="el-icon-info"
                       iconColor="red"
                       title="是否确定删除该圈次？"
                       @confirm="removePlan">
          <el-button type="danger"
                     slot="reference"
                     style="float: left"
                     size="medium">
            删除圈次
          </el-button>
        </el-popconfirm>
        <el-button @click="manageDialog.visible=false">取 消</el-button>
        <el-button type="success"
                   @click="doSubmitManage">提 交</el-button>
      </div>
    </el-dialog>

    <!-- 添加圈次/批量添加圈次Dialog -->
    <el-dialog class="telemetry-plan__manage-dialog"
               :title="createDialog.activeTab"
               :visible.sync="createDialog.visible"
               :close-on-click-modal=false>
      <el-tabs v-model="createDialog.activeTab">
        <el-tab-pane label="新建圈次"
                     name="新建圈次">
          <el-form label-position="right"
                   label-width="100px"
                   style='width: 300px; margin-left:50px;'>
            <el-form-item label="站点"
                          required>
              <el-input type="text"
                        v-model="createDialog.plan.station" />
            </el-form-item>
            <el-form-item label="开始时间"
                          required>
              <el-date-picker v-model="createDialog.plan.scheduledStartTime"
                              type="datetime"
                              placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              @change="onCreateTimeChange" />
            </el-form-item>
            <el-form-item label="结束时间"
                          required>
              <el-date-picker v-model="createDialog.plan.scheduledEndTime"
                              type="datetime"
                              placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              @change="onCreateTimeChange">
              </el-date-picker>
            </el-form-item>
            <el-form-item label="时长(min)"
                          required>
              <el-input type="text"
                        v-model="createDialog.plan.scheduledDuration"
                        disabled />
            </el-form-item>
            <el-form-item label="最高仰角(°)"
                          required>
              <el-input type="text"
                        v-model="createDialog.plan.maxElevation" />
            </el-form-item>
            <el-form-item label="卫星型号"
                          required>
              <el-select v-model="createDialog.plan.satelliteId"
                         placeholder="请选择卫星型号">
                <el-option v-for="item in option.satellites"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="值班人员"
                          required>
              <el-select v-model="createDialog.plan.caretakerUserId"
                         placeholder="值班人员">
                <el-option v-for="item in option.caretakers"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value" />
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="批量新建圈次"
                     name="批量新建圈次">
          <el-form label-position="right"
                   label-width="100px"
                   style='width: 92%; margin-left:50px;'>
            <el-form-item label="卫星型号"
                          required>
              <el-select v-model="createDialog.batchPlan.satelliteId"
                         placeholder="请选择卫星型号">
                <el-option v-for="item in option.satellites"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="示例文本"
                          required>
              <el-input type="textarea"
                        :value="createDialog.batchPlan.example"
                        autosize
                        disabled />
            </el-form-item>
            <el-form-item label="圈次信息"
                          required>
              <el-input type="textarea"
                        v-model="createDialog.batchPlan.content"
                        :autosize="{ minRows: 8, maxRows:14}"
                        @input="onBatchContentInput" />
            </el-form-item>
            <el-form-item label="解析数据"
                          required
                          v-if="createDialog.batchPlan.plans">
              <u-table :data="createDialog.batchPlan.plans"
                       element-loading-text="拼命加载中"
                       border
                       fit
                       beautifyTable
                       highlight-current-row
                       stripe>
                <u-table-column align="center"
                                label="序号"
                                prop="id"
                                width="50" />
                <u-table-column align="center"
                                label="站点"
                                prop="station"
                                min-width="60" />
                <u-table-column align="center"
                                label="开始时间"
                                prop="scheduledStartTime"
                                min-width="150"
                                sortable />
                <u-table-column align="center"
                                label="结束时间"
                                prop="scheduledEndTime"
                                min-width="150"
                                sortable />
                <u-table-column align="center"
                                label="时长(min)"
                                prop="scheduledDuration"
                                min-width="105"
                                sortable />
                <u-table-column align="center"
                                label="最高仰角(°)"
                                prop="maxElevation"
                                min-width="118"
                                sortable />
                <u-table-column align="center"
                                label="值班人员"
                                min-width="115">
                  <template slot-scope="scope">
                    <el-select v-model="scope.row.caretakerUserId"
                               placeholder="请选择">
                      <el-option v-for="item in option.caretakers"
                                 :key="item.value"
                                 :label="item.label"
                                 :value="item.value" />
                    </el-select>
                  </template>
                </u-table-column>
              </u-table>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div slot="footer">
        <el-button @click="createDialog.visible=false">取 消</el-button>
        <el-button type="success"
                   @click="doSubmitCreate">确 定</el-button>
      </div>
    </el-dialog>

    <!-- 查看指令详情dialog -->
    <el-dialog title="指令发送详情页"
               :visible.sync="instructionDetailDialog.visible"
               @close="closeInstructionDetailDialog"
               @opened="onInstructionDetailDialogOpened"
               :width="'80%'"
               :top="'5vh'">
      <div style="height: 75vh">
        <FrameQualityChart ref="instructionQualityChart"
                           v-if="instructionDetailDialog.visible&&instructionDetailDialog.planData.actualStartTime"
                           style="position: fixed;top: -33px;z-index: 2000;background-color: white;" />
        <u-table :data="instructionDetailDialog.instructions"
                 element-loading-text="拼命加载中"
                 border
                 fit
                 highlight-current-row
                 stripe
                 beautifyTable
                 :height="getInstructionDetailHeight">
          <u-table-column align="center"
                          label="序号"
                          type="index"
                          width="55"
                          sortable />
          <u-table-column align="center"
                          label="描述"
                          prop="description"
                          min-width="200" />
          <u-table-column align="center"
                          label="指令内容"
                          prop="rawContent"
                          min-width="450" />
          <u-table-column label="状态"
                          min-width="400">
            <template slot-scope="scope">
              <el-steps v-if="scope.row.stepInfo"
                        align-center
                        :active="scope.row.stepInfo.active">
                <el-step v-for="(item,index) in scope.row.stepInfo.steps"
                         :title=item.title
                         :description=item.description
                         :key="index"
                         :status="item.status">
                </el-step>
              </el-steps>
            </template>
          </u-table-column>
        </u-table>
      </div>
    </el-dialog>

    <!-- 圈次详情 -->
    <el-dialog title="圈次详情"
               :visible.sync="planDetailDialog.visible"
               @close="onPlanDetailClose"
               @opened="onPlanDetailOpened"
               :width="'80%'"
               :top="'5vh'">
      <el-form label-position="left"
               inline
               class="telemetry-plan__plan-detail">
        <el-form-item label="测控质量图"
                      v-if="planDetailDialog.planData.actualStartTime">
          <FrameQualityChart v-if="planDetailDialog.visible"
                             ref="qualityChart" />
        </el-form-item>
        <el-form-item label="异常报警"
                      v-if="planDetailDialog.planData.actualStartTime">
          <u-table v-if="planDetailDialog.dingTalkLogs"
                   :data="planDetailDialog.dingTalkLogs"
                   :height="300"
                   border
                   fit
                   highlight-current-row
                   stripe
                   beautifyTable>
            <u-table-column align="center"
                            type="index"
                            label="序号"
                            width="100" />
            <u-table-column align="center"
                            label="时间"
                            prop="insertTime"
                            width="240" />
            <u-table-column align="center"
                            label="报错信息"
                            prop="content"
                            min-width="200" />
          </u-table>
          <el-alert v-else
                    title="暂无异常报警..."
                    type="info"
                    center
                    show-icon
                    :closable="false" />
        </el-form-item>
        <el-form-item label="分系统异常"
                      v-if="planDetailDialog.planData.actualStartTime">
          <div v-if="planDetailDialog.planLogs.length">
            <el-alert v-for="item in planDetailDialog.planLogs"
                      :key="item.id"
                      type="warning"
                      show-icon
                      :closable="false"
                      :title="item.systemType+'分系统'"
                      :description="item.content" />
          </div>
          <el-alert v-else
                    title="暂无分系统异常..."
                    type="info"
                    center
                    show-icon
                    :closable="false" />
        </el-form-item>
        <el-form-item label="值班日志">
          <el-alert v-if="planDetailDialog.description"
                    :title="planDetailDialog.description"
                    :closable="false"
                    type="success" />
          <el-alert v-else
                    title="暂无值班日志..."
                    type="info"
                    center
                    show-icon
                    :closable="false" />
        </el-form-item>
      </el-form>
    </el-dialog>

    <!-- 批量新建圈次 -->
    <CornerButton v-if="permissions.includes(`${menu.id}:manage`)"
                  :icons="['/png/saveBatch.png']"
                  :click-event-names="['showCreateDialog']" />
  </div>
</template>

<script>
import SatelliteModel from 'api/sat_satellite/SatelliteModel'
import TelemetryPlanModel from 'api/TelemetryPlanModel'
import UserModel from 'api/UserModel'
import DingTalkModel from 'api/DingTalkModel'
import PlanInstructionModel from 'api/PlanInstructionModel'
import FrameQualityChart from 'views/businessManagement/telemetryPlan/components/FrameQualityChart'
import PlanLogModel from 'api/PlanLogModel'
import CornerButton from 'components/CornerButton'

export default {
  components: {
    FrameQualityChart,
    CornerButton
  },
  props: {
    menu: {
      type: Object
    },
    permissions: {
      type: Array
    }
  },
  data () {
    return {
      collapseActive: ['1', '2'],
      table: {
        data: [],
        page: {
          size: 50,
          total: 0,
          current: 1
        },
        height: 760,
        isLoading: false
      },
      tempSearch: {
        passType: 0, // 0-全部圈次 1-已过境圈次 2-未过境圈次 3-正过境圈次
        satelliteId: null,
        timeType: 1,
        timeRange: null,
        station: '',
        caretakerUserId: null,
        timePickerOptions: {
          shortcuts: [
            this.$fun.generateShortcut('近3时', 'hour', -3),
            this.$fun.generateShortcut('近6时', 'hour', -6),
            this.$fun.generateShortcut('近12时', 'hour', -12),
            this.$fun.generateShortcut('近1天', 'day', -1),
            this.$fun.generateShortcut('近2天', 'day', -2),
            this.$fun.generateShortcut('近3天', 'day', -3),
            this.$fun.generateShortcut('近1周', 'day', -7)
          ]
        }
      },
      search: {
        passType: 0, // 0-全部圈次 1-已过境圈次 2-未过境圈次 3-正过境圈次
        satelliteId: null,
        timeType: null,
        timeRange: null,
        station: '',
        caretakerUserId: null
      },
      option: {
        satellites: [], // 卫星型号options
        caretakers: [], // 值班人员options
        systemType: ['星载机', '测控', '数传', 'gnss', '控制', '载荷', '电源', '地面站', '运管', '其他'], // 分系统类型options
        passType: [ // 过境类型
          {
            label: '全部圈次',
            value: 0
          }, {
            label: '已过境圈次',
            value: 1
          }, {
            label: '未过境圈次',
            value: 2
          }, {
            label: '正过境圈次',
            value: 3
          }
        ],
        timeType: [ // 条件查询用时间类型
          {
            label: '计划开始时间',
            value: 1
          },
          {
            label: '计划结束时间',
            value: 2
          },
          {
            label: '实际开始时间',
            value: 3
          },
          {
            label: '实际结束时间',
            value: 4
          }
        ]
      },
      planDetailDialog: {
        visible: false,
        planData: {},
        planLogs: [], // 分系统错误日志
        dingTalkLogs: [], // 钉钉报警日志
        dingTalkLogsIntervalId: null,
        description: '' // 值班日志
      },
      manageDialog: {
        originBackup: null, // manageDialog初始状态备份
        visible: false,
        activeTab: '圈次管理',
        plan: {}, // 圈次信息
        duty: { // 值班人员信息
          caretakerId: null,
          planLogs: [{
            key: this.$fun.getUUID(), // 随便给个ID
            systemType: null,
            content: '',
            planId: null,
            planType: 1
          }],
          description: '' // 圈次描述(圈次值班日志)
        },
        instruction: { // 指令上注信息
          content: '',
          instructions: []
        }
      },
      createDialog: {
        originBackup: null, // 初始状态备份
        visible: false,
        activeTab: '新建圈次',
        plan: {
          code: '',
          station: '',
          scheduledStartTime: '',
          scheduledEndTime: '',
          maxElevation: '',
          scheduledDuration: '',
          satelliteId: null,
          caretakerUserId: ''
        },
        batchPlan: {
          example: '序号\t站点\t\t开始时间(北京)\t\t结束时间(北京)\t\t时长(min)\t\t最高仰角(°)\n' +
            '1\t中卫\t\t2020/08/21 19:26:18\t2020/08/21 19:45:25\t19.100\t\t40.100\n' +
            '2\t中卫\t\t2020/08/22 18:36:55\t2020/08/22 18:55:45\t18.800\t\t34.300\n' +
            '3\t中卫\t\t2020/08/23 17:47:26\t2020/08/23 18:06:03\t18.600\t\t31.000\n' +
            '4\t中卫\t\t2020/08/24 15:48:20\t2020/08/24 15:48:23\t19.400\t\t62.600\n' +
            '5\t中卫\t\t2020/08/25 18:02:00\t2020/08/25 18:21:01\t19.000\t\t37.800\n' +
            '6\t中卫\t\t2020/08/26 17:12:35\t2020/08/26 17:31:19\t18.700\t\t32.900\n' +
            '7\t中卫\t\t2020/08/27 16:23:04\t2020/08/27 16:41:37\t18.500\t\t30.400',
          content: '',
          satelliteId: null,
          plans: []
        }
      },
      instructionDetailDialog: {
        originBackup: null, // 初始状态备份
        planData: null,
        visible: false,
        instructions: [],
        updateIntervalId: null,
        stepInfo: {
          steps: [],
          active: null,
          processStatus: 'process'
        },
        steps: [
          {
            title: '等待处理',
            description: '指令等待上注中',
            status: 'wait'
          },
          {
            title: '指令前判',
            description: '判断指令是否符合上注条件',
            status: 'wait'
          },
          {
            title: '指令发送',
            description: '发送指令到地面站',
            status: 'wait'
          },
          {
            title: '指令后判',
            description: '判断指令星上是否反应正确',
            status: 'wait'
          },
          {
            title: '上注成功',
            description: '指令上注完成',
            status: 'wait'
          }
        ]
      }
    }
  },
  async mounted () {
    /* 备份manageDialog原始值 */
    this.manageDialog.originBackup = JSON.stringify(this.manageDialog)
    this.createDialog.originBackup = JSON.stringify(this.createDialog)
    this.instructionDetailDialog.originBackup = JSON.stringify(this.instructionDetailDialog)
    /* 初始化页面上遥测计划 */
    if (await this.getTelemetryPlansByCondition(null, null, true)) {
      let intervalId = setInterval(async () => {
        await this.getTelemetryPlansByCondition(null, null, false)
      }, 2000)
      /* 离开页面时清除定时器 */
      this.$once('hook:beforeDestroy', () => {
        intervalId && clearInterval(intervalId)
      })
    }
    /* 获得el-select中options */
    await this.getSatelliteOptions()
    await this.getCareTakerOptions()
    /* 计算表高度 */
    this.calcTableHeight()
  },
  methods: {
    /* ==============管理圈次详情部分代码============== */
    async showManageDialog (planId) {
      /* 重置manageDialog信息 */
      this.resetManageDialog()
      /* 获取圈次信息 */
      this.manageDialog.plan = this.$objectUtil.deepClone(this.table.data.find(item => {
        return item.id === planId
      }))
      /* 获取值班日志信息 */
      let promise1 = await PlanLogModel.getPlanLogsByPlanId(planId)
      let planLogList = promise1.data.info
      if (planLogList.length) {
        this.manageDialog.duty.planLogs = []
        planLogList.forEach(item => {
          this.manageDialog.duty.planLogs.push({
            key: item.id, // 随便给个ID
            systemType: item.systemType,
            content: item.content,
            planId: item.telemetryPlanId,
            planType: 1
          })
        })
      }
      /* 获取值班日志 */
      this.manageDialog.duty.description = this.manageDialog.plan.description
      /* 获取指令上注信息 */
      let promise2 = await PlanInstructionModel.getInstructionsByPlanId(planId)
      let instructionList = promise2.data.info
      this.manageDialog.instruction.instructions = instructionList
      let content = ''
      instructionList.forEach(item => {
        content += `${item.description}\n${item.rawContent}\n\n`
      })
      this.manageDialog.instruction.content = content
      /* 显示dialog */
      this.manageDialog.visible = true
    },
    async doSubmitManage () {
      switch (this.manageDialog.activeTab) {
        case '圈次管理':
          await this.saveOrUpdatePlan(this.manageDialog.plan)
          break
        case '值班日志管理':
          await this.saveOrUpdatePlanLogs()
          break
        case '指令上注管理':
          await this.saveInstructionBatch()
          break
        default:
      }
      await this.getTelemetryPlansByCondition()
    },
    async saveOrUpdatePlan (plan) {
      if (!this.checkTempPlan(plan)) {
        return
      }
      let promise = await TelemetryPlanModel.saveOrUpdatePlan(plan)
      let data = promise.data
      let promiseStatus = data.status
      this.$toastUtil.showMessage(`圈次操作${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.manageDialog.visible = false
        this.createDialog.visible = false
      }
      await this.getTelemetryPlansByCondition()
    },
    async saveOrUpdatePlanLogs () {
      let { id } = this.manageDialog.plan
      if (!id) {
        this.$toastUtil.showMessage('遥测计划id获取失败，新增值班日志失败', 'error')
        return
      }

      this.manageDialog.duty.planLogs.forEach(item => {
        item.planId = id
      })

      let promise = await PlanLogModel.saveOrUpdatePlanLogs(this.manageDialog.duty.planLogs)
      let data = promise.data
      let promiseStatus = data.status
      if (!promiseStatus) {
        this.$toastUtil.showMessage(`圈次操作失败,原因:${data.msg}`, 'error')
        return
      }

      let promise1 = await TelemetryPlanModel.saveOrUpdatePlanDescription(id, this.manageDialog.duty.description)
      let data1 = promise1.data
      let promiseStatus1 = data1.status
      this.$toastUtil.showMessage(`圈次操作${promiseStatus1 ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus1 ? 'success' : 'error')

      if (promiseStatus1) {
        this.manageDialog.visible = false
      }
    },
    async saveInstructionBatch () {
      let planId = this.manageDialog.plan.id
      let instructionList = this.manageDialog.instruction.instructions
      let promise = await PlanInstructionModel.saveInstructionBatch(planId, instructionList)
      let data = promise.data
      let promiseStatus = data.status
      this.$toastUtil.showMessage(`指令创建${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.manageDialog.visible = false
      }
    },
    /* ==============查看圈次详情部分代码============== */
    /**
     * table expand查看详情
     */
    togglePlanDetailVisible (rowData) {
      this.planDetailDialog.planData = rowData
      /* 切换是否显示 */
      this.planDetailDialog.visible = !this.planDetailDialog.visible
      /* 清除数据与设置数据 */
      if (!this.planDetailDialog.visible) {
        this.emptyPlanDetail()
      }
    },
    onPlanDetailOpened () {
      let rowData = this.planDetailDialog.planData
      if (rowData.actualStartTime) {
        /* 获取测控质量信息 */
        this.$nextTick(() => {
          this.$refs.qualityChart.initFrameQualityChart(rowData)
        })
        /* 获取分系统异常信息 */
        this.getPlanLogsByPlanId(rowData.id)
      }
      /* 获取异常报警信息 */
      if (rowData.actualStartTime && !rowData.actualEndTime) {
        this.planDetailDialog.dingTalkLogsIntervalId = setInterval(() => {
          this.getParamErrorLogsByCondition(rowData)
        }, 1000)
      } else {
        this.getParamErrorLogsByCondition(rowData)
      }
      /* 获取值班日志 */
      this.planDetailDialog.description = rowData.description
    },
    onPlanDetailClose () {
      if (this.planDetailDialog.dingTalkLogsIntervalId) {
        clearInterval(this.planDetailDialog.dingTalkLogsIntervalId)
      }
      if (this.$refs.qualityChart) {
        this.$refs.qualityChart.stopUpdateChartData()
        this.$refs.qualityChart.clearFrameQualityChart()
      }
      this.emptyPlanDetail()
    },
    emptyPlanDetail () {
      this.planDetailDialog.dingTalkLogs = []
      this.planDetailDialog.planLogs = []
      this.planDetailDialog.planData = {}
    },
    /* ==============新建圈次/批量新建圈次部分代码============== */
    showCreateDialog () {
      /* 重置createDialog信息 */
      this.resetCreateDialog()
      /* 显示dialog */
      this.createDialog.visible = true
    },
    async doSubmitCreate () {
      switch (this.createDialog.activeTab) {
        case '新建圈次':
          await this.saveOrUpdatePlan(this.createDialog.plan)
          break
        case '批量新建圈次':
          await this.savePlanBatch()
          break
        default:
      }
      await this.getTelemetryPlansByCondition()
    },
    async savePlanBatch () {
      let batchPlan = this.createDialog.batchPlan

      /* 校验是否选择了卫星型号 */
      if (!batchPlan.satelliteId) {
        this.$toastUtil.showMessage('未选择卫星型号!', 'error')
        return
      }
      /* 校验是否填入了测控计划信息 */
      if (!batchPlan.plans) {
        this.$toastUtil.showMessage('测控计划信息为空!', 'error')
        return
      }
      /* 校验是否所有的测控计划都设置了值班人 */
      let isCaretakerUnselected = batchPlan.plans.some(item => {
        return !item.caretakerUserId
      })
      if (isCaretakerUnselected) {
        this.$toastUtil.showMessage('存在未选择值班人员的计划!', 'error')
        return
      }

      let promise = await TelemetryPlanModel.saveBatch(batchPlan.plans)
      let data = promise.data
      let promiseStatus = data.status
      this.$toastUtil.showMessage(`批量新建圈次${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.createDialog.visible = false
      }
    },
    onBatchContentInput () {
      if (!this.createDialog.batchPlan.satelliteId) {
        this.createDialog.batchPlan.content = ''
        this.$toastUtil.showMessage('尚未选择卫星型号!', 'error')
        return
      }
      this.createDialog.batchPlan.plans = []
      /* 校验圈次信息是否符合格式 */
      let plans = []
      let contents = this.createDialog.batchPlan.content.split('\n')
      let reg = /(\d+)\s+([\u4E00-\u9FA5]+)\s+(\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})\s+(\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})\s+(\d+.*\d*)\s+(\d+.*\d*)/
      for (let i = 0, len = contents.length; i < len; i++) {
        let content = contents[i]
        let isValid = reg.test(content)
        if (!isValid) {
          continue
        }
        let { $1, $2, $3, $4, $5, $6 } = RegExp
        let plan = {
          id: $1.trim(),
          station: $2.trim(),
          scheduledStartTime: $3.trim(),
          scheduledEndTime: $4.trim(),
          scheduledDuration: $5.trim(),
          maxElevation: $6.trim(),
          caretakerUserId: null,
          satelliteId: this.createDialog.batchPlan.satelliteId
        }
        if (new Date($3).getTime() > new Date($4).getTime()) {
          this.$toastUtil.showMessage(`序号为${$1}的圈次结束时间早于开始时间!`, 'error')
          continue
        }
        plans.push(plan)
      }
      this.createDialog.batchPlan.plans = plans
    },
    /* ==============查看指令上注详情部分代码============== */
    showInstructionDetailDialog (rowData) {
      this.resetInstructionDetailDialog()
      this.instructionDetailDialog.visible = true
      this.instructionDetailDialog.planData = rowData
    },
    async onInstructionDetailDialogOpened () {
      const rowData = this.instructionDetailDialog.planData
      /* 初始化遥测帧质量Chart */
      if (rowData.actualStartTime) {
        this.$nextTick(async () => {
          await this.$refs.instructionQualityChart.initFrameQualityChart(rowData)
        })
      }
      /* 赋值 */
      let planId = rowData.id
      let promise = await PlanInstructionModel.getInstructionsByPlanId(planId)
      this.instructionDetailDialog.instructions = promise.data.info
      /* 定时刷新指令状态 */
      this.instructionDetailDialog.updateIntervalId = setInterval(async () => {
        let promise = await PlanInstructionModel.getInstructionsByPlanId(planId)
        this.instructionDetailDialog.instructions = promise.data.info
        let processStatusMap = {
          1: 'finish', // 只是用finish的样式，实际上为wait
          2: 'finish', // 只是用finish的样式，实际上为process
          3: 'success',
          4: 'error'
        }
        this.instructionDetailDialog.instructions.forEach((item, index) => {
          let status = item.status
          if (status === 0) {
            this.setInstructionStepInfo(index, 0, 'process')
          } else {
            let active = item.status.toString().substr(0, 1)
            let status = item.status.toString().substr(1, 2)
            let processStatus = processStatusMap[status]
            this.setInstructionStepInfo(index, active, processStatus, item.statusDesc)
          }
        }
        )
      }, 500)
    },
    setInstructionStepInfo (instructionIndex, active, processStatus, desc = '') {
      active = parseInt(active)
      let steps = JSON.parse(JSON.stringify(this.instructionDetailDialog.steps))
      /* 将已经历的step状态设为success */
      for (let i = 0; i <= active; i++) {
        let currentStep = steps[i]
        if (i !== active) {
          currentStep.status = 'success'
        } else {
          currentStep.status = processStatus
        }
      }
      this.instructionDetailDialog.instructions[instructionIndex].stepInfo = {
        active: active,
        steps: steps
      }
      if (desc) {
        this.instructionDetailDialog.instructions[instructionIndex].stepInfo.steps[active].description = desc
      }

      /* 这里将激活的active加1，从而跳转到下一步 */
      this.instructionDetailDialog.instructions[instructionIndex].stepInfo.active = active + 1
    },
    closeInstructionDetailDialog () {
      /* 清除指令上注情况更新interval */
      clearInterval(this.instructionDetailDialog.updateIntervalId)
      /* 停止更新指令上注情况中的遥测帧质量图 */
      if (this.$refs.instructionQualityChart) {
        this.$refs.instructionQualityChart.stopUpdateChartData()
        this.$refs.instructionQualityChart.clearFrameQualityChart()
      }
    },
    /* ==============其他代码============== */
    async getTelemetryPlansByCondition (current, triggerByButton = false, needLoading = true) {
      !needLoading || (this.table.isLoading = true)
      if (triggerByButton) { // 若是点击“条件查询”按钮触发的事件
        this.table.page.current = 1
        this.search = this.$objectUtil.deepClone(this.tempSearch)
      }
      let promise = await TelemetryPlanModel.getTelemetryPlansPaging(this.search, this.table.page)
      let response = promise.data
      this.table.data = response.info.records
      this.table.page.total = response.info.total
      !needLoading || (this.table.isLoading = false)
      needLoading && this.$refs.plTable.pagingScrollTopLeft()
      return response.status
    },
    async removePlan () {
      let planId = this.manageDialog.plan.id
      let promise = await TelemetryPlanModel.remove(planId)
      if (promise.data.status) {
        this.manageDialog.visible = false
        this.$toastUtil.showMessage('删除圈次成功', 'success')
        /* 重复获取两次遥测计划 */
        // 第一次，若当前页数据已全部被删除，则会将currentPage置为上一页
        await this.getTelemetryPlansByCondition()
        // 第二次，根据新的currentPage获取当前页数据
        await this.getTelemetryPlansByCondition()
      }
    },
    checkTempPlan (plan) {
      let checkProps = ['station', 'scheduledStartTime', 'scheduledEndTime', 'scheduledDuration',
        'maxElevation', 'satelliteId', 'caretakerUserId']
      for (let i = 0, len = checkProps.length; i < len; i++) {
        let key = checkProps[i]
        if (!plan[key]) {
          this.$toastUtil.showMessage(`${key}不能为空!`, 'error')
          return false
        }
      }
      let { scheduledStartTime, scheduledEndTime } = plan
      if (new Date(scheduledStartTime).getTime() - new Date(scheduledEndTime).getTime() > 0) {
        this.$toastUtil.showMessage('结束时间不能早于开始时间!', 'error')
        return false
      }
      return true
    },
    /**
     * 设置table高度
     */
    calcTableHeight () {
      this.$nextTick(() => {
        let clientHeight = document.body.clientHeight
        let searchFormHeight = document.getElementsByClassName('el-collapse')[0].offsetHeight
        const pageHeaderHeight = 50 // Header高度
        const paginationHeight = 32 // 分页栏高度
        const others = 53 // 余量
        this.table.height = (clientHeight - pageHeaderHeight - paginationHeight - searchFormHeight - others)
        /* table高度发生变化后 重新布局及重载数据 避免表格布局、数据显示错乱问题 */
        this.$refs.plTable.doLayout()
        this.$refs.plTable.reloadData([])
        this.$refs.plTable.reloadData(this.table.data)
      })
    },
    /**
     * 搜索条件Collapse toggle时回调
     */
    onSearchCollapseChange (activeName) {
      setTimeout(() => {
        this.calcTableHeight()
      }, 500)
    },
    async getParamErrorLogsByCondition (rowData) {
      let { actualStartTime, actualEndTime, scheduledEndTime, satelliteId } = rowData
      let condition = {
        satelliteId: satelliteId,
        type: 1
      }

      /* 如果实际过境时间为空则用预计过境时间+10分钟做终止时间 */
      let endTime = null
      if (actualEndTime) {
        endTime = actualEndTime
      } else {
        let temp = new Date(scheduledEndTime)
        temp.setTime(temp.setMinutes(temp.getMinutes() + 10))
        endTime = this.$dateUtil.formatTimeStamp(temp.getTime())
      }

      condition.timeRange = [
        actualStartTime,
        endTime
      ]
      let promise = await DingTalkModel.getDingTalkLogsByCondition(condition)
      this.planDetailDialog.dingTalkLogs = promise.data.info
    },
    async getPlanLogsByPlanId (planId) {
      let promise = await PlanLogModel.getPlanLogsByPlanId(planId)
      this.planDetailDialog.planLogs = promise.data.info
    },
    async getSatelliteOptions () {
      this.option.satellites = []
      let promise = await SatelliteModel.getSatellites()
      let satellites = promise.data.info
      satellites.forEach(item => {
        let option = {
          label: item.cnName,
          value: item.id
        }
        this.option.satellites.push(option)
      })
    },
    async getCareTakerOptions () {
      this.option.caretakers = []
      let promise = await UserModel.getByRoleName('运管人员')
      let caretakers = promise.data.info
      caretakers.forEach(item => {
        let option = {
          label: item.nickname,
          value: item.id
        }
        this.option.caretakers.push(option)
      })
    },
    addPlanLog (index) {
      let duty = this.manageDialog.duty
      duty.planLogs.splice(index + 1, 0, {
        key: this.$fun.getUUID(),
        systemType: null,
        content: '',
        planId: null,
        planType: 1
      })
    },
    minusPlanLog (index) {
      let duty = this.manageDialog.duty
      duty.planLogs.splice(index, 1)
    },
    resetManageDialog () {
      let backup = this.manageDialog.originBackup
      this.manageDialog = JSON.parse(backup)
      this.manageDialog.originBackup = backup
    },
    resetCreateDialog () {
      let backup = this.createDialog.originBackup
      this.createDialog = JSON.parse(backup)
      this.createDialog.originBackup = backup
    },
    resetInstructionDetailDialog () {
      let backup = this.instructionDetailDialog.originBackup
      this.instructionDetailDialog = JSON.parse(backup)
      this.instructionDetailDialog.originBackup = backup
    },
    onInstructionContentInput () {
      this.manageDialog.instruction.instructions = []
      /* 校验圈次信息是否符合格式 */
      let instructions = []
      let contents = this.manageDialog.instruction.content.split('\n\n')
      let reg = /(.*程控.*\n)(.*)/
      for (let i = 0, len = contents.length; i < len; i++) {
        let content = contents[i]
        let isValid = reg.test(content)
        if (!isValid) {
          continue
        }
        let { $1, $2 } = RegExp
        let description = $1.trim()
        let rawContent = $2.replace(/\s*/g, '')
        let instruction = {
          description: description,
          rawContent: rawContent
        }
        if (rawContent.length % 16 !== 0) {
          this.$toastUtil.showMessage(`${description}指令长度错误！`, 'error', 10000)
          return
        }
        instructions.push(instruction)
      }
      this.manageDialog.instruction.instructions = instructions
    },
    /**
     * 根据条件给table中某row上色
     */
    paintRow ({ row, rowIndex }) {
      let rowData = this.table.data[rowIndex]
      if (rowData.actualStartTime && !rowData.actualEndTime) {
        return 'row--warning'
      }
    },
    /**
     * 管理页面计划开始时间/计划结束时间change时触发
     */
    onManageTimeChange () {
      let plan = this.manageDialog.plan
      let startTime = plan.scheduledStartTime
      let endTime = plan.scheduledEndTime
      if (!startTime || !endTime) {
        plan.scheduledDuration = 0.00
        return
      }
      plan.scheduledDuration = ((new Date(endTime) - new Date(startTime)) / 1000 / 60).toFixed(2)
    },
    /**
     * 单计划添加页面计划开始时间/计划结束时间change时触发
     */
    onCreateTimeChange () {
      let plan = this.createDialog.plan
      let startTime = plan.scheduledStartTime
      let endTime = plan.scheduledEndTime
      if (!startTime || !endTime) {
        plan.scheduledDuration = 0.00
        return
      }
      plan.scheduledDuration = ((new Date(endTime) - new Date(startTime)) / 1000 / 60).toFixed(2)
    }
  },
  computed: {
    getInstructionDetailHeight () {
      if (this.instructionDetailDialog.visible && this.instructionDetailDialog.planData.actualStartTime) {
        return document.body.clientHeight * 0.75 - 180
      } else {
        return document.body.clientHeight * 0.76
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
$iconContainerSize: 6px;
$iconSize: 26px;

.telemetry-plan {
  &__search-form {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
  }

  /* collapse上的搜索bar */
  &__search-form-collapse {
    .el-collapse-item__content {
      padding-bottom: 0 !important;
    }

    .el-date-editor--datetimerange {
      width: 355px !important;
    }

    .el-form-item {
      margin-right: 20px !important;
    }
  }

  /* 分页容器 */
  &__pagination-container {
    display: flex;
    margin-top: 20px;
    justify-content: center;
  }

  /* 管理dialog */
  &__manage-dialog {
    .el-form-item__label {
      white-space: nowrap;
    }

    form {
      width: 300px;
      margin-left: 50px;
    }

    .telemetry-plan__ {
      &system-log-item {
        white-space: nowrap;
        margin-bottom: 8px;

        .el-input:nth-child(2) {
          margin-left: 10px;
        }
      }

      &system-log-plus {
        font-size: 30px;
        margin-left: 8px;
        vertical-align: middle;
      }
    }
  }

  /* 新建/编辑/批量新建圈次dialog */
  &__edit-dialog {
    .el-form-item__label {
      white-space: nowrap;
    }
  }

  /* 表格 */
  &__table {
    /* row warning样式 */
    .row--warning {
      $borderWidth: 1px;
      $borderColor: orange;
      $animationDuration: 2s;

      td {
        border: none;

        &:nth-of-type(1) {
          //border-left: $borderWidth solid $borderColor;
        }

        &:last-of-type {
          //border-right: $borderWidth solid $borderColor;
        }

        background: #ffb9a9 !important;
        //border-top: $borderWidth solid $borderColor;
        //border-bottom: $borderWidth solid $borderColor;
        animation: pulse;
        -webkit-animation-duration: $animationDuration;
        animation-duration: $animationDuration;
        -webkit-animation-iteration-count: infinite;
        animation-iteration-count: infinite;
      }
    }
  }

  /* 圈次详情 */
  &__detail {
    display: inline;
    white-space: nowrap;
    color: forestgreen;

    .badge-disabled sup {
      background-color: gray;
    }

    .badge-quality sup {
      background-color: cadetblue;
    }

    .badge-warning sup {
      background-color: orange;
    }

    .badge-log sup {
      background-color: indianred;
    }

    .badge-description sup {
      background-color: yellowgreen;
    }

    .el-badge__content {
      border-radius: 50%;
      color: #fff;
      display: inline-block;
      font-size: 12px;
      height: 14px;
      line-height: 14px;
      padding: 0 0.4px;
      white-space: nowrap;
      border: 1px solid #fff;
      min-width: 16.36px;
    }
  }

  /* 查看详情expand */
  &__plan-detail {
    font-size: 0;
    height: 78.5vh;
    overflow-y: scroll;

    label {
      width: 90px;
      color: #99a9bf;
    }

    .el-form-item {
      margin-right: 0;
      margin-bottom: 0;
      width: 100%;
    }

    .el-form-item__content {
      width: 100%;
    }

    .el-alert {
      line-height: 24px;
      margin-bottom: 10px;
    }
  }
}
</style>
