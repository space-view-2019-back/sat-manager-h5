<template>
  <div class="transit-information-detail">
    <TitleBox
      iconUrl="transit3"
      titleCn="过境圈次信息"
      titleEn="Satellite list of Constellation"
    />
    <div class="providerAndDutystaff">
      <!-- 状态表格 -->
      <vxe-grid ref="vxeGridRef" v-bind="gridOptions">
        <!-- 使用类型 -->
        <template #type="{ row }">
          {{ (typeOptions.find((e) => e.id === row.type) || {}).name }}
        </template>
        <template #isReceive="{ row }">
          <div class="active-status" :class="{ close: !row.isReceive }"></div>
        </template>
        <template #isConnect="{ row }">
          <div class="active-status" :class="{ close: !row.isConnect }"></div>
        </template>
        <template #isDisable="{ row }">
          <div class="active-status" :class="{ close: row.isDisable }"></div>
        </template>
      </vxe-grid>
      <!-- 值班人员 -->
      <DutyStaffInTransit :caretakerUser="currentPlan?.caretakerUser" />
    </div>
    <!-- 当前圈次过境进度 -->
    <transit-information :transitDetails="currentPlan" v-if="currentPlan" showTime />
    <RealTimeFrame
      :currentPlan="currentPlan"
      identify="transit"
      class="real-time-frame"
      v-if="currentPlan"
    />
    <div class="alarm-instruction_queue">
      <div id="alarm-instruction_queue-alarm">
        <div class="alarm-instruction_queue-title">报警</div>
        <div class="scroll-container">
          <div
            id="alarm-scroll-content"
            @mouseover="isAutoFocus = false"
            @mouseout="isAutoFocus = true"
          >
            <message-box
              v-for="(item, index) in alarmList"
              :key="index"
              :keyInformation="item"
              :class="{
                'last-one': index === alarmList.length - 1,
              }"
            />
          </div>
        </div>
      </div>
      <div class="scroll-queue-container">
        <InstructionQueue :currentPlan="currentPlan" identify="transit" />
      </div>
    </div>
  </div>
</template>

<script>
import TitleBox from '../TitleBox.vue'
import DutyStaffInTransit from './DutyStaffInTransit.vue'
import TransitInformation from 'components/TransitInformation.vue'
import RealTimeFrame from '../RealTimeFrame.vue'
import MessageBox from '../MessageBox.vue'
import InstructionQueue from '../InstructionQueue.vue'
import TcpServerModel from 'api/sat-information/TcpServerModel'
import UserModel from 'api/sat-basic/UserModel'

