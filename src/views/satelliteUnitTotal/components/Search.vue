<template>
  <div class="search">
    <el-form :inline="true" :model="formInline" class="demo-form-inline">
      <el-form-item label="统计维度">
        <el-select
          v-model="formInline.groupByUnit"
          size="small"
          style="width: 200px"
          placeholder="请选择星座卫星"
          @change="getTotalQueryInfo"
        >
          <el-option label="部件" :value="true"></el-option>
          <el-option label="卫星" :value="false"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="统计条件">
        <el-cascader
          v-model="formInline.queryInfo"
          style="width: 300px"
          :options="options"
          :props="props"
          clearable
          collapse-tags
          size="small"
          :show-all-levels="false"
        ></el-cascader>
      </el-form-item>

      <el-form-item label="统计时间">
        <el-date-picker
          v-model="formInline.time"
          :picker-options="timePickerOptions"
          type="daterange"
          align="right"
          unlink-panels
          format="yyyy 年 MM 月 dd 日"
          value-format="yyyy-MM-dd"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
        ></el-date-picker>
      </el-form-item>

      <el-form-item label="统计周期">
        <el-input
          v-model="formInline.date"
          size="small"
          :disabled="true"
          style="width: 70px; margin-right: 3px"
        ></el-input>

        <el-dropdown
          :hide-on-click="false"
          trigger="click"
          style="margin-left: 10px; cursor: pointer"
        >
          <span class="el-dropdown-link">
            按{{ formInline.cycle == '4' ? '周' : '月' }}统计
            <i class="el-icon-arrow-down el-icon--right"></i>
          </span>
          <el-dropdown-menu slot="dropdown" style="width: 100px">
            <el-dropdown-item @click.native="setCycle(4)">
              <span :class="{ active: formInline.cycle == '4' }">周</span>
              <img v-if="formInline.cycle == '4'" src="@/assets/images/icon/check.svg" />
            </el-dropdown-item>
            <!-- <el-dropdown-item @click.native="setCycle(2)">
              <span :class="{ active: formInline.cycle == '2' }">月</span>
              <img v-if="formInline.cycle == '2'" src="@/assets/images/icon/check.svg" />
            </el-dropdown-item> -->
          </el-dropdown-menu>
        </el-dropdown>
      </el-form-item>

      <el-form-item label="" label-width="0">
        <el-button size="small" type="primary" @click="search">查询</el-button>
      </el-form-item>
    </el-form>

    <!-- <div class="add">
      <el-button size="small" type="primary" @click="search">查询</el-button>
    </div> -->
  </div>
</template>

<script>
import ComponentStatistics from 'api/sat-basic/componentStatistics'
import dateUtil from 'utils/dateUtil'
export default {
  data () {
    let self = this
    return {
      startTime: '',
      formInline: {
        user: '',
        region: '',
        time: [],
        date: '1',
        cycle: '4',
        groupByUnit: true,
        queryInfo: []
      },
      timePickerOptions: {
        onPick (data) {
          if (!data.maxDate && data.minDate) {
            self.startTime = data.minDate.getTime()
          }
        },
        shortcuts: [
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近2天', 'day', 2),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7)
        ]
      },
      props: { multiple: true },
      startPlaceholder: '',
      endPlaceholder: '',

      options: []
    }
  },
  methods: {
    // 近N天 - new Date()
    getRecentDayDate (n) {
      let dd = new Date()
      dd.setDate(dd.getDate() + n) // 获取n天后的日期
      let y = dd.getFullYear()
      let m = dd.getMonth() + 1 // 获取当前月份的日期
      let d = dd.getDate()
      let day = y + '-' + m + '-' + d
      return day
    },
    setPlaceholder () {
      this.startPlaceholder = this.getRecentDayDate(7)
    },
    async search () {
      let queryInfo = null
      if (this.formInline.queryInfo.length) {
        queryInfo = this.formInline.queryInfo.map(i => i[i.length - 1])
        console.log(queryInfo)
      }

      if (!queryInfo) {
        this.$toastUtil.showMessage('请选择统计条件', 'warning')
        return
      }

      const [start, end] = this.formInline.time

      if (!start || !end) {
        this.$toastUtil.showMessage('请选择统计时间', 'warning')
        return
      }

      this.$EventBus.$emit('showTableLoading')
      const query = {
        startTime: start || null,
        endTime: end || null,
        cycleType: this.formInline.cycle,
        groupByUnit: this.formInline.groupByUnit,
        cycleInterval: '1',
        queryInfoList: queryInfo
      }
      const res = await ComponentStatistics.getTotalInfo(query)
      if (!res.data.status || !res.data.info) {
        this.$EventBus.$emit('hideTableLoading')
        return
      }
      this.$EventBus.$emit('getTotalInfo', { query, data: res.data.info })
    },
    onSubmit () {
      console.log('submit!')
    },
    setCycle (type) {
      this.formInline.cycle = type
    },
    async getTotalQueryInfo () {
      const res = await ComponentStatistics.getTotalQueryInfo(this.formInline.groupByUnit)
      this.options = res.data.info
      this.formInline.queryInfo = []
    }
  },
  watch: {
    startTime: {
      deep: true,
      handler () {
        const endTime = dateUtil.plusDay(this.startTime, 15).getTime()
        const startTime = dateUtil.plusDay(this.startTime, -15).getTime()
        this.timePickerOptions = {
          ...this.timePickerOptions,
          disabledDate (time) {
            return time.getTime() > endTime || time.getTime() < startTime
          }
        }
      }
    },
    'formInline.time' () {
      if (!this.formInline.time) {
        this.timePickerOptions = {
          ...this.timePickerOptions,
          disabledDate () {
            return false
          }
        }
      }
    }
  },
  mounted () {
    this.getTotalQueryInfo()
  },
  beforeDestroy () {}
}
</script>

<style lang="scss" scoped>
.search {
  padding: 15px 20px;
  background-color: #fff;
  user-select: none;

  .el-form-item {
    margin-right: 60px;
    &:last-child {
      margin-right: 0;
    }
  }

  .add {
    display: flex;
    justify-content: flex-end;
  }

  .add-form {
    .el-form-item {
      margin-bottom: 1px;
      margin-right: 50px;

      :deep(.el-form-item__label) {
        display: flex;
        justify-content: flex-start;

        &::before {
          display: none;
        }
      }

      :deep(.add-head) {
        display: flex;

        .ipt,
        .select {
          width: 50%;
        }
      }
    }
    :deep(.is-required) {
      .el-form-item__label {
        display: flex;
        justify-content: flex-start;

        &::after {
          content: '*';
          color: #f56c6c;
          margin-left: 0.25rem;
          line-height: 45px;
        }
      }
    }
  }

  :deep(.el-dialog__body) {
    padding-top: 10px;
    padding-left: 40px;
  }
}
:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .active {
    color: #409eff;
  }
}
:deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
