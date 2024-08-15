<template>
  <div>
    <el-dialog
      title="指令上注申请"
      :visible.sync="visible"
      width="72%"
      @close="closeDialog"
    >
      <div class="content">
        <div class="search">
          <el-form :inline="true" ref="form">
            <!-- 卫星选择 -->
            <el-form-item label="卫星选择:">
              <el-cascader
                size="small"
                v-model="satellite"
                :options="constellationList"
                placeholder="请选择卫星"
                style="width: 160px"
                @change="setSatelliteId"
                clearable
              ></el-cascader>
            </el-form-item>
            <!-- 模板选择 -->
            <el-form-item label="任务模板:" class="rest-input__suffix-top">
              <el-select
                size="small"
                v-model="condition.templateId"
                placeholder="请选择任务模板"
                style="width: 200px"
                :disabled="!condition.satelliteId"
                filterable
                clearable
              >
                <el-option
                  v-for="item in options.instructionTemplates"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>

            <!-- 处理状态 -->
            <el-form-item label="处理状态:" class="rest-input__suffix-top">
              <el-select
                size="small"
                v-model="condition.handleType"
                placeholder="请选择处理状态"
                style="width: 160px"
              >
                <el-option
                  v-for="item in handleTypes"
                  :key="item.id"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>

            <!-- 时间选择器 -->
            <el-form-item label="" class="search-time">
              <el-select
                size="small"
                v-model="condition.timeType"
                placeholder="查询时间"
                style="width: 110px"
                class="search-timeType"
              >
                <el-option
                  v-for="item in timeTypes"
                  :key="item.id"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>

              <el-date-picker
                v-model="condition.time"
                class="search-time-picker"
                size="small"
                type="datetimerange"
                value-format="yyyy-MM-dd HH:mm:ss"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :picker-options="timePickerOptions"
              >
              </el-date-picker>
            </el-form-item>
          </el-form>
        </div>

        <div class="table">
          <vxe-table
            :data="tableData"
            height="527"
            align="center"
            :row-style="rowStyle"
            :expand-config="{ labelField: 'sateName', expandAll: false }"
          >
            <vxe-column type="seq" width="40"></vxe-column>
            <vxe-column field="sateName" title="卫星名称" type="expand">
              <template #content="{ row }">
                <div v-if="row.acceptStatus !== undefined">
                  <div
                    class="info"
                    style="
                      min-height: 50px;
                      padding: 20px;
                      background-color: #cccc;
                      color: #000;
                    "
                  >
                    <b>处理详情：</b> <span>{{ row.acceptDesc }}</span>
                  </div>
                </div>
              </template>
            </vxe-column>
            <vxe-column title="指令模板" width="180">
              <template #default="{ row }">
                <div>
                  <div>
                    {{ row.templateName }}
                  </div>
                  <div>
                    {{ row.applicationId }}
                  </div>
                </div>
              </template>
            </vxe-column>

            <vxe-column field="startTime" title="任务时间">
              <template #default="{ row }">
                <div>{{ getTime(row.startTime) }}</div>
              </template>
            </vxe-column>
            <vxe-column field="taskDuration" title="时长" width="50"></vxe-column>
            <vxe-column field="description" title="申请描述"></vxe-column>
            <!-- <vxe-column field="acceptStatus" title="申请状态"></vxe-column> -->
            <!-- <vxe-column field="acceptDesc" title="申请执行描述"></vxe-column> -->
            <!-- <vxe-column field="templateDetail" title="模板详情"></vxe-column> -->
            <vxe-column field="createTime" title="创建时间">
              <template #default="{ row }">
                <div>{{ getTime(row.createTime) }}</div>
              </template>
            </vxe-column>
            <vxe-column field="handleUser" title="处理人">
              <template #default="{ row }">
                <div>
                  <div>{{ row.handleUser }}</div>
                </div>
              </template>
            </vxe-column>
            <vxe-column field="handleTime" title="处理时间" width="100">
              <template #default="{ row }">
                <div>{{ getTime(row.handleTime) }}</div>
              </template>
            </vxe-column>
            <vxe-column title="操作">
              <template #default="{ row }">
                <el-button type="text" size="small" @click="showInfo(row)"
                  >详情</el-button
                >
              </template>
            </vxe-column>
          </vxe-table>
        </div>
        <div class="pagination">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pages.current"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pages.size"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pages.total"
          >
          </el-pagination>
        </div>
      </div>
      <!-- <span slot="footer" class="dialog-footer">
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" @click="visible = false">确 定</el-button>
      </span> -->
    </el-dialog>
  </div>
</template>

<script>
import InstructionTemplateModel from 'api/sat-instruction/InstructionTemplateModel'
import UserModel from 'api/sat-basic/UserModel'
import dateUtil from 'utils/dateUtil'
import store from 'store/store'

