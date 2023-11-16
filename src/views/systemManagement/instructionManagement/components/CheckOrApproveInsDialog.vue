<template>
  <div class="check-instruction-container">
    <el-dialog
      custom-class="check-instruction-outer"
      title="校对审批"
      :visible.sync="outerVisible"
    >
      <el-button-group>
        <el-button
          :class="{ '--active-btn': isReceived }"
          :loading="receiveLoading"
          @click="listFrom(true)"
        >
          我收到的
        </el-button>
        <el-button
          :class="{ '--active-btn': !isReceived }"
          :loading="launchLoading"
          @click="listFrom(false)"
        >
          我发起的
        </el-button>
      </el-button-group>
      <div class="vxe-grid-container">
        <vxe-grid ref="outerTable" v-bind="gridOptions" height="96%">
          <!-- 卫星名 -->
          <template #satelliteName="{ row }">
            <span class="font-color-green">
              {{ satelliteMapping && satelliteMapping[row.satelliteId] }}
            </span>
          </template>
          <!-- 校对审批 -->
          <template #status="{ row }">
            <el-tag
              v-if="getChecKOrApproveDesc(row.status)"
              :type="row.status === 1 ? 'success' : ''"
              size="small"
            >
              {{ getChecKOrApproveDesc(row.status) }}
            </el-tag>
          </template>
          <!-- 操作类型 -->
          <template #operateType="{ row }">
            <el-tag
              v-if="getOperateType(row.operateType)"
              :type="getType(row.operateType)"
              size="small"
            >
              {{ getOperateType(row.operateType) }}
            </el-tag>
          </template>
          <!-- 发起人 -->
          <template #commitUser="{ row }">
            <span class="font-color-green">
              {{ idUserMaps && idUserMaps[row.commitUserId]?.nickname }}
            </span>
          </template>
          <!-- 指令分组 -->
          <template #groupInfo="{ row }">
            <span class="font-color-green">
              {{ idGroupMaps && idGroupMaps[row.groupId] }}
            </span>
          </template>
          <!-- 指令代号 -->
          <template #code="{ row }">
            <span class="font-color-green">
              {{ row.code }}
            </span>
          </template>
          <!-- 星上代号 -->
          <template #fileCode="{ row }">
            <span class="font-color-green">
              {{ row.fileCode }}
            </span>
          </template>
          <!-- 校审状态 -->
          <template #insStatus="{ row }">
            <el-tag
              v-if="getInsStatusDesc(row.insStatus)"
              :type="getInsStatusTagType(row.insStatus)"
              size="small"
            >
              {{ getInsStatusDesc(row.insStatus) }}
            </el-tag>
          </template>
          <!-- 校对人-我收到的 -->
          <template #verifyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                placement="top-start"
                v-for="item in getUser(row.verifyInfoList)"
                :key="item.id"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getVerifyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">校对时间：{{ item?.applyTime }}</div>
                  <div>校对描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
          <!-- 校对人-我发起的 -->
          <template #verifyList="{ row }">
            <div class="duty-user">
              <el-popover
                placement="top-start"
                v-for="item in getUser(row.verifyList)"
                :key="item.id"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getVerifyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">校对时间：{{ item?.applyTime }}</div>
                  <div>校对描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
          <!-- 审批人-我收到的 -->
          <template #applyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                v-for="item in getUser(row.applyInfoList)"
                :key="item.id"
                placement="top-start"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getApplyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">审批时间：{{ item?.applyTime }}</div>
                  <div>审批描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
          <!-- 审批人-我发起的 -->
          <template #applyList="{ row }">
            <div class="duty-user">
              <el-popover
                v-for="item in getUser(row.applyList)"
                :key="item.id"
                placement="top-start"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getApplyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">审批时间：{{ item?.applyTime }}</div>
                  <div>审批描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
          <!-- 指令类型 -->
          <template #insType="{ row }">
            <span class="font-color-green">{{ getInsType(row.type) }}</span>
          </template>
          <!-- 过滤 -->
          <template #filter="{ $panel, column }">
            <input
              class="my-input"
              type="type"
              v-for="(option, index) in column.filters"
              :key="index"
              v-model="option.data"
              @input="$panel.changeOption($event, !!option.data, option)"
              @keyup.enter="$panel.confirmFilter()"
              placeholder="按回车确认筛选"
            />
          </template>
        </vxe-grid>
      </div>
      <vxe-pager
        :loading="loadingPager"
        :current-page="tablePage.current"
        :page-size="tablePage.size"
        :total="tablePage.total"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
        @page-change="handlePageChange"
        align="center"
        :page-sizes="[10, 15, 20, 50]"
      ></vxe-pager>
      <el-popover
        v-if="isReceived"
        placement="top"
        title="说明"
        width="150"
        trigger="hover"
        content="点击进行批量校对审批指令"
      >
        <el-button
          slot="reference"
          type="primary"
          class="check-approve-btn"
          circle
          size="small"
          @click="openInnerDialog"
        >
          <svg class="icon" aria-hidden="true">
            <use xlink:href="#iconusercheck" />
          </svg>
        </el-button>
      </el-popover>

      <!-- 内层dialog -->
      <el-dialog
        custom-class="check-instruction-inner"
        :visible.sync="innerVisible"
        append-to-body
      >
        <template #title>
          <i class="el-icon-info"></i>
          校对审批单
        </template>
        <vxe-grid ref="innerTable" v-bind="gridOptionsInner" height="96%">
          <!-- 卫星名 -->
          <template #satelliteName="{ row }">
            {{ satelliteMapping && satelliteMapping[row.satelliteId] }}
          </template>
          <!-- 校对审批 -->
          <template #status="{ row }">
            <el-tag
              v-if="getChecKOrApproveDesc(row.status)"
              :type="row.status === 1 ? 'success' : ''"
              size="small"
            >
              {{ getChecKOrApproveDesc(row.status) }}
            </el-tag>
          </template>
          <!-- 操作类型 -->
          <template #operateType="{ row }">
            <el-tag
              v-if="getOperateType(row.operateType)"
              :type="getType(row.operateType)"
              size="small"
            >
              {{ getOperateType(row.operateType) }}
            </el-tag>
          </template>
          <!-- 发起人 -->
          <template #commitUser="{ row }">
            <span>{{ idUserMaps && idUserMaps[row.commitUserId]?.nickname }}</span>
          </template>
          <!-- 指令分组 -->
          <template #groupInfo="{ row }">
            <span class="font-color-green">
              {{ idGroupMaps && idGroupMaps[row.groupId] }}
            </span>
          </template>
          <!-- 校对人 -->
          <template #verifyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                placement="top-start"
                v-for="item in getUser(row.verifyInfoList)"
                :key="item.id"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getVerifyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">校对时间：{{ item?.applyTime }}</div>
                  <div>校对描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
          <!-- 审批人 -->
          <template #applyInfo="{ row }">
            <div class="duty-user">
              <el-popover
                v-for="item in getUser(row.applyInfoList)"
                :key="item.id"
                placement="top-start"
                :width="200"
                trigger="hover"
              >
                <template #reference>
                  <el-tag
                    :type="getApplyTagType(item.status)"
                    size="small"
                    style="margin: 0 3px 3px 0px"
                  >
                    <span>{{ item.nickname }}</span>
                  </el-tag>
                </template>
                <div>
                  <div style="margin-bottom: 4px">审批时间：{{ item?.applyTime }}</div>
                  <div>审批描述：{{ item?.desc }}</div>
                </div>
              </el-popover>
            </div>
          </template>
          <!-- 指令类型 -->
          <template #insType="{ row }">
            <span class="font-color-green">{{ getInsType(row.type) }}</span>
          </template>
          <!-- 过滤 -->
          <template #filter="{ $panel, column }">
            <input
              class="my-input"
              type="type"
              v-for="(option, index) in column.filters"
              :key="index"
              v-model="option.data"
              @input="$panel.changeOption($event, !!option.data, option)"
              @keyup.enter="$panel.confirmFilter()"
              placeholder="按回车确认筛选"
            />
          </template>
        </vxe-grid>
        <template #footer>
          <div class="footer-idea">
            <span>意见：</span>
            <el-radio-group v-model="form.success">
              <el-radio :label="true">同意</el-radio>
              <el-radio :label="false">不同意</el-radio>
            </el-radio-group>
          </div>
          <div class="footer-comment">
            <span>评论：</span>
            <el-input
              type="textarea"
              resize="none"
              :autosize="{ minRows: 3, maxRows: 3 }"
              placeholder="请输入内容"
              v-model="form.description"
            ></el-input>
          </div>
          <div class="footer-btns">
            <el-button @click="innerVisible = false" size="small">取 消</el-button>
            <el-button
              type="primary"
              @click="handleCheck"
              size="small"
              :loading="loading"
            >
              确 定
            </el-button>
          </div>
        </template>
      </el-dialog>
    </el-dialog>
  </div>
