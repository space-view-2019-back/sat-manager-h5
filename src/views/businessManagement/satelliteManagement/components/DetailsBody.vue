<template>
  <div class="details-body">
    <div class="details-body-left">
      <div class="tabs">
        <div class="tabs-title">
          <div style="font-weight: 600">
            {{ tabList.find((e) => e.key === activeTab).name }}
          </div>
          <div>数据更新时间：2023-4-29 10:50:02</div>
        </div>
        <div class="tabs-btns">
          <el-button
            v-if="false"
            type="text"
            icon="el-icon-arrow-left"
            @click="prePage"
            :disabled="curentTabPage === 0"
          ></el-button>
          <div class="tabs-btns-visible">
            <el-button
              v-for="(item, index) in tabList.slice(curentTabPage, curentTabPage + 4)"
              @click="changeTab(item.key)"
              size="small"
              :class="{ 'active-tab': activeTab === item.key }"
              :key="index"
              :disabled="option && item.key !== 0"
            >
              {{ item.name }}
            </el-button>
          </div>
          <el-button
            v-if="false"
            type="text"
            @click="nextPage"
            :disabled="curentTabPage === 3"
          >
            <i class="el-icon-arrow-right el-icon--right"></i>
          </el-button>
        </div>
      </div>
      <div class="contents">
        <!-- 出厂参数 -->
        <tab-basic-config class="contents-item" v-show="activeTab === 0" />
        <tab-factory-param class="contents-item" v-show="activeTab === 1" />
        <tab-onorbit-param class="contents-item" v-show="activeTab === 2" />
        <tab-track-control-param class="contents-item" v-show="activeTab === 3" />
        <tab-tcp-config
          class="contents-item"
          :visible="activeTab === 4"
          :form="form"
          :providerOptions="providerOptions"
        />
        <tab-param-interpretation-rule
          class="contents-item"
          :visible="activeTab === 5"
          :form="form"
          :satelliteId="satelliteId"
        />
        <tab-robot-config
          class="contents-item"
          :robotData="robotData"
          :form="form"
          :visible="activeTab === 6"
        />
      </div>
    </div>
    <div class="details-body-right">
      <el-upload
        drag
        action="https://jsonplaceholder.typicode.com/posts/"
        :multiple="false"
        list-type="picture"
      >
        <img :src="emptySatelliteUrl" />
        <div class="el-upload__text">
          图片拖到此处，或
          <em>点击上传</em>
        </div>
      </el-upload>
    </div>
  </div>
</template>

<script>
import TabFactoryParam from './tabs/TabFactoryParam'
import TabOnorbitParam from './tabs/TabOnorbitParam'
import TabTrackControlParam from './tabs/TabTrackControlParam'
import TabBasicConfig from './tabs/TabBasicConfig'
import TabTcpConfig from './tabs/TabTcpConfig'
import TabParamInterpretationRule from './tabs/TabParamInterpretationRule'
import TabRobotConfig from './tabs/TabRobotConfig'
export default {
  components: {
    TabFactoryParam,
    TabOnorbitParam,
    TabTrackControlParam,
    TabBasicConfig,
    TabTcpConfig,
    TabParamInterpretationRule,
    TabRobotConfig,
  },
  props: {
    stationOptions: {
      type: Array,
      default: () => {
        return []
      },
    },
    option: {
      type: Boolean,
      default: true, // true-新增，false-编辑
    },
    providerOptions: {
      type: Array,
      default: () => {
        return []
      },
    },
    title: {
      type: String,
      default: () => {
        return '卫星信息'
      },
    },
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
    option: {
      type: Boolean,
      default: () => {
        return true
      },
    },
    robotData: {
      type: Array,
      default: () => {
        return []
      },
    },
    loading: {
      type: Boolean,
      default: () => {
        return false
      },
    },
    satelliteId: {
      type: String,
      default: () => {
        return ''
      },
    },
  },
  watch: {
    satelliteId(newValue, oldValue) {
      if (newValue !== oldValue) {
        this.activeTab = 4
      }
    },
  },
  data() {
    return {
      curentTabPage: 0,
      activeTab: 4,
      tabList: [
        // {
        //   name: '基础配置',
        //   key: 0,
        // },
        // {
        //   name: '出厂参数',
        //   key: 1,
        // },
        // {
        //   name: '在轨参数',
        //   key: 2,
        // },
        // {
        //   name: '轨控参数',
        //   key: 3,
        // },
        {
          name: 'TCP配置',
          key: 4,
        },
        {
          name: '参数判读规则',
          key: 5,
        },
        {
          name: '机器人配置',
          key: 6,
        },
      ],
      emptySatelliteUrl: require('images/background/empty_satellite.png'),
    }
  },
  methods: {
    prePage() {
      this.curentTabPage && this.curentTabPage--
    },
    nextPage() {
      if (this.curentTabPage < 3) {
        this.curentTabPage++
      }
    },
    changeTab(key) {
      // 新增状态下，卫星还不存在，只能激活第一个（基础配置）
      if (this.option && key !== 0) {
        return
      }
      this.activeTab = key
    },
  },
}
</script>

<style lang="scss" scoped>
.details-body {
  display: flex;
  align-items: stretch;
  height: 600px;
  .details-body-left {
    width: calc(68% - 2px);
    min-width: 800px;
    margin: 0 10px 0 0;
    border: 1px solid #f0f0f0;
    box-shadow: 1px 1px 2px #ddd;

    .tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 78px;
      margin-top: 11px;
      .tabs-title {
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 320px;
        height: 100%;
        padding-left: 20px;
        div:last-child {
          color: #5c5f62;
        }
      }
      .tabs-btns {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 500px;
        height: 100%;
        .el-button {
          font-size: 18px;
        }
        .is-disabled {
          cursor: not-allowed !important;
        }

        .tabs-btns-visible {
          display: flex;
          justify-content: center;
          width: 360px;
          .el-button {
            color: #999999;
            margin: 0 0 0 -1px;
            border-radius: 0;
            font-size: 12px;
            // 选择ul中的第一个li
            &:nth-child(1) {
              border-top-left-radius: 4px;
              border-bottom-left-radius: 4px;
            }
            &:last-child {
              border-top-right-radius: 4px;
              border-bottom-right-radius: 4px;
            }
          }
          .active-tab {
            font-weight: 600;
            position: relative;
            color: #1890ff;
            border-color: #1890ff;
            z-index: 1;
          }
        }
      }
    }
    .contents {
      height: 480px;
      overflow-y: auto;
      .contents-item {
        height: 100%;
      }
    }
  }
  .details-body-right {
    width: 32%;
    margin: 0 0 0 10px;
    margin-left: 0;
    border: 1px solid #f0f0f0;
    box-shadow: -1px 1px 2px #ddd;
    overflow-y: auto;
    ::v-deep .el-upload {
      width: 100% !important;
      height: 400px;
    }
    ::v-deep .el-upload-dragger {
      position: relative;
      left: 5%;
      top: 2%;
      width: 90% !important;
      height: 400px;
      border: none;
      img {
        position: relative;
        top: 4%;
        width: 80%;
      }
      .el-upload__text {
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
      }
    }
  }
}
</style>
