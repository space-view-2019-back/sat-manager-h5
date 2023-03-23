<template>
  <div class="ins-detail-container">
    <el-dialog title="详情" :visible.sync="visible">
      <div class="top-line"></div>
      <el-descriptions title="指令详情">
        <el-descriptions-item label="创建人">
          {{ insDetails.updateInfoDTO?.addUser }}
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ insDetails.updateInfoDTO?.addTime }}
        </el-descriptions-item>
        <el-descriptions-item label="审核人">
          {{ insDetails.updateInfoDTO?.applyUser }}
        </el-descriptions-item>
        <el-descriptions-item label="审核时间">
          {{ insDetails.updateInfoDTO?.applyTime }}
        </el-descriptions-item>
        <el-descriptions-item label="校对人">
          {{ insDetails.updateInfoDTO?.verifyUser }}
        </el-descriptions-item>
        <el-descriptions-item label="校对时间">
          {{ insDetails.updateInfoDTO?.verifyTime }}
        </el-descriptions-item>
        <el-descriptions-item label="编辑人">
          {{ insDetails.updateInfoDTO?.updateUser }}
        </el-descriptions-item>
        <el-descriptions-item label="编辑时间">
          {{ insDetails.updateInfoDTO?.updateTime }}
        </el-descriptions-item>
      </el-descriptions>
      <el-descriptions>
        <el-descriptions-item label="指令分组">
          {{ insDetails.groupInfo }}
        </el-descriptions-item>
        <el-descriptions-item label="指令类型">
          {{ insDetails.typeDesc }}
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
          <el-tag :type="getTagType(insDetails.status)" size="small">
            {{ getInsStatus(insDetails.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="指令数据">
          {{ insDetails.content }}
        </el-descriptions-item>
      </el-descriptions>
      <div class="log-container">
        <div class="log-title">操作日志</div>
        <div class="log-item" v-for="item in logList" :key="item.id">
          <div class="operate-type">
            <span>{{ getOperateType(item) }}</span>
            <i class="el-icon-more"></i>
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
                    size="small"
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
            <el-avatar class="avatar" shape="circle" size="medium">
              {{ nickname.substr(0, 1) }}
            </el-avatar>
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
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      idGroupMaps: (state) => state.instructionManagement.idGroupMaps,
      nickname: (state) => state.user.nickname,
    }),
    getOperateType() {
      return (item) => {
        if (item.insStatus === 1) {
          switch (item.operateType) {
            case 1:
              return '添加'
            case 2:
              return '编辑'
            case 3:
              return '删除'
            case 4:
              return '禁用'
          }
        } else {
          switch (item.insStatus) {
            case 1:
              return '校检中'
            case 2:
              return '校检失败'
            case 3:
              return '审核中'
            case 4:
              return '审核失败'
            case 5:
              return '审核通过'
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
      width: calc(100% - 50px);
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
          display: flex;
          justify-content: space-between;
          span {
            color: #475569;
            font-weight: 600;
          }
          .el-icon-more {
            transform: rotateZ(90deg);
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
          .el-avatar {
            position: absolute;
            width: 40px;
            height: 40px;
            right: 0;
            bottom: 0;
            font-size: 16px;
            line-height: 40px;
            background-color: #6495ed;
            transform: rotate(0deg);
            transition: transform ease 1s;
            &:hover {
              transform: rotate(720deg);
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