</template>

<script>
import mixins from '../mixins'
import { mapState } from 'vuex'
import InstructionGroupModel from 'api/sat-basic/InstructionGroupModel'
import SatelliteModel from 'api/sat-basic/SatelliteModel'

export default {
  mixins: [mixins],
  data() {
    return {
      outerVisible: false,
      innerVisible: false,
      gridOptions: {
        border: 'none',
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true, useKey: true },
        columns: [],
        data: [],
        rowClassName: ({ row }) => {
          if (row.stripe && row.parentId) {
            return 'row--stripe has--before'
          } else if (row.stripe) {
            return 'row--stripe'
          } else if (row.parentId) {
            return 'has--parent'
          } else if (row.stripe) {
            return ''
          }
        },
        checkboxConfig: {
          checkMethod: ({ row }) => {
            return !row.parentId
          },
          visibleMethod({ row }) {
            return !row.parentId
          },
        },
      },
      gridOptionsInner: {
        border: 'none',
        showOverflow: true,
        align: 'center',
        rowConfig: { isHover: true, useKey: true },
        columns: [],
        data: [],
        rowClassName: ({ row }) => {
          if (row.stripe && row.parentId) {
            return 'row--stripe has--before'
          } else if (row.stripe) {
            return 'row--stripe'
          } else if (row.parentId) {
            return 'has--parent'
          } else if (row.stripe) {
            return ''
          }
        },
      },
      form: {
        success: true,
        description: '',
      },
      loading: false,
      isReceived: true,
      loadingPager: false,
      tablePage: {
        current: 1,
        size: 10,
        total: 0,
      },
      satelliteMapping: {},
      idGroupMaps: {},
      receiveLoading: false, // 我收到的
      launchLoading: false, // 我发起的
    }
  },
  created() {
    this.getSatelliteMapping()
  },
  methods: {
    /**
     * 生产表格列
     * @param { 'outerTable' | 'innerTable' } refName
     */
    produceColumns(refName) {
      let cols = []
      if (this.isReceived) {
        // 我收到的
        if (refName === 'outerTable') {
          cols.push({ type: 'checkbox', width: 80 })
          cols.push({ field: 'defRowIndex', width: 90, title: '序号' })
        } else {
          cols.push({ field: 'defRowIndex', width: 80, title: '序号' })
        }
        cols.push(
          {
            field: 'satelliteName',
            title: '卫星名',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              if (row.satelliteId) {
                let currentSatellite = this.satelliteMapping[row.satelliteId]
                return currentSatellite && currentSatellite.includes(option.data)
              }
            },
            slots: {
              default: 'satelliteName',
              filter: 'filter',
            },
          },
          {
            field: 'status',
            title: '校对审批',
            filterMultiple: false,
            filters: [
              { label: '校对', value: 1 },
              { label: '审批', value: 3 },
            ],
            slots: {
              default: 'status',
            },
          },
          {
            field: 'operateType',
            title: '操作类型',
            filters: [
              { label: '添加', value: 1 },
              { label: '编辑', value: 2 },
              { label: '删除', value: 3 },
              { label: '禁用', value: 4 },
            ],
            slots: {
              default: 'operateType',
            },
          },
          {
            width: 120,
            title: '发起人',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              if (row.commitUserId) {
                let currentUser = this.idUserMaps[row.commitUserId]
                if (currentUser && currentUser.nickname) {
                  return currentUser.nickname.includes(option.data)
                }
              }
            },
            slots: {
              default: 'commitUser',
              filter: 'filter',
            },
          },
          {
            field: 'groupInfo',
            title: '指令分组',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              const groupInfo = this.idGroupMaps[row.groupId]
              if (groupInfo) {
                return groupInfo.toUpperCase().includes(option.data.toUpperCase())
              }
            },
            slots: {
              default: 'groupInfo',
              filter: 'filter',
            },
          },
          {
            field: 'code',
            title: '指令代号',
            sortable: true,
            slots: {
              default: 'code',
            },
          },
          {
            field: 'fileCode',
            title: '星上代号',
            sortable: true,
            slots: {
              default: 'fileCode',
            },
          },
          {
            field: 'type',
            title: '指令类型',
            slots: {
              default: 'insType',
            },
            filters: [
              { label: '直接指令', value: 1 },
              { label: '间接指令', value: 2 },
              { label: '程控指令块', value: 3 },
              { label: '程控数据块', value: 4 },
            ],
          },
          { field: 'name', title: '指令名称', showOverflow: true },
          { field: 'content', title: '指令数据', showOverflow: true },
          {
            width: 220,
            title: '校对人',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              if (row.verifyInfo) {
                try {
                  return JSON.parse(row.verifyInfo).find((item) => {
                    let currentUser = this.idUserMaps[item.id]
                    if (currentUser && currentUser.nickname) {
                      return currentUser.nickname.includes(option.data)
                    }
                  })
                } catch (error) {}
              }
            },
            slots: {
              default: 'verifyInfo',
              filter: 'filter',
            },
          },
          {
            width: 220,
            title: '审批人',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              if (row.applyInfo) {
                try {
                  return JSON.parse(row.applyInfo).find((item) => {
                    let currentUser = this.idUserMaps[item.id]
                    if (currentUser && currentUser.nickname) {
                      return currentUser.nickname.includes(option.data)
                    }
                  })
                } catch (error) {}
              }
            },
            slots: {
              default: 'applyInfo',
              filter: 'filter',
            },
          },
          {
            width: 150,
            field: 'updateTime',
            title: '更新时间',
            showOverflow: true,
            sortable: true,
          }
        )
      } else {
        cols.push(
          { field: 'defRowIndex', width: 90, title: '序号' },
          {
            field: 'satelliteName',
            title: '卫星名',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              if (row.satelliteId) {
                let currentSatellite = this.satelliteMapping[row.satelliteId]
                return currentSatellite && currentSatellite.includes(option.data)
              }
            },
            slots: {
              default: 'satelliteName',
              filter: 'filter',
            },
          },
          {
            field: 'operateType',
            title: '操作类型',
            filters: [
              { label: '添加', value: 1 },
              { label: '编辑', value: 2 },
              { label: '删除', value: 3 },
              { label: '禁用', value: 4 },
            ],
            slots: {
              default: 'operateType',
            },
          },
          {
            field: 'groupInfo',
            title: '指令分组',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              const groupInfo = this.idGroupMaps[row.groupId]
              if (groupInfo) {
                return groupInfo.toUpperCase().includes(option.data.toUpperCase())
              }
            },
            slots: {
              default: 'groupInfo',
              filter: 'filter',
            },
          },
          {
            field: 'code',
            title: '指令代号',
            sortable: true,
            slots: {
              default: 'code',
            },
          },
          {
            field: 'fileCode',
            title: '星上代号',
            sortable: true,
            slots: {
              default: 'fileCode',
            },
          },
          {
            field: 'type',
            title: '指令类型',
            slots: {
              default: 'insType',
            },
            filters: [
              { label: '直接指令', value: 1 },
              { label: '间接指令', value: 2 },
              { label: '程控指令块', value: 3 },
              { label: '程控数据块', value: 4 },
            ],
          },
          { field: 'name', title: '指令名称', showOverflow: true },
          { field: 'content', title: '指令数据', showOverflow: true },
          {
            field: 'insStatus',
            title: '校审状态',
            filters: [
              { label: '校验中', value: 1 },
              { label: '校验失败', value: 2 },
              { label: '审核中', value: 3 },
              { label: '审核失败', value: 4 },
              { label: '审核通过', value: 5 },
            ],
            slots: {
              default: 'insStatus',
            },
          },
          {
            width: 220,
            title: '校对人',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              if (row.verifyList) {
                try {
                  return row.verifyList.find((item) => {
                    let currentUser = this.idUserMaps[item.id]
                    if (currentUser && currentUser.nickname) {
                      return currentUser.nickname.includes(option.data)
                    }
                  })
                } catch (error) {}
              }
            },
            slots: {
              default: 'verifyList',
              filter: 'filter',
            },
          },
          {
            width: 220,
            title: '审批人',
            filters: [{ data: '' }],
            filterMethod: ({ option, row }) => {
              if (row.applyList) {
                try {
                  return row.applyList.find((item) => {
                    let currentUser = this.idUserMaps[item.id]
                    if (currentUser && currentUser.nickname) {
                      return currentUser.nickname.includes(option.data)
                    }
                  })
                } catch (error) {}
              }
            },
            slots: {
              default: 'applyList',
              filter: 'filter',
            },
          },
          {
            width: 150,
            field: 'createTime',
            title: '发起时间',
            showOverflow: true,
            sortable: true,
          },
          {
            width: 150,
            field: 'endTime',
            title: '完成时间',
            showOverflow: true,
            sortable: true,
          }
        )
      }
      this.$refs[refName]?.reloadColumn(cols)
    },
    openInnerDialog() {
      const selectRecords = this.$refs.outerTable.getCheckboxRecords()
      if (selectRecords.length === 0) {
        this.$message.error('请至少选择一条指令')
        return
      }
      this.innerVisible = true
      this.$nextTick(() => {
        this.produceColumns('innerTable')
        this.gridOptionsInner.data = this.setRowStripe(selectRecords)
      })
    },
    /**
     * 校对指令
     */
    async handleCheck() {
      const insList = []
      this.gridOptionsInner.data.forEach((row) => {
        if (row.id && !row.parentId) {
          insList.push(row.id)
        }
      })
      const { success, description } = this.form
      this.loading = true
      const promise = await InstructionGroupModel.operateIns(
        insList,
        success,
        description
      )
      if (promise.data.status) {
        this.$message.success('操作成功')
        this.innerVisible = false
        this.outerVisible = false
        // 操作完成之后，刷新表格
        this.$EventBus.$emit('updateGroupByAddIns', null)
        // 操作完成之后，刷新校对审批消息数目
        this.$EventBus.$emit('updateCheckOrApproveCount')
        // 重置form数据
        this.form = this.$options.data().form
      }
      this.loading = false
    },
    /**
     * 自定义行数据的斑马纹风格
     */
    setRowStripe(tableList) {
      let treeList = []
      for (let i = 0; i < tableList.length; i++) {
        // 遍历每一行记录，创建一个新的
        const row = tableList[i] // 一级节点对象或列对象 （一级节点对象不包含任
        row.parentId = null
        treeList.push(row)
        if (this.isReceived) {
          if (row.updateLog?.afterInsInfo) {
            row.isHasBefore = true
            let afterInsInfo = JSON.parse(row.updateLog.afterInsInfo)
            afterInsInfo.parentId = row.id
            treeList.push(afterInsInfo)
          }
        } else {
          if (row.changeData) {
            row.isHasBefore = true
            let afterInsInfo = row.changeData
            afterInsInfo.parentId = true
            treeList.push(afterInsInfo)
          }
        }
      }
      // 斑马条纹设置
      let defRowIndex = 1
      treeList.forEach((row, index, arr) => {
        const preRow = arr[index - 1]
        if (row.parentId && preRow) {
          row.stripe = preRow.stripe
        } else {
          row.defRowIndex = defRowIndex++
          if (index === 0) {
            row.stripe = false // 初始为白色
          } else if (preRow) {
            row.stripe = !preRow.stripe
          }
        }
      })
      return treeList
    },
    /**
     * 获取责任人列表
     */
    getUser(list) {
      if (!list || !Array.isArray(list)) return []
      list.forEach((user) => {
        if (
          user.userId &&
          this.idUserMaps[user.userId] &&
          this.idUserMaps[user.userId].nickname
        ) {
          user.nickname = this.idUserMaps[user.userId].nickname
        }
      })
      return list
    },
    /**
     * 未收到的/我发起的
     */
    async listFrom(isReceived) {
      if (isReceived !== this.isReceived) {
        // 切换tab时，表格列刷线
        this.isReceived = isReceived
        this.produceColumns('outerTable')
      } else {
        this.isReceived = isReceived
      }
      if (isReceived) {
        // 我收到的
        await this.getManageList()
      } else {
        // 我发起的
        await this.getMyApplyList()
      }
    },
    /**
     * 我收到的
     */
    async getManageList(currentPage = 1, pageSize = 10) {
      this.receiveLoading = true
      const promise = await InstructionGroupModel.getManageList({
        groupIdList: [],
        current: currentPage,
        size: pageSize,
      })
      if (promise.data.status) {
        let { current, size, total, records } = promise.data.info
        this.tablePage.current = current
        this.tablePage.size = size
        this.tablePage.total = total
        const list = this.setRowStripe(records)
        this.$refs.outerTable?.reloadData(list)
      }
      this.receiveLoading = false
    },
    /**
     * 我发起的
     */
    async getMyApplyList(currentPage = 1, pageSize = 10) {
      this.launchLoading = true
      const promise = await InstructionGroupModel.getMyApplyList({
        current: currentPage,
        size: pageSize,
      })
      if (promise.data.status) {
        let { current, size, total, records } = promise.data.info
        this.tablePage.current = current
        this.tablePage.size = size
        this.tablePage.total = total
        const mergeRecords = records.map((e) => {
          let mergeE = Object.assign(e, e.insData)
          delete mergeE.insData
          return mergeE
        })
        const list = this.setRowStripe(mergeRecords)
        this.$refs.outerTable?.reloadData(list)
      }
      this.launchLoading = false
    },

    async handlePageChange({ currentPage, pageSize }) {
      this.loadingPager = true
      this.tablePage.current = currentPage
      this.tablePage.size = pageSize
      this.tablePage.total = 0
      if (this.isReceived) {
        // 我收到的
        await this.getManageList(currentPage, pageSize)
      } else {
        // 我发起的
        await this.getMyApplyList(currentPage, pageSize)
      }
      this.loadingPager = false
    },
    /**
     * 获取卫星映射
     */
    async getSatelliteMapping() {
      const promise = await SatelliteModel.getSatelliteMapping()
      if (promise.data.status) {
        this.satelliteMapping = Object.freeze(promise.data.info)
      }
    },
  },
  computed: {
    ...mapState({
      idUserMaps: (state) => state.instructionManagement.idUserMaps,
    }),
    getOperateType() {
      return (operateType) => {
        switch (operateType) {
          case 1:
            return '添加'
          case 2:
            return '编辑'
          case 3:
            return '删除'
          case 4:
            return '禁用'
          case 5:
            return '启用'
        }
      }
    },
    getType() {
      return (operateType) => {
        switch (operateType) {
          case 1:
            return 'success'
          case 2:
            return ''
          case 3:
            return 'danger'
          case 4:
            return 'warning'
        }
      }
    },
    // 获取校对tag类型
    getVerifyTagType() {
      return (status) => {
        switch (status) {
          case 1:
            return 'info'
          case 2:
            return 'danger'
          case 3:
            return 'success'
        }
      }
    },
    getApplyTagType() {
      return (status) => {
        switch (status) {
          case 3:
            return 'info'
          case 4:
            return 'danger'
          case 5:
            return 'success'
        }
      }
    },
    getChecKOrApproveDesc() {
      return (type) => {
        switch (type) {
          case 1:
            return '校对'
          case 3:
            return '审批'
          default:
            return ''
        }
      }
    },
    getInsStatusDesc() {
      return (insStatus) => {
        switch (insStatus) {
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
          default:
            return ''
        }
      }
    },
    getInsStatusTagType() {
      return (insStatus) => {
        switch (insStatus) {
          case 1:
            return ''
          case 2:
            return 'danger'
          case 3:
            return ''
          case 4:
            return 'danger'
          case 5:
            return 'success'
          default:
            return ''
        }
      }
    },
  },
  mounted() {
    this.$EventBus.$on('checkOrApproveInstruction', (info, idGroupMaps) => {
      this.outerVisible = true
      this.idGroupMaps = Object.freeze(idGroupMaps)
      this.$nextTick(() => {
        this.produceColumns('outerTable')
        const list = this.setRowStripe(info.records)
        this.tablePage.total = info.total
        this.tablePage.current = info.current
        this.tablePage.size = info.size
        this.$refs.outerTable?.reloadData(list)
        this.isReceived = true
      })
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('checkInstruction')
  },
}
</script>
<style lang="scss">
.check-instruction-inner {
  width: 90%;
  height: 78%;
  margin-top: 11vh !important;
  .el-icon-info {
    color: #409eff;
  }
  .el-dialog__body {
    padding: 0;
    height: calc(100% - 228px);
    .inner-table {
      height: calc(100% - 10px);
      background-color: #eee;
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
    .el-tag--info {
      color: #979797;
      background-color: #d8d8d8;
    }
    .has--parent,
    .has--before {
      .vxe-cell--label,
      .font-color-green {
        color: #1da650 !important;
      }
    }
  }
  .footer-idea,
  .footer-comment {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    & > span {
      display: block;
      width: 48px;
      margin-right: 12px;
    }
    .el-textarea {
      width: 50%;
    }
  }
}
</style>
<style lang="scss" scoped>
::v-deep .check-instruction-outer {
  width: 96%;
  height: 84%;
  margin-top: 8vh !important;
  .el-dialog__body {
    padding: 0;
    height: calc(100% - 56px);
    .el-button-group {
      margin: {
        left: 10px;
      }
      .--active-btn {
        color: #409eff;
      }
    }
    .vxe-grid-container {
      height: calc(100% - 48px - 48px);
      padding: 0 10px;
    }
    .check-approve-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      position: absolute;
      right: 60px;
      bottom: 6px;
      z-index: 99;
      transition: all 0.2s;
      .icon {
        margin-right: 0;
        font-size: 16px;
      }
      &:hover {
        transform: scale(1.2);
      }
    }

    .duty-user {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      height: 48px;
      overflow-y: auto;
      &::-webkit-scrollbar {
        display: none !important;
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
    .el-tag--info {
      color: #979797;
      background-color: #d8d8d8;
    }
    .has--parent,
    .has--before {
      .vxe-cell--label,
      .font-color-green {
        color: #1da650 !important;
      }
    }
  }
}
</style>
