<template>
  <div>
    <el-collapse accordion value="searchForm" class="telemetry-plan__search-form-collapse"
                 @change="onSearchCollapseChange">
      <el-collapse-item name="searchForm">
        <template slot="title">
          查询条件<i class="header-icon el-icon-search"></i>
        </template>
        <el-form :inline="true" class="param-query__search-form">
          <!-- 是否过境 -->
          <el-form-item label="是否过境">
            <el-select v-model="tempSearch.isPassed" placeholder="过境类型" style="width: 125px;">
              <el-option v-for="item in option.passType" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
          <!-- 卫星型号 -->
          <el-form-item label="卫星型号">
            <el-select v-model="tempSearch.satelliteId" placeholder="请选择卫星型号" clearable style="width: 150px;">
              <el-option v-for="item in option.satellites" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
          <!-- 站点名称 -->
          <el-form-item label="值班人员">
            <el-select v-model="tempSearch.caretakerUserId" placeholder="值班人员" clearable style="width: 110px;">
              <el-option v-for="item in option.caretakers" :key="item.value"
                         :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
          <!-- 站点名称 -->
          <el-form-item label="站点名称">
            <el-input v-model="tempSearch.station" placeholder="请输入站点名称" style="width: 135px;"/>
          </el-form-item>
          <!-- 时间类型 -->
          <el-form-item label="时间类型">
            <el-select v-model="tempSearch.timeType" placeholder="时间类型" style="width: 110px">
              <el-option v-for="item in option.timeType" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
            <el-date-picker v-model="tempSearch.timeRange" type="datetimerange"
                            :picker-options="tempSearch.timePickerOptions"
                            range-separator="至" start-placeholder="开始时间" end-placeholder="结束时间"
                            class="telemetry-plan__time-condition" value-format="yyyy-MM-dd HH:mm:ss">
            </el-date-picker>
          </el-form-item>
          <!-- SubmitButton -->
          <el-form-item>
            <el-button type="primary" @click="getTelemetryPlansByCondition(true)">查询</el-button>
          </el-form-item>
        </el-form>
      </el-collapse-item>
    </el-collapse>

    <!-- Plan Table  -->
    <pl-table ref="plTable" :data="table.data" :height="table.height"
              v-loading.body="table.isLoading"
              element-loading-text="拼命加载中"
              element-loading-spinner="el-icon-loading"
              element-loading-background="rgba(255, 255, 255, 0.8)"
              border fit highlight-current-row stripe
              class="telemetry-plan__table">
      <pl-table-column align="center" type="index" label="序号" width="70"/>
      <pl-table-column align="center" label="名称" prop="code" min-width="100"/>
      <pl-table-column align="center" label="站点" prop="station" min-width="70"/>
      <pl-table-column align="center" label="计划开始时间" min-width="105">
        <template slot-scope="scope">
          <div v-html="scope.row.scheduledStartTime.slice(0,10)+'<br/>'+scope.row.scheduledStartTime.slice(11)"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="计划结束时间" min-width="105">
        <template slot-scope="scope">
          <div v-html="scope.row.scheduledEndTime.slice(0,10)+'<br/>'+scope.row.scheduledEndTime.slice(11)"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="实际开始时间" min-width="105">
        <template slot-scope="scope">
          <div v-if="scope.row.actualStartTime"
               v-html="scope.row.actualStartTime.slice(0,10)+'<br/>'+scope.row.actualStartTime.slice(11)"/>
          <div v-else v-text="'暂无'" style="color: gray;"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="实际结束时间" min-width="105">
        <template slot-scope="scope">
          <div v-if="scope.row.actualEndTime"
               v-html="scope.row.actualEndTime.slice(0,10)+'<br/>'+scope.row.actualEndTime.slice(11)"/>
          <div v-else v-text="'暂无'" style="color: gray;"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="计划时长(min)" min-width="110">
        <template slot-scope="scope">
          <div v-if="scope.row.scheduledDuration" v-html="scope.row.scheduledDuration"/>
          <div v-else v-text="'暂无'" style="color: gray;"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="最高仰角(°)" prop="maxElevation" width="100">
        <template slot-scope="scope">
          <div v-if="scope.row.maxElevation" v-html="scope.row.maxElevation"/>
          <div v-else v-text="'暂无'" style="color: gray;"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="所属卫星" prop="satellite.cnName" width="80"/>
      <pl-table-column align="center" label="是否上注指令" width="140">
        <template slot-scope="scope">
          <el-button v-if="scope.row.instructionListCount" type="text"
                     @click="showInstructionDetailDialog(scope.row.id)">
            查看详情
          </el-button>
          <div v-else style="color: gray">无上注指令</div>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="值班人员" width="80">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.caretakerUser" :content="'手机号:'+scope.row.caretakerUser.mobile"
                      placement="bottom">
            <el-tag v-text="scope.row.caretakerUser.nickname"/>
          </el-tooltip>
          <span v-else v-text="'暂未设定'"/>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="圈次详情" width="200">
        <template slot-scope="scope">
          <div v-if="scope.row.actualStartTime">
            <p class="telemetry-plan__detail">
            <span style="color: seagreen;">质量
              <el-badge type="warning" v-if="scope.row.actualEndTime"
                        :value="getFrameQualityScore(scope.row)"/>
              <el-badge type="warning" v-else :value="0"/>
            </span>
              <span style="color: seagreen;margin-left: 6px">报警
              <el-badge type="primary" :value="scope.row.dingTalkLogListCount"/>
            </span>
              <span style="color: seagreen;margin-left: 6px;">日志
              <el-badge class="mark" :value="scope.row.caretakerLogListCount"/>
            </span>
            </p>
            <el-button type="text" @click="togglePlanDetailExpand(scope.row)">
              {{ scope.row.expansion ? '收起' : '查看详情' }}
            </el-button>
          </div>
          <div style="color: grey" v-else>未过境暂无详情</div>
        </template>
      </pl-table-column>
      <!-- 圈次详情 -->
      <pl-table-column align="center" type="expand" width="1">
        <!-- eslint-disable-next-line vue/no-unused-vars-->
        <template slot-scope="scope">
          <el-form label-position="left" inline class="telemetry-plan__table-expand">
            <el-form-item label="测控质量图">
              <div id="frameQualityChart"></div>
            </el-form-item>
            <el-form-item label="异常报警">
              <pl-table :data="planDetail.dingTalkLogs" :height="300"
                        border fit highlight-current-row stripe>
                <pl-table-column align="center" type="index" label="序号" width="100"/>
                <pl-table-column align="center" label="时间" prop="insertTime" width="240"/>
                <pl-table-column align="center" label="报错信息" prop="content" min-width="200"/>
              </pl-table>
            </el-form-item>
            <el-form-item label="值班日志">
              <div v-if="planDetail.caretakerLogs.length">
                <el-alert v-for="item in planDetail.caretakerLogs" :key="item.id"
                          type="warning" show-icon :title="item.type+'分系统'" :description="item.content"/>
              </div>
              <div v-else style="text-align: center;color: grey;">暂无值班日志...</div>
            </el-form-item>
          </el-form>
        </template>
      </pl-table-column>
      <pl-table-column align="center" label="管理" width="180">
        <template slot-scope="scope">
          <el-button @click="showManageDialog(scope.row.id)">管理</el-button>
          <el-popconfirm confirmButtonText='确认' cancelButtonText='取消' icon="el-icon-info" iconColor="red"
                         title="是否确定删除该圈次？" @onConfirm="removePlan(scope.row.id)">
            <el-button type="danger" slot="reference" style="margin-left: 8px">删除</el-button>
          </el-popconfirm>
        </template>
      </pl-table-column>
    </pl-table>
    <!-- Expired Plan Pagination -->
    <div class="telemetry-plan__pagination-container">
      <el-pagination background layout="total,prev, pager, next,jumper"
                     :page-size="table.page.size" :total="table.page.total"
                     :current-page.sync="table.page.current"
                     @current-change="getTelemetryPlansByCondition"/>
    </div>

    <!-- 管理dialog -->
    <el-dialog class="telemetry-plan__manage-dialog" :title="manageDialog.activeTab"
               :visible.sync="manageDialog.visible" :close-on-click-modal=false>
      <el-tabs v-model="manageDialog.activeTab">
        <!-- 圈次管理Tab -->
        <el-tab-pane label="圈次管理" name="圈次管理">
          <el-form :model="manageDialog.plan" label-position="right" label-width="100px">
            <el-form-item label="圈次名称" required>
              <el-input type="text" v-model="manageDialog.plan.code"/>
            </el-form-item>
            <el-form-item label="站点" required>
              <el-input type="text" v-model="manageDialog.plan.station"/>
            </el-form-item>
            <el-form-item label="计划开始时间" required>
              <el-date-picker v-model="manageDialog.plan.scheduledStartTime" type="datetime"
                              placeholder="选择日期时间" value-format="yyyy-MM-dd HH:mm:ss"/>
            </el-form-item>
            <el-form-item label="计划结束时间" required>
              <el-date-picker v-model="manageDialog.plan.scheduledEndTime" type="datetime" placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss">
              </el-date-picker>
            </el-form-item>
            <el-form-item label="计划时长(min)" required>
              <el-input type="text" v-model="manageDialog.plan.scheduledDuration"/>
            </el-form-item>
            <el-form-item label="最高仰角(°)" required>
              <el-input type="text" v-model="manageDialog.plan.maxElevation"/>
            </el-form-item>
            <el-form-item label="卫星型号" required>
              <el-select v-model="manageDialog.plan.satelliteId" placeholder="请选择卫星型号">
                <el-option v-for="item in option.satellites" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </el-form-item>
            <el-form-item label="值班人员" required>
              <el-select v-model="manageDialog.plan.caretakerUserId" placeholder="值班人员">
                <el-option v-for="item in option.caretakers" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <!-- 值班管理Tab -->
        <el-tab-pane label="值班日志管理" name="值班日志管理">
          <el-form label-position="right" label-width="100px">
            <el-form-item label="分系统日志" required>
              <transition-group
                  enter-active-class="animate__animated animate__slideInLeft animate__faster"
                  leave-active-class="animate__animated animate__fadeOutRight animate__faster">
                <p v-for="(item,index) in manageDialog.duty.caretakerLogs" :key="item.key"
                   class="telemetry-plan__system-log-item">
                  <el-select v-model="manageDialog.duty.caretakerLogs[index].type"
                             placeholder="分系统类别" style="width: 125px;">
                    <el-option v-for="item in option.systemType" :key="item.value"
                               :label="item.label" :value="item.value"/>
                  </el-select>
                  <el-input type="text" placeholder="请输入分系统描述" style="width: 420px"
                            v-model="manageDialog.duty.caretakerLogs[index].content"/>
                  <i class="el-icon-circle-plus telemetry-plan__system-log-plus" @click="addSystemLog(index)"/>
                  <i v-if="index" class="el-icon-remove telemetry-plan__system-log-plus"
                     @click="minusSystemLog(index)"/>
                </p>
              </transition-group>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <!-- 指令上注管理Tab -->
        <el-tab-pane label="指令上注管理" name="指令上注管理">
          <el-form label-position="right" label-width="100px" style='width: 90%; margin-left:50px;'>
            <el-form-item label="上注指令" required>
              <el-input type="textarea" v-model="manageDialog.instruction.content" :autosize="{ minRows: 8, maxRows:14}"
                        @input="onInstructionContentInput"/>
            </el-form-item>
            <el-form-item label="解析指令" required v-if="manageDialog.instruction.instructions">
              <pl-table :data="manageDialog.instruction.instructions"
                        border fit highlight-current-row stripe>
                <pl-table-column align="center" label="序号" type="index" width="55" sortable/>
                <pl-table-column align="center" label="描述" prop="description" min-width="45"/>
                <pl-table-column align="center" label="指令内容" prop="rawContent" min-width="150"/>
              </pl-table>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
      <div slot="footer">
        <el-button @click="manageDialog.visible=false">取 消</el-button>
        <el-button type="success" @click="doSubmitManage">提 交</el-button>
      </div>
    </el-dialog>

    <!-- 添加圈次/批量添加圈次Dialog -->
    <el-dialog class="telemetry-plan__manage-dialog" :title="createDialog.activeTab"
               :visible.sync="createDialog.visible" :close-on-click-modal=false>
      <el-tabs v-model="createDialog.activeTab">
        <el-tab-pane label="新建圈次" name="新建圈次">
          <el-form label-position="right" label-width="100px" style='width: 300px; margin-left:50px;'>
            <el-form-item label="圈次名称" required>
              <el-input type="text" v-model="createDialog.plan.code"/>
            </el-form-item>
            <el-form-item label="站点" required>
              <el-input type="text" v-model="createDialog.plan.station"/>
            </el-form-item>
            <el-form-item label="开始时间" required>
              <el-date-picker v-model="createDialog.plan.scheduledStartTime" type="datetime"
                              placeholder="选择日期时间" value-format="yyyy-MM-dd HH:mm:ss"/>
            </el-form-item>
            <el-form-item label="结束时间" required>
              <el-date-picker v-model="createDialog.plan.scheduledEndTime" type="datetime" placeholder="选择日期时间"
                              value-format="yyyy-MM-dd HH:mm:ss">
              </el-date-picker>
            </el-form-item>
            <el-form-item label="时长(min)" required>
              <el-input type="text" v-model="createDialog.plan.scheduledDuration"/>
            </el-form-item>
            <el-form-item label="最高仰角(°)" required>
              <el-input type="text" v-model="createDialog.plan.maxElevation"/>
            </el-form-item>
            <el-form-item label="卫星型号" required>
              <el-select v-model="createDialog.plan.satelliteId" placeholder="请选择卫星型号">
                <el-option v-for="item in option.satellites" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </el-form-item>
            <el-form-item label="值班人员" required>
              <el-select v-model="createDialog.plan.caretakerUserId" placeholder="值班人员">
                <el-option v-for="item in option.caretakers" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="批量新建圈次" name="批量新建圈次">
          <el-form label-position="right" label-width="100px" style='width: 92%; margin-left:50px;'>
            <el-form-item label="卫星型号" required>
              <el-select v-model="createDialog.batchPlan.satelliteId" placeholder="请选择卫星型号">
                <el-option v-for="item in option.satellites" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </el-form-item>
            <el-form-item label="示例文本" required>
              <el-input type="textarea" :value="createDialog.batchPlan.example" autosize disabled/>
            </el-form-item>
            <el-form-item label="圈次信息" required>
              <el-input type="textarea" v-model="createDialog.batchPlan.content" :autosize="{ minRows: 8, maxRows:14}"
                        @input="onBatchContentInput"/>
            </el-form-item>
            <el-form-item label="解析数据" required v-if="createDialog.batchPlan.plans">
              <pl-table :data="createDialog.batchPlan.plans" element-loading-text="拼命加载中" border fit
                        highlight-current-row stripe>
                <pl-table-column align="center" label="序号" prop="id" width="50"/>
                <pl-table-column align="center" label="站点" prop="station" min-width="60"/>
                <pl-table-column align="center" label="开始时间" prop="scheduledStartTime" min-width="150" sortable/>
                <pl-table-column align="center" label="结束时间" prop="scheduledEndTime" min-width="150" sortable/>
                <pl-table-column align="center" label="时长(min)" prop="scheduledDuration" min-width="105" sortable/>
                <pl-table-column align="center" label="最高仰角(°)" prop="maxElevation" min-width="118" sortable/>
                <pl-table-column align="center" label="值班人员" min-width="115">
                  <template slot-scope="scope">
                    <el-select v-model="scope.row.caretakerUserId" placeholder="请选择">
                      <el-option v-for="item in option.caretakers" :key="item.value"
                                 :label="item.label" :value="item.value"/>
                    </el-select>
                  </template>
                </pl-table-column>
              </pl-table>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div slot="footer">
        <el-button @click="createDialog.visible=false">取 消</el-button>
        <el-button type="success" @click="doSubmitCreate">确 定</el-button>
      </div>
    </el-dialog>

    <!-- 查看指令详情dialog -->
    <el-dialog title="指令发送详情页" :visible.sync="instructionDetailDialog.visible"
               @close="closeInstructionDetailDialog"
               :close-on-click-modal=false fullscreen>
      <pl-table :data="instructionDetailDialog.instructions" element-loading-text="拼命加载中"
                border fit highlight-current-row stripe>
        <pl-table-column align="center" label="序号" type="index" width="55" sortable/>
        <pl-table-column align="center" label="描述" prop="description" width="450"/>
        <pl-table-column align="center" label="指令内容" prop="rawContent" min-width="150"/>
        <pl-table-column label="状态" min-width="150">
          <template slot-scope="scope">
            <el-steps v-if="scope.row.stepInfo" align-center
                      :active="scope.row.stepInfo.active">
              <el-step v-for="(item,index) in scope.row.stepInfo.steps"
                       :title=item.title :description=item.description
                       :key="index" :status="item.status">
              </el-step>
            </el-steps>
          </template>
        </pl-table-column>
      </pl-table>
    </el-dialog>

    <!-- 右下角操作区 -->
    <div class="telemetry-plan__operation-container animate__animated animate__wobble">
      <el-button type="primary" icon="el-icon-save-batch" circle @click="showCreateDialog"/>
    </div>
  </div>
