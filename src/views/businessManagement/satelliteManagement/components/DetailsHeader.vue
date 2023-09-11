<template>
  <div class="details-header">
    <div class="header-top">
      <div class="satellite-details">
        <div class="satellite-details-title">{{ form.cnName || '新建卫星' }}</div>
        <div class="satellite-details-desc" v-if="!option">
          {{ form.description || '无' }}
        </div>
      </div>
      <el-button @click="$emit('backToList')" plain>
        返回列表
        <i class="el-icon-arrow-right el-icon--right"></i>
      </el-button>
    </div>
    <div class="header-bottom">
      <ul>
        <li v-for="(item, index) in list" :key="index">
          <div class="icon-wrapper">
            <svg class="icon" aria-hidden="true">
              <use :xlink:href="item.icon" />
            </svg>
          </div>
          <div class="content">
            <div class="content-position">{{ item.position }}</div>
            <div class="content-description">{{ item.description }}</div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    option: {
      type: Boolean,
      default: false, // true为新增，false为编辑
    },
    form: {
      type: Object,
      default: () => {
        return {}
      },
    },
    isAddOrEdit: {
      type: Boolean,
      default: false,
    },
    satelliteId: {
      type: String,
      default: () => {
        return ''
      },
    },
    userMaps: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  watch: {
    form: {
      handler(newValue) {
        if (newValue) {
          this.list[0].description = this.userMaps[newValue.chiefDesigner] || '未设置'
          this.list[1].description = this.userMaps[newValue.operationsManager] || '未设置'
          this.list[2].description = this.getYearDiff(newValue.launchTime)
          this.list[3].description = newValue.lifeYear
            ? `${newValue.lifeYear}年`
            : '未设置'
          this.list[4].description = newValue.launchTime
        }
      },
    },
  },
  data() {
    return {
      list: [
        {
          icon: '#iconyonghu-xianxing',
          position: '主任设计师',
          description: '',
        },
        {
          icon: '#iconyonghu-xianxing',
          position: '运管负责人',
          description: '',
        },
        {
          icon: '#iconlishi',
          position: '在轨时长',
          description: '',
        },
        {
          icon: '#iconyibiaopan',
          position: '卫星寿命',
          description: '',
        },
        {
          icon: '#iconshichang',
          position: '发射时间（BJT）',
          description: '',
        },
      ],
    }
  },
  methods: {
    getYearDiff(launchTime) {
      if (!launchTime) return ''
      const now = new Date() // 获取当前时间
      const targetDate = new Date(launchTime) // 指定时间
      const formattedYearDiff = (now - targetDate) / (1000 * 60 * 60 * 24 * 365.25)
      return formattedYearDiff.toFixed(2) + '年'
    },
  },
}
</script>

<style lang="scss" scoped>
.details-header {
  padding: 8px 10px;
  box-shadow: 0 1px 2px #ddd;
  .header-top {
    display: flex;
    margin: 0 42px;
    border-bottom: 1px solid #d6d6d6;
    margin-top: 12px;
    .satellite-details {
      margin-right: 12px;
      width: calc(100% - 130px);
      .satellite-details-title {
        height: 24px;
        font-size: 14px;
        color: #000000;
        font-weight: 700;
        font-family: '黑体';
      }
      .satellite-details-desc-form {
        display: flex;
        align-items: center;
        font-size: 14px;
        color: #5c5f62;
        height: 48px;
        overflow: auto;
        span {
          min-width: 80px;
        }
      }
      .satellite-details-desc {
        font-size: 14px;
        color: #5c5f62;
        height: 48px;
        overflow: auto;
        span {
          min-width: 80px;
        }
      }
    }
    .el-button {
      color: #1890ff !important;
      background-color: #e6f7ff;
      height: 42px;
      width: 140px;
      border: none !important;
      margin-bottom: 8px;
      border-radius: 10px;
      .el-icon--right {
        font-weight: 600;
      }
    }
  }
  .header-bottom ul {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 84px;
    padding: 0 42px;
    li {
      display: flex;
      height: 65px;
      .icon-wrapper {
        position: relative;
        width: 63px;
        height: 63px;
        border: 1px solid #1890ff;
        border-radius: 50%;
        background-color: #e6f7ff;
        .icon {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          font-size: 16px;
          color: #1890ff;
        }
      }

      .content {
        display: inline-flex;
        flex-direction: column;
        justify-content: space-around;
        margin-left: 18px;
        .content-position {
          color: #5c5f62;
        }
        .content-description {
          color: #000;
          font-weight: 600;
        }
      }
    }
  }
}
</style>
