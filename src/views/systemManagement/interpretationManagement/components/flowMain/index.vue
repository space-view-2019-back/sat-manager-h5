<template>
  <div class="flow-container-main">
    <!-- 2.流程图 -->
    <div class="root-node-wrap" ref="rootNodeWrap">
      <div
        class="flow-editor-node branch"
        :class="{ 'flow-editor-node-move': getCardMoveStatus }"
      >
        <div class="nodes">
          <div class="larkflow-path-startnode">
            <div class="larkflow-path-startnode-text">开始</div>
            <div class="larkflow-path-startnode-bottom-line"></div>
          </div>
          <flow-card
            v-for="(_, index) in cardCount"
            :records="flowMainData"
            :index="index"
            :key="index"
          />
          <div class="larkflow-path-endnode">结束</div>
        </div>
      </div>
    </div>
    <!-- 3.抽屉 -->
    <Application @goFlowHome="goFlowHome" />
    <!-- 4.返回按钮 -->
    <CornerButton
      class="corner-button"
      :icons="['/png/back.png']"
      :click-event-names="['showDialog']"
    />
    <!-- 确认退出对话框 -->
    <el-dialog title="提示" :visible.sync="dialogVisible">
      <span>是否保存当前编辑内容</span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="discardFlow">不保存</el-button>
        <el-button type="primary" @click="saveFlow">保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import UserModel from 'api/sat-basic/UserModel'
