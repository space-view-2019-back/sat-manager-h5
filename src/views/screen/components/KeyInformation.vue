<template>
  <div>
    <div class="key-information">
      <div class="satellite-select">
        <svg-icon icon="satellite-border" />
        <el-select
          size="small"
          :value="currentSatelliteId"
          placeholder="请选择卫星"
          popper-class="screen-el-select"
          @change="changeSatelliteId"
          filterable
          clearable
        >
          <el-option
            v-for="item in satelliteOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <div class="def-satellite-option">
              <svg-icon icon="satellite" />
              <span>{{ item.label }}</span>
            </div>
          </el-option>
        </el-select>
      </div>
      <div class="key-information-content" id="scroll-container">
        <div id="scroll-content">
          <message-box
            v-for="(item, index) in keyInformations"
            :key="index"
            :keyInformation="item"
            @click.native="$emit('curveQuery', item)"
            :class="{
              'last-one': index === keyInformations.length - 1,
              'is-alarm': item.msgType === 4,
            }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MessageBox from './MessageBox.vue'

export default {
  components: {
    MessageBox,
  },
  props: {
    currentSatelliteId: {
      type: [String, Number],
      default: '',
    },
    keyInformations: {
      type: Array,
      default: () => [],
    },
    satelliteOptions: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {}
  },
  methods: {
    changeSatelliteId(id) {
      this.$emit('changeSatelliteId', id)
    },
  },
}
</script>

<style lang="scss" scoped>
.key-information {
  width: 100%;
  height: 100%;

  .satellite-select {
    position: relative;
    height: 40px;
    margin-bottom: 8px;
    width: 100%;
    .svg-icon {
      position: absolute;
      left: 4px;
      top: 8px;
      z-index: 1;
      border-radius: 6px;
      color: #fff !important;
      padding: 4px;
    }
  }
  :deep(.el-select) {
    width: calc(100% - 16px);
    padding: 4px;
    .el-input__inner {
      color: #fff;
      border: none;
      padding-left: 30px;
      background: #07646040;
    }
  }
  .key-information-content {
    height: calc(100% - 38px);
    overflow: auto;
    .last-one {
      margin-bottom: 48px;
      &::before {
        display: none !important;
      }
    }
    .is-alarm {
      cursor: pointer;
      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
    }
    &::-webkit-scrollbar {
      display: block !important;
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-track {
      border-radius: 2px;
    }
    /* 纵向滚动条 */
    &::-webkit-scrollbar-thumb:vertical {
      border-radius: 5px 0 0 5px;
      background-color: #6cc3c5;
    }
    &::-webkit-scrollbar-thumb:hover {
      background: #8bf1f3;
    }
    &::-webkit-scrollbar-corner {
      background: #18fefe;
    }
  }
}
</style>

<style lang="scss">
.screen-el-select {
  .def-satellite-option {
    .svg-icon {
      margin-right: 12px;
      color: #606266 !important;
    }
  }
  .selected,
  .hover {
    .def-satellite-option {
      .svg-icon {
        color: #ffffff !important;
      }
    }
  }
}
</style>
