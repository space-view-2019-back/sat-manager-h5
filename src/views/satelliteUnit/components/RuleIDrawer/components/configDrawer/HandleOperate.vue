<template>
  <div>
    <div class="title">执行操作</div>
    <div class="title-desc">
      操作为规则被触发时，想要执行的动作，例如修改事项的状态等等。
    </div>
    <el-form
      :model="ruleForm"
      :rules="rules"
      ref="ruleForm"
      label-width="114px"
      label-position="left"
      size="small"
    >
      <!-- 钉钉报警 -->
      <div class="card-item">
        <el-form-item label-width="4px">
          <div class="title-form-item">
            <span class="title">钉钉报警</span>
            <el-switch
              v-model="ruleForm.dingHandleConfig.open"
              :disabled="true"
            ></el-switch>
          </div>
        </el-form-item>
        <!-- <el-form-item label="消息内容" prop="dingHandleConfig.message">
          <el-input
            type="textarea"
            v-model="ruleForm.dingHandleConfig.message"
            placeholder="请输入消息内容"
            :readonly="readonly"
            clearable
          ></el-input>
        </el-form-item> -->
        <el-form-item label="通知人员" prop="dingHandleConfig.personList">
          <el-select
            v-model="ruleForm.dingHandleConfig.personList"
            placeholder="请选择通知人员"
            multiple
            filterable
            clearable
            :disabled="true"
          >
            <el-option
              v-for="item in userList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
      </div>
      <!-- 暂停队列, 只有故障预案才显示 -->
      <div class="card-item" v-if="activeTab === '故障预案'">
        <div class="title-form-item">
          <span class="title">暂停队列</span>
          <el-switch v-model="ruleForm.isPauseQueue" :disabled="true"></el-switch>
        </div>
      </div>
      <!-- 暂停队列, 只有故障预案才显示 -->
      <div class="card-item" v-if="activeTab === '故障预案'">
        <div class="title-form-item">
          <span class="title">自动处置</span>
          <el-switch v-model="ruleForm.config.open" :disabled="true"></el-switch>
        </div>
        <div class="config-item">
          <div class="config-item-label">处置指令配置</div>
          <el-button  :disabled="true" type="primary" size="small" @click="innerDrawer = true">
            配置
          </el-button>
          <!-- 配置嵌套的drawer -->
          <el-drawer
            :append-to-body="true"
            :visible.sync="innerDrawer"
            :wrapperClosable="false"
            :close-on-press-escape="false"
            :destroy-on-close="true"
            :show-close="false"
            custom-class="instruction-config-inner-drawer"
          >
            <template #title>
              <div class="title-container">
                <div class="title-left">
                  <el-button
                    icon="el-icon-back"
                    type="text"
                    size="small"
                    @click="cancelConfig"
                  ></el-button>
                  <span class="title-text">参数配置规则</span>
                </div>
                <div class="title-right">
                  <el-button type="primary" size="small" @click="confirmConfig">
                    保存
                  </el-button>
                </div>
              </div>
            </template>
            <div class="instruction-config-content">
              <flowMainFault :faultInsConfig="faultInsConfig" />
            </div>
          </el-drawer>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script>
import store from 'store/store'
import { mapState } from 'vuex'
import { cloneDeep } from 'lodash'
import flowMainFault from '../flowMainFault/index.vue'

