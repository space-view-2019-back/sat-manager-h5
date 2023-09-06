<template>
  <!-- 工具栏 -->
  <div class="tool-bar">
    <div class="left" v-if="!isInOrbit">
      <div class="startTime">
        <span>开始时间：</span>
        <span>
          {{ timeRange && timeRange[0] ? timeRange[0] : '0000-00-00 00:00:00' }}
        </span>
      </div>
      <div class="endTime">
        <span>结束时间：</span>
        <span>
          {{ timeRange && timeRange[1] ? timeRange[1] : '0000-00-00 00:00:00' }}
        </span>
      </div>
      <div class="append-time">
        <span>追加时间：</span>
        <el-input v-model.number="appendTime" size="mini" :min="1" :max="9999"></el-input>
        <span>分钟</span>
        <div class="button-reduce">
          <el-button
            class="button-reduce-icon"
            type="text"
            icon="el-icon-caret-left"
            @click="appendTimeFn(0)"
          ></el-button>
          <div class="button-reduce-hover"><span>减少</span></div>
        </div>
        <div class="button-increase">
          <el-button
            class="button-increase-icon"
            type="text"
            icon="el-icon-caret-right"
            @click="appendTimeFn(1)"
          ></el-button>
          <div class="button-increase-hover"><span>增加</span></div>
        </div>
      </div>
    </div>

    <div class="right" :class="{ 'right-align-right': rightAlign === 'right' && !isInOrbit }">
      <slot name="right"></slot>
    </div>
  </div>
</template>

<script>
import dateUtil from 'utils/dateUtil'
export default {
  props: {
    isInOrbit: {
      type: Boolean,
      default: false,
    },
    rightAlign: {
      type: String,
      default: '',
    },
    time: {
      type: [],
      default: () => [],
    },
  },
  data() {
    return {
      appendTime: 30,
      timeRange: [],
    }
  },
  watch: {
    timeRange() {
      this.$emit('change', this.timeRange)
    },
    time() {
      const [s, e] = this.time
      const [ns, ne] = this.timeRange
      if (s === ns && e === ne) return
      this.timeRange = [...this.time]
    },
  },
  methods: {
    /**
     * 往前追加时间
     * @param { 0 | 1 } timeRangeIndex, 0-减少 1-增加
     */
    appendTimeFn(timeRangeIndex) {
      console.log(this.timeRange, '---this.timeRange---');
      if (!this.timeRange[timeRangeIndex]) {
        this.$message.warning('请先选择入库时间后再追加')
        return
      }
      if (isNaN(this.appendTime)) {
        this.$message.warning('请填写追加时间')
        return
      }
      let appendSeconds = 0
      if (timeRangeIndex === 0) {
        /* 向前 */
        appendSeconds = -this.appendTime * 60
      } else {
        /* 向后 */
        appendSeconds = this.appendTime * 60
      }
      const newTime = dateUtil.plusSecond(
        this.timeRange[timeRangeIndex],
        appendSeconds,
        'string'
      )
      this.$set(this.timeRange, timeRangeIndex, newTime)
    },
  },
  mounted() {
    this.$EventBus.$on('changeTimeRange', (timeRange) => {
      console.log(timeRange, 'timeRange')
      this.timeRange = timeRange ? [...timeRange] : []
    })
  },
}
</script>

<style scoped rel="stylesheet/scss" lang="scss">
.tool-bar {
  height: 38px;
  border: 1px solid #eee;
  background-color: #fff;
  display: flex;
  align-items: center;
  .left {
    display: flex;
    align-items: center;
  }
  .startTime,
  .endTime {
    margin-left: 28px;
    span:first-child {
      font-weight: 600;
    }
  }
  .append-time {
    width: 250px;
    display: flex;
    align-items: center;
    margin-left: 60px;
    span:first-child {
      font-weight: 600;
    }
    span:not(:first-child) {
      margin-left: 10px;
    }
    .el-input {
      width: 75px;
      ::v-deep .el-input__inner {
        text-align: center;
      }
    }
    .button-reduce {
      position: relative;
      margin-left: 15px;
      .button-reduce-icon:hover + .button-reduce-hover {
        display: block;
        z-index: 1;
      }
      .button-reduce-hover {
        display: none;
        position: absolute;
        width: 28px;
        height: 10px;
        bottom: -18px;
        right: -6px;
        border: 1px solid #808080;
        text-align: center;
        span {
          position: relative;
          top: -7px;
          left: 1px;
          display: inline-block;
          color: #808080;
          font-size: 12px;
          transform: scale(0.7);
          transform-origin: 50% 50%;
        }
      }
    }
    .button-increase {
      position: relative;
      .button-increase-icon:hover + .button-increase-hover {
        display: block;
        z-index: 1;
      }
      .button-increase-hover {
        display: none;
        position: absolute;
        width: 28px;
        height: 10px;
        bottom: -18px;
        left: -1px;
        border: 1px solid #808080;
        text-align: center;
        span {
          position: relative;
          top: -7px;
          left: 1px;
          display: inline-block;
          color: #808080;
          font-size: 12px;
          transform: scale(0.7);
          transform-origin: 50% 50%;
        }
      }
    }
    .button-increase {
      position: relative;
      margin-left: 6px;
    }
    .el-button {
      width: 16px;
      height: 23px;
      font-size: 20px;
      padding: 0;
      color: #383838;
      &:hover {
        color: #409eff;
      }
    }
  }
  .right {
    margin-left: 20px;
    flex: 1;
    height: 100%;
  }
  .right-align-right {
    display: flex;
    justify-content: flex-end;
  }
}
</style>