export default {
  data() {
    return {
      visible: false,
      satellite: [],
      constellationList: [],
      options: {
        instructionTemplates: [],
      },
      pages: {
        current: 1,
        total: 0,
        size: 10,
      },
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近3时', 'hour', 3),
          this.$fun.generateShortcut('近6时', 'hour', 6),
          this.$fun.generateShortcut('近12时', 'hour', 12),
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7),
          this.$fun.generateShortcut('近1月', 'month', 1),
          this.$fun.generateShortcut('近6月', 'month', 6),
        ],
      },
      condition: {
        satelliteId: '',
        templateId: null,
        time: [],
        timeType: '2',
        handleType: '3',
      },
      tableData: [],
      satelliteMap: {},
      timeTypes: [
        {
          label: '创建时间',
          value: '2',
        },
        {
          label: '任务时间',
          value: '1',
        },
      ],
      handleTypes: [
        {
          label: '全部',
          value: '1',
        },
        {
          label: '已处理',
          value: '2',
        },
        {
          label: '未处理',
          value: '3',
        },
      ],
    }
  },
  mounted() {},
  methods: {
    closeDialog() {
      this.tableData = []
      this.pages = {
        current: 1,
        total: 0,
        size: 10,
      }
      this.satellite = ''
      this.condition = {
        satelliteId: '',
        templateId: null,
        timeType: '2',
        handleType: '3',
        time: [],
      }
    },
    showInfo(row) {
      store.commit('instructionGenerator/SET_IS_CHECK', true)
      store.commit('instructionGenerator/SET_CHECK_DATA_ID', row.id)
      store.commit('instructionGenerator/SET_IS_REJECT', row.acceptStatus === undefined)
      this.$EventBus.$emit('changeSatellite', this.satelliteMap[row.satelliteId])
      this.$emit('changeTemplateId', row)
      this.visible = false
    },
    handleSizeChange(val) {
      this.pages.size = val
      this.getList()
    },
    handleCurrentChange(val) {
      this.pages.current = val
      this.getList()
    },
    rowStyle(data) {
      if (data.row.acceptStatus === true) {
        return {
          backgroundColor: '#67c23a',
          color: '#fff',
        }
      }
      if (data.row.acceptStatus === false) {
        return {
          backgroundColor: '#f56c6c',
          color: '#fff',
        }
      }
    },
    getTime(time) {
      if (!time) return ''
      return time.replaceAll(' ', '\n')
    },
    async getList() {
      const res = await InstructionTemplateModel.instructionApplicationListPage({
        ...this.condition,
        startTime: this.condition.time[0],
        endTime: this.condition.time[1],
        current: this.pages.current,
        size: this.pages.size,
      })
      if (res.data.status) {
        this.tableData = res.data.info.records
        this.pages.total = res.data.info.total
      }
    },
    async getInstructionTemplate() {
      console.log(this.condition.satellite, 'this.condition.satellite');
      let promise = await InstructionTemplateModel.getInstructionTemplateDetails(
        this.condition.satelliteId
      )
      this.options.instructionTemplates = promise.data.info
    },
    setSatelliteId(data) {
      this.condition.satelliteId = data[1]
      this.getInstructionTemplate()
    },
    generateInstruction() {},
    /**
     * 查询星座卫星信息
     */
    async queryAuthedSatelliteGroup() {
      let res = await UserModel.queryAuthedSatelliteGroup(this.$route.meta.menuId)
      this.constellationList = Object.keys(res.data.info).map((key, index) => ({
        label: key,
        value: index,
        children: res.data.info[key].map((i) => {
          this.satelliteMap[i.id] = { ...i }
          return { label: i.cnName, value: i.id }
        }),
      }))
    },
  },
  created() {
    this.$EventBus.$on('openInstructionAnnotationApplicationDialog', () => {
      this.visible = true
      const startTime = dateUtil.plusSecond(new Date(), -(3600 * 24 * 3), 'string')
      this.condition.time = [startTime, dateUtil.formatByDefault(new Date())]
      this.queryAuthedSatelliteGroup()
    })
  },
  destroyed() {
    this.$EventBus.$off('openInstructionAnnotationApplicationDialog')
  },
  watch: {
    condition: {
      handler() {
        const flag = Object.keys(this.condition).every((key) => {
          if (key == 'time') {
            return this.condition[key].length > 1
          }
          return true
        })
        if (flag) {
          this.getList()
        }
      },
      deep: true,
    },
  },
}
</script>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  padding: 0 20px;

  .pagination {
    padding: 10px;
    text-align: center;
  }
}
.el-form-item {
  margin-bottom: 5px;
}

:deep(.search-time-picker) {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}
:deep(.rest-input__suffix-top) {
  .el-input__suffix {
    top: 4px;
  }
}

:deep(.search-timeType) {
  transform: translateY(-1px);
  .el-input__suffix {
    top: 4px;
  }
  input {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    border-right: 0px;
  }
}
</style>