export default {
  components: {
    TitleBox,
    DutyStaffInTransit,
    TransitInformation,
    RealTimeFrame,
    MessageBox,
    InstructionQueue,
  },
  data() {
    return {
      isExit: false,
      isAutoFocus: true,
      timer: null,
      currentPlan: null,
      gridOptions: {
        class: 'table-provider',
        showOverflow: true,
        border: 'none',
        align: 'center',
        height: '100%',
        rowConfig: { height: 32 },
        data: [],
        loading: false,
        columns: [
          { field: 'provider.name', title: '供应商', className: 'white-front' },
          {
            field: 'type',
            title: '使用类型',
            slots: { default: 'type' },
            className: 'white-front',
          },
          {
            field: 'isReceive',
            title: '传输状态',
            width: 78,
            slots: { default: 'isReceive' },
          },
          {
            field: 'isConnect',
            title: '连接状态',
            width: 78,
            slots: { default: 'isConnect' },
          },
          {
            field: 'isDisable',
            title: '屏蔽状态',
            width: 78,
            slots: { default: 'isDisable' },
          },
        ],
      },
      /* 使用类型枚举 */
      typeOptions: [
        {
          id: 1,
          name: '遥测帧接收',
        },
        {
          id: 2,
          name: '指令发送',
        },
        {
          id: 3,
          name: '实时数传接收',
        },
      ],
      alarmList: [],
      messageId: '',
    }
  },
  computed: {
    getAlarmList() {
      const satelliteName = this.currentPlan?.satellite?.cnName
      if (satelliteName) {
        return this.insQueueList.filter((e) => e.label.includes(satelliteName))
      } else {
        return this.insQueueList
      }
    },
  },
  methods: {
    /**
     * 获取授权卫星列表
     */
    async getListTcpServer() {
      while (!this.isExit) {
        const satelliteId = this.currentPlan?.satelliteId || undefined
        const promise = await TcpServerModel.listTcpServer(satelliteId, false)
        if (promise?.data?.status) {
          this.gridOptions.data = promise.data.info
        }
        this.gridOptions.loading = false
        await this.$threadUtil.sleep(1000 * 1)
      }
    },
    async startAutoFocusOnBottom() {
      while (true) {
        if (this.isExit) {
          break
        }
        if (this.isAutoFocus) {
          const target = document.querySelector('#alarm-scroll-content .last-one')
          target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        await this.$threadUtil.sleep(1000 * 5)
      }
    },
    /**
     * 获取卫星汇总信息
     */
    async startAutoGetUserMessage() {
      const messageId = this.$fun.getSnowFlakeId()
      this.messageId = messageId
      while (!this.isExit && this.messageId === messageId) {
        if (!this.currentPlan) {
          await this.$threadUtil.sleep(1000 * 3)
          continue
        }
        const satelliteName = this.currentPlan.satellite?.cnName
        const scheduledStartTime = this.currentPlan.scheduledStartTime
        const scheduledEndTime = this.currentPlan.scheduledEndTime
        const startTime = this.$dateUtil.plusSecond(scheduledStartTime, -5 * 60, 'string')
        const endTime = this.$dateUtil.plusSecond(scheduledEndTime, 5 * 60, 'string')
        const promise = await UserModel.getUserScreenMessage(
          satelliteName,
          startTime,
          endTime
        )
        if (promise?.data?.status) {
          this.alarmList = promise.data.info
        }
        await this.$threadUtil.sleep(1000 * 3)
      }
    },
    /**
     * 根据当前时间获取前后5分钟的时间，
     */
    getTimeRange(insertTime) {
      const startDateFormat = this.$dateUtil.plusSecond(insertTime, -5 * 60, 'string')
      const endDateFormat = this.$dateUtil.plusSecond(insertTime, 5 * 60, 'string')
      return [startDateFormat, endDateFormat]
    },
  },
  mounted() {
    this.$EventBus.$on('setSelectedSatellite', (currentPlan) => {
      if (currentPlan && currentPlan.satelliteId !== this.currentPlan?.satelliteId) {
        this.gridOptions.loading = true
      }
      this.currentPlan = currentPlan // 注意可能为null
      this.startAutoGetUserMessage()
    })
    this.startAutoFocusOnBottom()
    /* 获取报警信息 */
    // this.startAutoGetUserMessage()
  },
  created() {
    this.getListTcpServer()
  },
  beforeDestroy() {
    this.isExit = true
    this.$EventBus.$off('setSelectedSatellite')
  },
}
</script>

<style lang="scss" scoped>
.transit-information-detail {
  width: 666px;
  :deep(.title-box) {
    height: 37px;
    padding-top: 0;
    .title-box-content {
      margin-left: 0;
      .svg-icon {
        width: 24px !important;
        height: 24px !important;
        padding: 0px;
        border-radius: 0;
        background: none;
      }
      .title-cn {
        left: 24px;
        top: -7px;
      }
      .title-en {
        left: 24px;
        top: 14px;
      }
    }
  }

  // 值班人
  .providerAndDutystaff {
    display: flex;
    justify-content: space-between;
    height: 142px;
    // table
    .vxe-grid {
      width: 400px;
      :deep(.vxe-table--header-wrapper) {
        background-color: transparent !important;
        .vxe-header--row {
          color: #fff;
          font-size: 14px;
          font-weight: 400 !important;
          font-family: 'Microsoft YaHei';
        }
        .vxe-table--header-border-line {
          display: block;
          border-color: #5d5d5d;
        }
      }
      :deep(.vxe-table--render-wrapper) {
        background-color: transparent !important;
        .vxe-table--layout-wrapper {
          background-color: transparent !important;
        }
        .vxe-table--main-wrapper {
          background-color: transparent !important;
        }
      }
      :deep(.vxe-table--body-wrapper) {
        background-color: transparent !important;
        .vxe-table--body {
          background-color: transparent !important;
          .vxe-body--row {
            font-size: 12px;
            color: #fff;
            background-color: transparent !important;
          }
        }
      }
      :deep(.vxe-table--border-line) {
        border-color: #5d5d5d;
      }
      :deep(.vxe-table--render-default) {
        color: #a1a1a1;
      }
      .active-status {
        margin: 0 auto;
        width: 8px;
        height: 8px;
        background: radial-gradient(
          88.89% 88.89% at 50% 50%,
          #00c2c2 0%,
          #78dfdf 55%,
          #ffffff 100%
        );
      }
      .close {
        background: radial-gradient(
          88.89% 88.89% at 50% 50%,
          #f53636 0%,
          #df7878 55%,
          #ffffff 100%
        );
      }
    }
  }
  .real-time-frame {
    width: 100%;
    height: 150px;
    margin-top: 16px;
  }
  .alarm-instruction_queue {
    display: flex;
    justify-content: space-between;
    align-items: stretch;
    height: calc(100% - 37px - 142px - 70px - 150px - 16px);
    margin-top: 16px;
    &-title {
      font-size: 12px;
      height: 16px;
      line-height: 16px;
      color: #fff;
    }
    .scroll-queue-container {
      width: 358px;
    }
    #alarm-instruction_queue-alarm {
      width: 284px;
      padding: 8px 8px 0;
      .scroll-container {
        height: calc(100% - 16px - 8px);
        margin: 8px 4px 0;
        overflow: auto;
      }
      :deep(.message-box) {
        margin: 0 0 12px !important;
        .time {
          margin-top: 6px;
        }
        &.last-one {
          margin-bottom: 48px !important;
          &::before {
            display: none !important;
          }
        }
      }
    }
  }
}
</style>

<style lang="scss">
.table-provider {
  .vxe-table--body-wrapper {
    scrollbar-width: 0 !important;
    &::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  }
}
</style>
