<template>
  <div class="parameter-image-search">
    <el-form :inline="true" :model="formData" class="form-image-search">
      <el-form-item label="卫星选择">
        <el-select v-model="formData.satelliteId" placeholder="卫星选择" size="small">
          <el-option
            v-for="item in satelliteList"
            :key="item.id"
            :label="item.cnName"
            :value="item.id"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="时间选择">
        <el-date-picker
          v-model="formData.time"
          :picker-options="timePickerOptions"
          type="daterange"
          align="right"
          unlink-panels
          format="yyyy 年 MM 月 dd 日"
          value-format="yyyy-MM-dd HH:mm:ss"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
        ></el-date-picker>
      </el-form-item>
      <el-form-item label="图像去重">
        <el-checkbox v-model="formData.isUnique"></el-checkbox>
      </el-form-item>
    </el-form>

    <div class="query">
      <el-button type="primary" @click="onSubmit" size="mini">查询</el-button>
    </div>
  </div>
</template>

<script>
import ParameterImageApi from 'api/sat-telemetry/ParameterImage'
import dateUtil from 'utils/dateUtil'
export default {
  data() {
    let self = this
    return {
      startTime: '',
      satelliteList: [],
      formData: {
        time: [],
        satelliteId: '',
        isUnique: false,
      },
      timePickerOptions: {
        onPick(data) {
          console.log('🚀 ~ onPick ~ data:', data.minDate.getTime())
          if (!data.maxDate && data.minDate) {
            self.startTime = data.minDate.getTime()
          }
        },
        shortcuts: [
          this.$fun.generateShortcut('近1天', 'day', 1),
          this.$fun.generateShortcut('近2天', 'day', 2),
          this.$fun.generateShortcut('近3天', 'day', 3),
          this.$fun.generateShortcut('近1周', 'day', 7),
        ],
      },
    }
  },
  methods: {
    onSubmit() {
      if (!this.formData.satelliteId) {
        return this.$toastUtil.showMessage('请选择卫星', 'warning')
      }
      if (!this.formData.time.length) {
        return this.$toastUtil.showMessage('请选择时间', 'warning')
      }
      this.$EventBus.$emit('parameterImageQuery', this.formData)
    },
    async getSatelliteList() {
      const res = await ParameterImageApi.getSatelliteList()
      this.satelliteList = res.data.info
    },
  },
  mounted() {
    this.getSatelliteList()
  },
  watch: {
    startTime: {
      deep: true,
      handler() {
        const endTime = dateUtil.plusDay(this.startTime, 15).getTime()
        const startTime = dateUtil.plusDay(this.startTime, -15).getTime()
        this.timePickerOptions = {
          ...this.timePickerOptions,
          disabledDate(time) {
            // return time.getTime() > endTime || time.getTime() < startTime
          },
        }
      },
    },
  },
}
</script>
<style lang="scss" scoped>
.parameter-image-search {
  padding: 10px 20px 20px;
  background-color: #fff;

  :deep(.el-form-item) {
    margin-bottom: 0;
    margin-right: 40px;
  }

  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