export default {
  components: {
    flowMainFault,
  },
  props: {
    judge: {
      type: Object,
      default: () => {
        return {}
      },
    },
    label: String,
  },
  data() {
    return {
      ruleForm: {
        queueOperate: null, // 队列操作
        autoHandle: false, // 是否启动故障
        dingHandleConfig: {
          open: true,
          message: '1',
          personList: '',
        },
      },
      rules: {
        message: [{ required: true, message: '请输入消息内容', trigger: 'blur' }],
        persons: [{ required: true, message: '请选择通知人员', trigger: 'change' }],
      },
      isAlarm: false,
      isPauseQueue: false,
      innerDrawer: false,
      faultInsConfig: [],
      faultInsConfigBackup: [],
    }
  },
  created() {
    if (this.activeTab === '故障预案') {
      // this.ruleForm = this.judge.handleConfig
      // this.faultInsConfig = [] || this.mockData.condition.operate.config.content
      // this.faultInsConfigBackup = cloneDeep(this.faultInsConfig)
    } else {
      this.ruleForm = this.judge.handleConfig
    }
  },
  computed: {
    ...mapState({
      activeTab: (state) => state.faultManagement.activeTab,
      userList: (state) => state.faultManagement.userList,
      readonly: (state) => state.faultManagement.readonly,
    }),
  },
  methods: {
    updateVuexData(config) {
      let mockData = this.$store.state.faultManagement.mockData
      mockData.condition.operate.config.content = config
      this.faultInsConfig = config
    },
    /**
     * 取消配置, 将备份旧数据替换新数据
     */
    cancelConfig() {
      this.updateVuexData(cloneDeep(this.faultInsConfigBackup))
      this.innerDrawer = false
    },
    /**
     * 故障指令配置确认
     */
    confirmConfig() {
      this.faultInsConfigBackup = cloneDeep(this.faultInsConfig)
      this.innerDrawer = false
    },
  },
}
</script>

<style lang="scss" scoped>
.title {
  font-size: 16px;
  font-weight: 600;
  font-family: '黑体';
  color: #202d40;
}
.title-desc {
  color: #898989;
  font-size: 14px;
  margin-bottom: 24px;
}
.card-item {
  padding: 12px;
  margin-bottom: 10px;
  border-radius: 11px;
  background-color: #f5f7fa;
  .title-form-item {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .title {
      font-size: 14px;
      font-weight: 700;
      font-family: 'SimHei', '黑体', sans-serif;
    }
  }
  .el-form-item {
    ::v-deep .el-form-item__label {
      &::before {
        content: '';
      }
      &::after {
        position: relative;
        left: 2px;
        top: 2px;
        content: '*';
        color: #f56c6c;
      }
    }
  }
  .el-select {
    width: 100%;
  }
  .config-item {
    display: flex;
    align-items: center;
    .config-item-label {
      width: 114px;
      &::after {
        position: relative;
        left: 2px;
        top: 2px;
        content: '*';
        color: #f56c6c;
      }
    }
    .el-button {
      padding: {
        left: 24px;
        right: 24px;
      }
    }
  }
}
</style>

<style lang="scss">
.instruction-config-inner-drawer {
  width: calc(100% - 210px) !important;
  .el-drawer__header {
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 12px;
    color: #626262;
    .title-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 8px;
      border-bottom: 1px solid #e4e7ed;
      .title-left {
        display: flex;
        align-items: center;
        .el-button {
          width: 24px;
          height: 24px;
          margin-bottom: 2px;
          border-radius: 50%;
          box-shadow: 0px 1px 1px #999;
          .el-icon-back {
            position: relative;
            top: -3px;
          }
        }
        .title-text {
          margin-left: 12px;
          height: 24px;
        }
      }
      .title-right .el-button {
        width: 62px;
      }
    }
  }
  .instruction-config-content {
    height: calc(100% - 12px);
    width: calc(100% - 40px);
    margin-left: 20px;
    background-color: #f5f6f7;
    overflow: scroll;
    position: relative;
    scroll-behavior: smooth;
    &::-webkit-scrollbar {
      width: 8px;
      height: 8px;
      background-color: #f5f5f5;
      display: unset !important;
    }
    /* 滚动槽 */
    &::-webkit-scrollbar-track {
      border-radius: 4px;
    }
    /* 滚动条滑块 */
    &::-webkit-scrollbar-thumb {
      cursor: pointer;
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.1);
    }
  }
}
</style>
