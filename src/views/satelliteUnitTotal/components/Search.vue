<template>
  <div class="search">
    <el-form :inline="true" :model="formInline" class="demo-form-inline">
      <el-form-item label="统计维度">
        <el-select
          v-model="formInline.groupByUnit"
          size="small"
          style="width: 250px"
          placeholder="请选择星座卫星"
        >
          <el-option label="部件" :value="true"></el-option>
          <el-option label="卫星" :value="false"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="统计条件">
        <el-cascader
          style="width: 350px"
          :options="options"
          :props="props"
          clearable
          size="small"
        ></el-cascader>
      </el-form-item>

      <el-form-item label="统计时间">
        <el-date-picker
          v-model="formInline.time"
          type="datetimerange"
          :picker-options="timePickerOptions"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
          align="right"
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
            按月统计
            <i class="el-icon-arrow-down el-icon--right"></i>
          </span>
          <el-dropdown-menu slot="dropdown" style="width: 100px">
            <el-dropdown-item @click.native="setCycle(1)">
              <span :class="{ active: formInline.cycle == '1' }">周</span>
              <img v-if="formInline.cycle == '1'" src="@/assets/images/icon/check.svg" />
            </el-dropdown-item>
            <el-dropdown-item @click.native="setCycle(2)">
              <span :class="{ active: formInline.cycle == '2' }">月</span>
              <img v-if="formInline.cycle == '2'" src="@/assets/images/icon/check.svg" />
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </el-form-item>
    </el-form>

    <div class="add">
      <el-button size="small" type="primary" @click="search">查询</el-button>
    </div>
  </div>
</template>

<script>
import ComponentStatistics from 'api/sat-basic/componentStatistics'
export default {
  data() {
    return {
      formInline: {
        user: '',
        region: '',
        time: '',
        date: '1',
        checked1: false,
        checked2: false,
        cycle: '',
        groupByUnit: true,
      },
      props: { multiple: true },
      timePickerOptions: {
        shortcuts: [
          this.$fun.generateShortcut('近3时', 'hour', 3),
          this.$fun.generateShortcut('近6时', 'hour', 6),
          this.$fun.generateShortcut('近12时', 'hour', 12),
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近2天', 'day', 2),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7),
          this.$fun.generateShortcut('近1月', 'month', 1),
          this.$fun.generateShortcut('近3月', 'month', 3),
          this.$fun.generateShortcut('近6月', 'month', 6),
          this.$fun.generateShortcut('近12月', 'month', 12),
        ],
      },
      options: [
        {
          value: 1,
          label: '东南',
          children: [
            {
              value: 2,
              label: '上海',
              children: [
                { value: 3, label: '普陀' },
                { value: 4, label: '黄埔' },
                { value: 5, label: '徐汇' },
              ],
            },
            {
              value: 7,
              label: '江苏',
              children: [
                { value: 8, label: '南京' },
                { value: 9, label: '苏州' },
                { value: 10, label: '无锡' },
              ],
            },
            {
              value: 12,
              label: '浙江',
              children: [
                { value: 13, label: '杭州' },
                { value: 14, label: '宁波' },
                { value: 15, label: '嘉兴' },
              ],
            },
          ],
        },
        {
          value: 17,
          label: '西北',
          children: [
            {
              value: 18,
              label: '陕西',
              children: [
                { value: 19, label: '西安' },
                { value: 20, label: '延安' },
              ],
            },
            {
              value: 21,
              label: '新疆维吾尔族自治区',
              children: [
                { value: 22, label: '乌鲁木齐' },
                { value: 23, label: '克拉玛依' },
              ],
            },
          ],
        },
      ],
    }
  },
  methods: {
    search() {},
    onSubmit() {
      console.log('submit!')
    },
    setCycle(type) {
      this.formInline.cycle = type
    },
    async getTotalQueryInfo() {
      const res = await ComponentStatistics.getTotalQueryInfo(this.formInline.groupByUnit)

      console.log(res, '---------')
    },
  },
  mounted() {
    this.getTotalQueryInfo()
  },
  beforeDestroy() {},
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
    justify-content: end;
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
</style>
