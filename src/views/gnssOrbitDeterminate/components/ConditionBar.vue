<template>
  <div class="main-container">
    <div class="description">
      <p>查询条件：</p>
    </div>

    <div class="search-container">
      <el-form size="small" :inline="true">
        <!-- 时间选择器 -->
        <el-form-item label="定轨时间 t0">
          <el-date-picker
            v-model="condition.t0"
            type="datetime"
            placeholder="选择日期时间"
            value-format="yyyy-MM-dd HH:mm:ss"
          >
          </el-date-picker>
        </el-form-item>

        <!-- 查询选项 -->
        <el-form-item label="输入GNSS数据时长(min)">
          <el-input-number
            v-model="condition.inputGnssDataMinutes"
            :step="60"
          ></el-input-number>
        </el-form-item>

        <el-form-item label="预测时长(min)">
          <el-input-number
            v-model="condition.forecastMinutes"
            :step="60"
          ></el-input-number>
        </el-form-item>

        <el-form-item label="">
          <el-button
            size="small"
            type="primary"
            icon="el-icon-s-grid"
            :loading="loading"
            @click="gnssOrbitDeterminate"
          >
            开始计算
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import GnssOrbitDeterminateModel from '../../../api/sat-space-dynamics/GnssOrbitDeterminateModel'
import ThreadUtil from '../../../utils/threadUtil'

export default {
  data () {
    return {
      loading: false,
      condition: {
        t0: this.$dateUtil.formatByDefault(new Date()),
        inputGnssDataMinutes: 180,
        forecastMinutes: 1440
      }
    }
  },
   mounted () {
    this.$nextTick(async () => {
      await ThreadUtil.sleep(300)
      await this.gnssOrbitDeterminate()
    })
  },
  methods: {
    async gnssOrbitDeterminate () {
      this.loading = true
      try {
        let promise = await GnssOrbitDeterminateModel.getGnssForecastTestInfo(
          this.satellite.id,
          this.condition.t0,
          this.condition.inputGnssDataMinutes,
          this.condition.forecastMinutes
        )

        this.loading = false
        this.$message.success('图表渲染完成！')
        if (promise.data.status) {
          this.$EventBus.$emit('updateInputInformation', promise.data.info)
          this.$EventBus.$emit(
            'updateInputGnssDataChart',
            promise.data.info.inputGnssDataList
          )
          this.$EventBus.$emit(
            'updateForecastPositionStateChart',
            promise.data.info.forecastStateVectorList
          )
          this.$EventBus.$emit(
            'updateForecastVelocityStateChart',
            promise.data.info.forecastStateVectorList
          )
          this.$EventBus.$emit(
            'updateForecastPositionStateDifferenceChart',
            promise.data.info.forecastStateVectorDifferentList
          )
          this.$EventBus.$emit(
            'updateForecastVelocityStateDifferenceChart',
            promise.data.info.forecastStateVectorDifferentList
          )
        }
      } catch (e) {
        this.loading = false
      }
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.gnssOrbitDeterminate.satellite
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.main-container {
  display: flex;
  flex-shrink: 0;
  flex-wrap: nowrap;
  align-items: center;
  border: 1px solid #ebeef5;
  background-color: #fff;

  > .description {
    width: 5vw;
    height: 100%;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    background-color: #f8f8f8;

    p {
      color: #515a6e;
      margin-left: 10%;
      font-size: 13px;
      font-weight: 600;
    }
  }

  & > .search-container {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    width: calc(100% - 85px);

    & > form {
      .el-form-item {
        margin-bottom: 0 !important;
        margin-left: 10px;

        .el-checkbox {
          margin-right: 18px !important;
        }
      }
    }

    & > div {
      display: flex;

      .el-button {
        padding: 10px 18px !important;
      }
    }
  }
}
</style>