import CornerButton from 'components/CornerButton'
import Application from '../application/index.vue'
import { mapState } from 'vuex'
import store from 'store/store'
import storageUtil from 'utils/storageUtil'
import FlowCard from './FlowCard.vue'
import { uniqBy } from 'lodash'
export default {
  components: { Application, CornerButton, FlowCard },
  data() {
    return {
      dialogVisible: false,
      /* 初始状态下flowMainData转字符串 */
      flowMainDataString: '',
    }
  },
  computed: {
    ...mapState({
      satellite: (state) => state.commonState.satellite,
      cardCount: (state) => state.flowManagement.cardCount,
      flowMainData: (state) => state.flowManagement.flowMainData,
      drawerVisible: (state) => state.flowManagement.drawerVisible,
      userId: (state) => state.user.id,
      /* 避免抽屉打开时，遮挡住卡片 */
      getCardMoveStatus() {
        if (this.drawerVisible && this.$refs.rootNodeWrap) {
          let cardRightWidth = (this.$refs.rootNodeWrap.offsetWidth - 310) / 2
          if (cardRightWidth < 620 && this.drawerVisible) {
            return true
          }
        }
      },
    }),
  },
  created() {
    this.getAllUserInfos()
  },
  mounted() {
    this.flowMainDataString = JSON.stringify(this.flowMainData)
  },
  methods: {
    /**
     * 前往判读管理主界面
     */
    goFlowHome() {
      this.$emit('goTemplate')
    },
    /**
     * 显示是否保存判读对话框
     */
    showDialog() {
      let newFlowMainDataString = JSON.stringify(this.flowMainData)
      /* 如果没有修改，不提示是否保存，直接退出 */
      if (this.flowMainDataString === newFlowMainDataString) {
        this.$emit('goTemplate')
        return
      }
      this.dialogVisible = true
    },
    /**
     * 不保存内容
     */
    discardFlow() {
      this.dialogVisible = false
      this.$emit('goTemplate')
    },
    /**
     * 保存编辑内容
     */
    saveFlow() {
      this.dialogVisible = false
      let flow = storageUtil.getLocalStorage('flow') || {}
      flow[this.userId] = this.flowMainData
      storageUtil.setLocalStorage('flow', flow)
      store.commit('flowManagement/SET_HAS_FLOW_DATA_DRAFT', true)
      this.$emit('goTemplate')
      this.$message.success('保存成功！')
    },
    /**
     * 获取所有的用户信息
     */
    async getAllUserInfos() {
      let params = {
        size: 5000,
        current: 1,
        satelliteId: this.satellite.id
      }
      let promise = await UserModel.getSendDirectlyUser(params)
      if (!promise.data.status) return
      let userOptions = (promise.data.info || []).map((e) => {
        return {
          label: e.nickname,
          value: e.mobile,
        }
      })
      store.commit('flowManagement/SET_USER_OPTIONS', uniqBy(userOptions, 'value'))
    },
  },
}
</script>
<style lang="scss">
.flow-container-main {
  /* 返回到模板页面 */
  .corner-button {
    position: fixed;
    right: 15px;
    bottom: 10px;
    z-index: 999;
  }
  background-color: #f5f6f7;
  /* 设置滚动条的样式 */
  &::-webkit-scrollbar {
    width: 12px;
    height: 12px;
    background-color: #f5f5f5;
    display: unset !important;
  }
  /* 滚动槽 */
  &::-webkit-scrollbar-track {
    border-radius: 5px;
  }
  /* 滚动条滑块 */
  &::-webkit-scrollbar-thumb {
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.1);
  }
  .el-dialog {
    margin-top: 40vh !important;
    transform: translateY(-50%);
    width: 30%;
    max-width: 500px;
    .el-dialog__body {
      padding: 10px 20px;
    }
  }
  .root-node-wrap {
    display: flex;
    padding: 30px 0;
    .flow-editor-node-move {
      margin-left: calc(100% - 1000px) !important;
    }
    .flow-editor-node {
      margin: 0 auto;
      div {
        box-sizing: border-box;
      }
      &.branch {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        padding: 0 50px;
        min-height: 100%;
      }

      .nodes {
        display: flex;
        flex-direction: column;
        align-items: center;
        .larkflow-path-startnode {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: 20px;
          height: 78px;
          width: 310px;
          position: relative;
          text-align: center;
          .larkflow-path-startnode-text {
            width: 100px;
            box-sizing: border-box;
            height: 37px;
            line-height: 35px;
            text-align: center;
            border-radius: 4px;
            border: solid 1px #8f959e;
            color: #666;
            font-size: 14px;
          }
          .larkflow-path-startnode-bottom-line {
            flex: 1;
            width: 2px;
            background-color: #c2c5cc;
          }
        }
        .larkflow-path-endnode {
          width: 100px;
          box-sizing: border-box;
          height: 37px;
          line-height: 35px;
          text-align: center;
          border-radius: 4px;
          border: solid 1px #8f959e;
          color: #666;
          font-size: 14px;
          position: relative;
        }
      }

      .flow-editor-node {
        margin: 0 auto;
        .bottom-line-mask,
        .top-line-mask {
          display: block;
          position: absolute;
          width: 50%;
          height: 2px;
          background-color: #f5f6f7;
        }

        &.approval {
          height: 218px;
          width: 310px;
          position: relative;
          .flow-editor-node-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 310px;
            z-index: 2;
            background-color: #5b91fe;
            .larkflow-steps-empty-card {
              width: 310px;
              height: 158px;
              border-radius: 8px;
              background-color: #ffffff;
              padding: 16px;
              padding-top: 12px;
              position: relative;
              border: 1px solid white;
              transition: all 0.3s;
              cursor: pointer;
              .larkflow-steps-empty-card-title {
                height: 20px;
                line-height: 20px;
                font-size: 14px;
                color: #1f2329;
                margin-bottom: 12px;
              }
            }
            .larkflow-steps-empty-card-area {
              width: 276px;
              height: 98px;
              display: flex;
              justify-content: center;
              align-items: center;
              border: 1px dotted #8b8b8b;
              border-radius: 5px;
              .el-button {
                border: 5px solid #d6e4ff !important;
              }
              .el-icon-plus {
                font-size: 20px !important;
              }
            }
          }

          .bottom-v-line {
            height: 218px;
            position: absolute;
            bottom: 0;
            left: 154px;
            width: 2px;
            background-color: #c2c5cc;
          }
        }

        &.route {
          display: flex;
          flex-direction: column;

          > .branches {
            display: flex;
            justify-content: center;
          }

          > .top-h-line {
            height: 2px;
            background-color: #c2c5cc;
            margin-top: 13px;
            margin-bottom: -15px;
          }

          > .bottom-h-line {
            height: 2px;
            background-color: #c2c5cc;
          }

          > .bottom-v-line {
            height: 60px;
            width: 2px;
            background-color: #c2c5cc;
            align-self: center;
          }

          .add-branch {
            align-self: center;
            margin-bottom: 16px;
            z-index: 1;
          }

          .flow-editor-node.branch:first-child > .top-line-mask {
            top: -31px;
            left: 0;
          }

          .flow-editor-node.branch:last-child > .top-line-mask {
            top: -31px;
            right: 0;
          }

          .flow-editor-node.branch:first-child > .bottom-line-mask {
            bottom: -2px;
            left: 0;
          }

          .flow-editor-node.branch:last-child > .bottom-line-mask {
            bottom: -2px;
            right: 0;
          }

          .flow-editor-node.branch > .bottom-v-line {
            display: block;
            width: 2px;
            background-color: #c2c5cc;
            flex-grow: 1;
          }
        }

        &.condition {
          position: relative;
          width: 310px;
          height: 170px;

          .flow-editor-node-container {
            position: absolute;
            top: 0;
            left: 0;
            width: 310px;
            z-index: 2;

            background: #fff;

            .node-condition {
              width: 310px;
              height: 100px;
              position: relative;

              .larkflow-filter-container {
                box-sizing: border-box;
                padding: 20px 34px 20px 16px;
                border-radius: 8px;
                border: 1px solid transparent;
                box-shadow: 0 4px 16px 0 rgba(31, 35, 41, 0.1);
                background-color: #ffffff;
                cursor: pointer;
                transition: border-color 0.3s;
              }

              .node-condition-con {
                height: 60px;
                font-size: 14px;
                line-height: 20px;
                color: #1f2329;
                overflow: hidden;
              }

              .node-condition-con-empty {
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                .node-condition-con-empty-btn {
                  margin-top: 8px;
                }
              }
            }
          }

          .bottom-v-line {
            height: 160px;
            position: absolute;
            bottom: 0;
            left: 154px;
            width: 2px;
            background-color: #c2c5cc;
          }
        }

        &.branch {
          & > .top-v-line {
            display: block;
            position: absolute;
            top: -31px;
            left: calc(50% - 1px);
            width: 2px;
            height: 31px;
            background-color: #c2c5cc;
          }

          :first-child > .bottom-line-mask {
            bottom: -2px;
            left: 0;
          }

          :first-child > .top-line-mask {
            top: -31px;
            left: 0;
          }
        }
      }

      .flow-editor-node-container {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 200px;
        border-radius: 8px;
      }
    }
  }
}
</style>
