<template>
  <div class="ins-detail-container">
    <el-dialog title="详情" :visible.sync="visible">
      <div class="top-line"></div>
      <el-descriptions title="指令详情">
        <el-descriptions-item label="指令分组">
          {{ idGroupMaps && idGroupMaps[insDetails.groupId]?.groupInfo }}
        </el-descriptions-item>
        <el-descriptions-item label="指令类型">
          {{ getInsType(insDetails.type) }}
        </el-descriptions-item>
        <el-descriptions-item label="指令代号">
          {{ insDetails.code }}
        </el-descriptions-item>
        <el-descriptions-item label="星上代号">
          {{ insDetails.fileCode }}
        </el-descriptions-item>
        <el-descriptions-item label="指令名称">
          {{ insDetails.name }}
        </el-descriptions-item>
        <el-descriptions-item label="指令状态">
          <el-tag :type="getTagType(insDetails.status)" size="mini">
            {{ getInsStatus(insDetails.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="指令数据">
          {{ insDetails.content }}
        </el-descriptions-item>
      </el-descriptions>
      <div class="log-container">
        <div class="log-title">操作日志</div>
        <div v-if="logList.length === 0">无</div>
        <div class="log-item" v-for="item in logList" :key="item.id">
          <div class="operate-type">
            <span>{{ getOperateType(item) }}</span>
          </div>
          <div style="margin: 8px 0">{{ item.userInfo?.nickname }}</div>
          <div class="date">
            <div class="date-left">
              <svg class="icon" aria-hidden="true" slot="reference">
                <use xlink:href="#iconicon-calendar" />
              </svg>
              <span>{{ getDayOfWeek(item.createTime) }}，</span>
              <span>{{ item.createTime.split(' ')[0] }}</span>
            </div>
            <div class="date-rigth">{{ item.createTime.split(' ')[1] }}</div>
          </div>
          <div class="table-and-image">
            <vxe-table
              align="center"
              v-if="item.operateType !== 3 && item.afterInsInfo && item.insStatus === 1"
              :data="getTableList(item)"
              border="none"
            >
              <vxe-column
                field="insAttrName"
                title="指令属性"
                width="80"
                class-name="attr-column"
                header-class-name="header-attr-column"
              ></vxe-column>
              <vxe-column
                field="insContent"
                title="属性内容"
                v-if="item.operateType === 1"
              >
                <template #default="{ row }">{{ getValue(row, 'insContent') }}</template>
              </vxe-column>
              <vxe-column
                field="insModifyOrKeep"
                title="修改类型"
                v-if="item.operateType === 2"
              >
                <template #default="{ row }">
                  <el-tag
                    :type="row.insModifyOrKeep === '保持' ? '' : 'warning'"
                    size="mini"
                  >
                    {{ row.insModifyOrKeep }}
                  </el-tag>
                </template>
              </vxe-column>
              <vxe-column field="insBefore" title="修改前" v-if="item.operateType === 2">
                <template #default="{ row }">
                  {{ getValue(row, 'insBefore') || '-' }}
                </template>
              </vxe-column>
              <vxe-column field="insAfter" title="修改后" v-if="item.operateType === 2">
                <template #default="{ row }">
                  {{ getValue(row, 'insAfter') || '-' }}
                </template>
              </vxe-column>
            </vxe-table>
            <!-- 校对和审批过程 -->
            <div v-else class="check-approve">
              <div class="row-header">
                <span>属性</span>
                <span>描述</span>
              </div>
              <div class="row-user" v-if="item.applyInfo">
                <span class="row-result-title">会签人</span>
                <div class="row-user-container">
                  <el-tag
                    size="mini"
                    v-for="(e, index) in getApplyInfo(item.applyInfo)"
                    :type="getApplyTagType(item.insStatus, e)"
                    :key="index"
                  >
                    {{ e.user }}
                  </el-tag>
                </div>
              </div>
              <div class="row-result">
                <span>结果</span>
                <el-tag size="mini" :type="getApplyStatusTag(item.insStatus)">
                  {{ getApplyStatus(item.insStatus) }}
                </el-tag>
              </div>
              <div class="row-description">
                <span>评论</span>
                <span>{{ item.description }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import insMixins from '../mixins'

export default {
  mixins: [insMixins],
  data() {
    return {
      visible: false,
      insDetails: {},
      logList: [],
      keyLabelMaps: {
        groupId: '指令分组',
        type: '指令类型',
        fileCode: '星上代号',
        code: '指令代号',
        name: '指令名称',
        content: '指令内容',
      },
    }
  },
  methods: {
    getTableList(item) {
      if (item.insStatus !== 1) {
        return []
      }
      let tableList = []
      let beforeInsInfo = null
      let afterInsInfo = null
      if (item.beforeInsInfo) {
        beforeInsInfo = JSON.parse(item.beforeInsInfo)
        delete beforeInsInfo['id']
      }
      if (item.afterInsInfo) {
        afterInsInfo = JSON.parse(item.afterInsInfo)
        delete afterInsInfo['id']
      }
      if (item.operateType === 1 && afterInsInfo) {
        // 添加
        Object.keys(afterInsInfo).forEach((key) => {
          if (this.keyLabelMaps[key]) {
            tableList.push({
              id: this.$fun.getSnowFlakeId(),
              insAttrName: this.keyLabelMaps[key],
              insContent: afterInsInfo[key],
            })
          }
        })
      }
      if (item.operateType === 2) {
        // 编辑
        Object.keys(this.keyLabelMaps).forEach((key) => {
          if (afterInsInfo && afterInsInfo[key]) {
            // 变更
            tableList.push({
              id: this.$fun.getSnowFlakeId(),
              insAttrName: this.keyLabelMaps[key],
              insModifyOrKeep: '变更',
              insBefore: beforeInsInfo ? beforeInsInfo[key] || '-' : '-',
              insAfter: afterInsInfo[key] || '-',
            })
          } else {
            // 保持
            const beforeValue = beforeInsInfo ? beforeInsInfo[key] || '-' : '-'
            tableList.push({
              id: this.$fun.getSnowFlakeId(),
              insAttrName: this.keyLabelMaps[key],
              insModifyOrKeep: '保持',
              insBefore: beforeValue,
              insAfter: beforeValue,
            })
          }
        })
      }
      return tableList
    },
    /**
     * 获取会签人
     */
    getApplyInfo(applyInfo) {
      if (!applyInfo) return []
      const applyInfoList = applyInfo
      const userList = []
      applyInfoList.forEach((e) => {
        if (e.userId && this.idUserMaps[e.userId]) {
          e.user = this.idUserMaps[e.userId]
          userList.push(e)
        }
      })
      return userList
    },
    getApplyStatusTag(key) {
      if (key === 5) {
        return 'success'
      } else if ([2, 4].includes(key)) {
        return 'danger'
      } else if ([1, 3].includes(key)) {
        return ''
      } else {
        return 'info'
      }
    },
    getApplyStatus(key) {
      switch (key) {
        case -1:
          return '待提交'
        case 1:
          return '校验中'
        case 2:
          return '校验失败'
        case 3:
          return '审核中'
        case 4:
          return '审核失败'
        case 5:
          return '审核通过'
        case 6:
          return '取消'
        default:
          return '未知状态'
      }
    },
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      idGroupMaps: (state) => state.instructionManagement.idGroupMaps,
      idUserMaps: (state) => state.instructionManagement.idUserMaps,
      nickname: (state) => state.user.nickname,
    }),
    getOperateType() {
      return (item) => {
        if (item.insStatus === 1) {
          switch (item.operateType) {
            case 1:
              return '创建'
            case 2:
              return '编辑'
            case 3:
              return '删除'
            case 4:
              return '禁用'
          }
        } else {
          if ([1, 2].includes(item.insStatus)) {
            return '校对'
          } else if ([3, 4, 5].includes(item.insStatus)) {
            return '审批'
          }
        }
      }
    },
    getApplyTagType() {
      return (insStatus, item) => {
        if (insStatus > 3) {
          switch (item.status) {
            case 4:
              return 'danger'
            case 5:
              return 'success'
          }
        } else {
          switch (item.status) {
            case 1:
              return 'info'
            case 2:
              return 'danger'
            case 3:
              return 'success'
          }
        }
      }
    },
    getDayOfWeek() {
      return (date) => {
        return this.$dateUtil.getDayOfWeek(date)
      }
    },
    getValue() {
      return (row, key) => {
        if (key === 'modifyOrKeep') {
          return row.insModifyOrKeep
        }
        if (row.insAttrName === '指令类型') {
          return this.getInsType(row[key])
        } else if (row.insAttrName === '指令分组') {
          let findGroup = this.idGroupMaps[row[key]]
          return findGroup?.groupInfo
        } else {
          return row[key]
        }
      }
    },
  },
  mounted() {
    this.$EventBus.$on('showInstructionDetails', (row, logList) => {
      this.insDetails = cloneDeep(row)
      this.logList = logList
      this.visible = true
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('showInstructionDetails')
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog {
  width: 70%;
  margin-top: 10vh !important;
  .el-dialog__header {
    height: 38px;
  }
  .el-dialog__body {
    padding: 10px 20px;
    height: calc(80vh - 20px - 70px);
    overflow-y: auto;
    .top-line {
      position: absolute;
      top: 60px;
      left: 50px;
      width: calc(100% - 100px);
      border-bottom: 1px solid #94a3b8;
    }
    .el-descriptions {
      margin: 0 20px;
      padding: 0 10px;
    }
    .log-container {
      margin: 10px 20px;
      padding: 0 10px;
      .log-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 10px;
      }
      .log-item {
        border-bottom: 1px solid #94a3b8;
        padding-bottom: 8px;
        margin-bottom: 15px;
        &:last-child {
          border-bottom: none;
        }
        .operate-type {
          span {
            color: #475569;
            font-weight: 600;
          }
        }
        .date {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
          .date-left {
            .icon {
              color: #0052d9;
              font-size: 12px;
            }
          }
          .date-rigth {
            color: #2563eb;
            background-color: #dbeafe;
            padding: 0 9px;
            border-radius: 2px;
          }
        }
        .table-and-image {
          position: relative;
          min-height: 60px;
          .vxe-table {
            min-width: 380px;
            max-width: 580px;
            .vxe-table--header-wrapper {
              background-color: #fff;
            }
            .vxe-header--row {
              background-color: #fff;
              .vxe-cell--title {
                color: #0064c8;
                font-weight: 400;
                font-size: 12px;
              }
              .header-attr-column {
                .vxe-cell {
                  padding: 0;
                  text-align: left;
                }
              }
            }
            .vxe-header--column,
            .vxe-body--column {
              padding: 2px !important;
              .vxe-cell {
                font-size: 12px;
              }
            }
            .attr-column {
              .vxe-cell {
                padding: 0;
                text-align: left;
              }
            }
          }
          .check-approve {
            .row-header {
              display: flex;
              margin-bottom: 6px;
              color: #0064c8;
              span:nth-child(1) {
                display: block;
                width: 80px;
                margin-right: 48px;
              }
            }
            .row-user {
              display: flex;
              margin-bottom: 6px;
              .row-result-title {
                display: block;
                width: 80px;
                margin-right: 36px;
              }
              .row-user-container {
                .el-tag {
                  margin-right: 8px;
                }
              }
            }
            .row-result,
            .row-description {
              margin-bottom: 6px;
              display: flex;
              span:nth-child(1) {
                display: block;
                width: 80px;
                margin-right: 36px;
              }
            }
          }
        }
      }
    }
    .el-tag {
      padding: 0 12px;
      color: #2a67eb;
      background-color: #dbeafe;
    }
    .el-tag--info {
      color: #979797;
      background-color: #d8d8d8;
    }
    .el-tag--success {
      color: #16a34a;
      background-color: #dcfce7;
    }
    .el-tag--danger {
      color: #dc2626;
      background-color: #fee2e2;
    }
    .el-tag--warning {
      color: #e37318;
      background-color: #fff1e9;
    }
  }
}
</style>