</template>

<script>
import SatelliteModel from 'api/SatelliteModel'
import TelemetryPlanModel from 'api/TelemetryPlanModel'
import UserModel from 'api/UserModel'
import EnumerateModel from 'api/EnumerateModel'
import DingTalkModel from 'api/DingTalkModel'
import FrameModel from 'api/FrameModel'
import PlanInstructionModel from 'api/PlanInstructionModel'

export default {
  data () {
    return {
      collapseActive: ['1', '2'],
      table: {
        data: [],
        page: {
          size: 5,
          total: 0,
          current: 1
        },
        height: 410,
        isLoading: false
      },
      tempSearch: {
        isPassed: null, // true-已过境 false-未过境 null-全部
        satelliteId: null,
        timeType: null,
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
        isPassed: null, // true-已过境 false-未过境 null-全部
        satelliteId: null,
        timeType: null,
        timeRange: null,
        station: '',
        caretakerUserId: null
      },
      option: {
        satellites: [], // 卫星型号options
        caretakers: [], // 值班人员options
        systemType: [], // 分系统类型options
        passType: [ // 过境类型
          {
            label: '全部圈次',
            value: null
          },
          {
            label: '已过境圈次',
            value: true
          },
          {
            label: '未过境圈次',
            value: false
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
      planDetail: {
        caretakerLogs: [], // 圈次值班日志
        dingTalkLogs: [], // 钉钉值班日志
        qualityChart: {
          object: null,
          option: {},
          xDataZoom: {
            startValue: null,
            endValue: null
          }
        },
        updateQualityChartIntervalId: null
      },
      manageDialog: {
        originBackup: null, // manageDialog初始状态备份
        visible: false,
        activeTab: '圈次管理',
        plan: {}, // 圈次信息
        duty: { // 值班人员信息
          caretakerId: null,
          caretakerLogs: [{
            key: this.$fun.generateUUID(), // 随便给个ID
            type: null,
            content: '',
            telemetryPlanId: null
          }]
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
  mounted () {
    /* 备份manageDialog原始值 */
    this.manageDialog.originBackup = JSON.stringify(this.manageDialog)
    this.createDialog.originBackup = JSON.stringify(this.createDialog)
    /* 初始化页面上遥测计划 */
    this.getTelemetryPlansByCondition()
    /* 获得el-select中options */
    this.getSatelliteOptions()
    this.getCareTakerOptions()
    this.getSystemTypeOptions()
    /* 计算表高度 */
    this.calcTableHeight()
  },
  methods: {
    /* ==============管理圈次详情部分代码============== */
    async showManageDialog (planId) {
      /* 重置manageDialog信息 */
      this.resetManageDialog()
      /* 获取圈次信息 */
      this.manageDialog.plan = this.$fun.deepClone(this.table.data.find(item => {
        return item.id === planId
      }))
      /* 获取值班日志信息 */
      let promise1 = await TelemetryPlanModel.getCaretakerLogsByPlanId(planId)
      let caretakerLogList = promise1.data.info
      if (caretakerLogList.length) {
        this.manageDialog.duty.caretakerLogs = []
        caretakerLogList.forEach(item => {
          this.manageDialog.duty.caretakerLogs.push({
            key: item.id, // 随便给个ID
            type: item.type,
            content: item.content,
            telemetryPlanId: item.telemetryPlanId,
            caretakerUserId: item.caretakerUserId
          })
        })
      }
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
      this.closeAllPlanDetailExpand()
      switch (this.manageDialog.activeTab) {
        case '圈次管理':
          await this.saveOrUpdatePlan(this.manageDialog.plan)
          break
        case '值班日志管理':
          await this.saveOrUpdateCaretakerLogs()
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
      this.$toast.showMessage(`圈次操作${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.manageDialog.visible = false
        this.createDialog.visible = false
      }
      await this.getTelemetryPlansByCondition()
    },
    async saveOrUpdateCaretakerLogs () {
      let { id, caretakerUserId } = this.manageDialog.plan
      if (!id) {
        this.$toast.showMessage('遥测计划id获取失败，新增值班日志失败', 'error')
        return
      }
      if (!caretakerUserId) {
        this.$toast.showMessage('未设置圈次值班人员，新增值班日志失败', 'error')
        return
      }

      this.manageDialog.duty.caretakerLogs.forEach(item => {
        item.telemetryPlanId = id
        item.caretakerUserId = caretakerUserId
      })

      let promise = await TelemetryPlanModel.saveOrUpdateCaretakerLogs(this.manageDialog.duty.caretakerLogs)
      let data = promise.data
      let promiseStatus = data.status
      this.$toast.showMessage(`圈次操作${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.manageDialog.visible = false
      }
    },
    async saveInstructionBatch () {
      let planId = this.manageDialog.plan.id
      let instructionList = this.manageDialog.instruction.instructions
      let promise = await PlanInstructionModel.saveInstructionBatch(planId, instructionList)
      let data = promise.data
      let promiseStatus = data.status
      this.$toast.showMessage(`指令创建${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.manageDialog.visible = false
      }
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
        this.$toast.showMessage('未选择卫星型号!', 'error')
        return
      }
      /* 校验是否填入了测控计划信息 */
      if (!batchPlan.plans) {
        this.$toast.showMessage('测控计划信息为空!', 'error')
        return
      }
      /* 校验是否所有的测控计划都设置了值班人 */
      let isCaretakerUnselected = batchPlan.plans.some(item => {
        return !item.caretakerUserId
      })
      if (isCaretakerUnselected) {
        this.$toast.showMessage('存在未选择值班人员的计划!', 'error')
        return
      }

      let promise = await TelemetryPlanModel.saveBatch(batchPlan.plans)
      let data = promise.data
      let promiseStatus = data.status
      this.$toast.showMessage(`批量新建圈次${promiseStatus ? '成功' : `失败,原因:${data.msg}`}`, promiseStatus ? 'success' : 'error')

      if (promiseStatus) {
        this.createDialog.visible = false
      }
    },
    onBatchContentInput () {
      if (!this.createDialog.batchPlan.satelliteId) {
        this.createDialog.batchPlan.content = ''
        this.$toast.showMessage('尚未选择卫星型号!', 'error')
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
          this.$toast.showMessage(`序号为${$1}的圈次结束时间早于开始时间!`, 'error')
          continue
        }
        plans.push(plan)
      }
      this.createDialog.batchPlan.plans = plans
    },
    /* ==============查看指令上注详情部分代码============== */
    async showInstructionDetailDialog (planId) {
      /* 赋值 */
      let promise = await PlanInstructionModel.getInstructionsByPlanId(planId)
      this.instructionDetailDialog.instructions = promise.data.info
      /* 显示dialog */
      this.instructionDetailDialog.visible = true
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
      }, 300)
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
      clearInterval(this.instructionDetailDialog.updateIntervalId)
    },
    /* ==============其他代码============== */
    async getTelemetryPlansByCondition (triggerByButton = false) {
      this.table.isLoading = true
      if (triggerByButton) { // 若是点击“条件查询”按钮触发的事件
        this.table.page.current = 1
        this.search = this.$fun.deepClone(this.tempSearch)
      }
      let promise = await TelemetryPlanModel.getTelemetryPlansPaging(this.search, this.table.page)
      this.table.data = promise.data.info.records
      this.table.page.total = promise.data.info.total
      this.table.isLoading = false
    },
    async removePlan (planId) {
      let promise = await TelemetryPlanModel.remove(planId)
      if (promise.data.status) {
        this.$toast.showMessage('删除圈次成功', 'success')
        /* 重复获取两次遥测计划 */
        // 第一次，若当前页数据已全部被删除，则会将currentPage置为上一页
        await this.getTelemetryPlansByCondition()
        // 第二次，根据新的currentPage获取当前页数据
        await this.getTelemetryPlansByCondition()
      }
    },
    checkTempPlan (plan) {
      let checkProps = ['code', 'station', 'scheduledStartTime', 'scheduledEndTime', 'scheduledDuration',
        'maxElevation', 'satelliteId', 'caretakerUserId']
      for (let i = 0, len = checkProps.length; i < len; i++) {
        let key = checkProps[i]
        if (!plan[key]) {
          this.$toast.showMessage(`${key}不能为空!`, 'error')
          return false
        }
      }
      let { scheduledStartTime, scheduledEndTime } = plan
      if (new Date(scheduledStartTime).getTime() - new Date(scheduledEndTime).getTime() > 0) {
        this.$toast.showMessage('结束时间不能早于开始时间!', 'error')
        return false
      }
      return true
    },
    emptyPlanDetail () {
      this.planDetail.dingTalkLogs = []
      this.planDetail.caretakerLogs = []
      if (this.planDetail.qualityChart.object) {
        this.planDetail.qualityChart.object.clear()
      }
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
        this.closeAllPlanDetailExpand()
      }, 500)
    },
    /**
     * table expand查看详情
     */
    togglePlanDetailExpand (rowData) {
      let $table = this.$refs.plTable
      this.table.data.forEach((item) => {
        if (rowData.id !== item.id) {
          $table.toggleRowExpansion(item, false)
          item.expansion = false
        } else {
          item.expansion = !item.expansion
        }
      })
      $table.toggleRowExpansion(rowData)

      /* 当圈次详情expand展开时候调用 */
      if (rowData.expansion) {
        this.$nextTick(() => {
          this.onPlanDetailExpand(rowData)
        })
      }
    },
    /**
     * 关闭所有查看详情Expand
     */
    closeAllPlanDetailExpand () {
      let $table = this.$refs.plTable
      this.table.data.forEach((item) => {
        $table.toggleRowExpansion(item, false)
        item.expansion = false
      })
      clearInterval(this.planDetail.updateQualityChartIntervalId)
    },
    /**
     * 当圈次详情expand展开时
     */
    onPlanDetailExpand (rowData) {
      /* 清除temp数据 */
      this.emptyPlanDetail()
      /* 获取测控质量信息 */
      this.initFrameQualityChart(rowData)
      /* 获取异常报警信息 */
      this.getParamErrorLogsByCondition(rowData)
      /* 获取值班日志信息 */
      this.getCaretakerLogsByPlanId(rowData.id)
    },
    async initFrameQualityChart (rowData) {
      let { actualStartTime, actualEndTime, scheduledEndTime, satelliteId } = rowData
      let condition = {
        satelliteId
      }

      /* 如果实际出境时间为空则用预计过境时间+5分钟做终止时间 */
      let endTime = null
      if (actualEndTime) {
        endTime = actualEndTime
      } else {
        let temp = new Date(scheduledEndTime)
        temp.setTime(temp.setMinutes(temp.getMinutes() + 5))
        endTime = this.$fun.formatTimeStamp(temp.getTime())
      }

      condition.timeRange = [
        actualStartTime,
        endTime
      ]
      let promise = await FrameModel.getFrameQualityData(condition)
      let data = promise.data.info
      if (this.planDetail.qualityChart.object) {
        this.planDetail.qualityChart.object.clear()
      }
      this.planDetail.qualityChart.option = {
        title: {
          text: '遥测帧质量图',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          data: data.time
        },
        yAxis: {
          splitLine: {
            show: false
          },
          max: 1,
          splitNumber: 1
        },
        toolbox: {
          left: 'right',
          feature: {
            dataZoom: {
              yAxisIndex: 'none'
            },
            restore: {},
            saveAsImage: {}
          }
        },
        dataZoom: [{
          // startValue: '2014-06-01'
        }, {
          type: 'inside'
        }],
        series: {
          name: '遥测帧数量',
          type: 'bar',
          data: data.value,
          // large: true,
          itemStyle: {
            normal: {
              // 这里是重点
              color: function (params) {
                let colorList = [
                  '#C23531',
                  '#749F83',
                  '#E6A23C',
                  '#2CABE2'
                ]
                if (params.value === 1.0001) {
                  return colorList[1]
                } else if (params.value === 1.0) {
                  return colorList[0]
                } else {
                  return colorList[2]
                }
              }
            }
          }
        }
      }
      /* 初始化echart obj */
      this.planDetail.qualityChart.object = this.$fun.initChart('frameQualityChart', this.planDetail.qualityChart.option, { renderer: 'svg' })
      this.planDetail.qualityChart.object.resize({
        height: '200px'
      })
      // /* 实时更新测控质量图 */
      clearInterval(this.planDetail.updateQualityChartIntervalId)
      if (rowData.actualStartTime && !rowData.actualEndTime) { // 只有卫星正在过境但又没有出境时候才实时更新
        this.planDetail.updateQualityChartIntervalId = setInterval(async () => {
          let promise = await FrameModel.getFrameQualityData(condition)
          let data = promise.data.info
          this.planDetail.qualityChart.object.setOption({
            xAxis: {
              data: data.time
            },
            series: {
              data: data.value
            }
          })
        }, 1000)
      }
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
        endTime = this.$fun.formatTimeStamp(temp.getTime())
      }

      condition.timeRange = [
        actualStartTime,
        endTime
      ]
      let promise = await DingTalkModel.getDingTalkLogsByCondition(condition)
      this.planDetail.dingTalkLogs = promise.data.info
    },
    async getCaretakerLogsByPlanId (planId) {
      let promise = await TelemetryPlanModel.getCaretakerLogsByPlanId(planId)
      this.planDetail.caretakerLogs = promise.data.info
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
    async getSystemTypeOptions () {
      this.option.systemType = []
      let promise = await EnumerateModel.getEnumeratesByLabel('SystemType')
      let SystemTypeOptions = promise.data.info
      SystemTypeOptions.forEach(item => {
        let option = {
          label: item.name,
          value: item.value
        }
        this.option.systemType.push(option)
      })
    },
    addSystemLog (index) {
      let duty = this.manageDialog.duty
      duty.caretakerLogs.splice(index + 1, 0, {
        key: this.$fun.generateUUID(),
        type: null,
        content: '',
        telemetryPlanId: null
      })
    },
    minusSystemLog (index) {
      let duty = this.manageDialog.duty
      duty.caretakerLogs.splice(index, 1)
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
        let instruction = {
          description: $1.trim(),
          rawContent: $2.replace(/\s*/g, '')
        }
        instructions.push(instruction)
      }
      this.manageDialog.instruction.instructions = instructions
    }
  },
  computed: {
    /**
     * 计算遥测帧质量分数
     */
    getFrameQualityScore () {
      return function (rowData) {
        if (!rowData.actualEndTime) {
          return 0
        }
        let total = Math.floor((new Date(rowData.actualEndTime) - new Date(rowData.actualStartTime)) / 1e3)
        return Math.floor(rowData.rightFrameDataListCount * 100 / total)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss">
$iconContainerSize: 6px;
$iconSize: 26px;

.telemetry-plan {
  /* 右下角操作按钮区 */
  &__operation-container {
    display: flex;
    flex-direction: column;
    position: absolute;
    right: 15px;
    bottom: 10px;
    align-items: flex-end;

    &:hover {
      animation: heartBeat;
      animation-duration: 2s;
    }

    button {
      margin-bottom: 8px;
      padding: $iconContainerSize !important;

      /* 添加按钮 */
      .el-icon-save {
        background: url("../../../icons/png/save.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }

      /* 批量添加按钮 */
      .el-icon-save-batch {
        background: url("../../../icons/png/saveBatch.png") center no-repeat;
        background-size: cover;

        &:before {
          content: "替";
          font-size: $iconSize;
          visibility: hidden;
        }
      }
    }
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
        vertical-align: middle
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
    .el-table__expand-column {
      .cell {
        display: none;
      }
    }
  }

  /* 圈次详情 */
  &__detail {
    display: inline;
    white-space: nowrap;
    color: forestgreen;

    .el-badge__content {
      //background-color: #F56C6C;
      border-radius: 50%;
      color: #FFF;
      display: inline-block;
      font-size: 3px;
      height: 14px;
      line-height: 14px;
      padding: 0 0.4px;
      white-space: nowrap;
      border: 1px solid #FFF;
      min-width: 16.36px;
    }
  }

  /* 查看详情expand */
  &__table-expand {
    font-size: 0;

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
