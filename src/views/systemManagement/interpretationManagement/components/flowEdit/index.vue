<template>
  <div class="flow-container">
    <!-- 1.重置和保存 -->
    <div class="flow-btns" :style="{ top: isExpand * height + 120 + 'px' }">
      <el-button class="reset-flow">重置</el-button>
      <el-button class="save-flow" type="primary">保存</el-button>
    </div>
    <!-- 2.流程图 -->
    <div class="root-node-wrap">
      <div class="flow-editor-node branch">
        <div class="nodes">
          <div class="larkflow-path-startnode">
            <div class="larkflow-path-startnode-text">开始</div>
            <div class="larkflow-path-startnode-bottom-line"></div>
          </div>
          <flow-editor-node
            v-for="item in records"
            :data="item"
            :key="item.stepId"
          ></flow-editor-node>
          <div class="larkflow-path-endnode">结束</div>
        </div>
      </div>
    </div>
    <!-- 3.抽屉 -->
    <Application />
    <!-- 4.返回按钮 -->
    <CornerButton
      class="corner-button"
      :icons="['/png/back.png']"
      :click-event-names="['goTemplate']"
    />
  </div>
</template>
<script>
import CornerButton from 'components/CornerButton'
import FlowEditorNode from './FlowEditorNode.vue'
import Application from '../application/index.vue'
import { mapState } from 'vuex'

export default {
  components: { FlowEditorNode, Application, CornerButton },
  mixins: [],
  props: {},
  props: {
    isExpand: {
      type: Boolean,
      default: false,
    },
    height: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      records: [],
    }
  },
  computed: {
    ...mapState({
      interpretationType: (state) => state.flowManagement.interpretationType,
      instructionData: (state) => state.flowManagement.instructionData,
      interpretationData: (state) => state.flowManagement.interpretationData,
    }),
  },
  watch: {
    interpretationType: {
      handler: function (newValue) {
        if (newValue === 1) {
          /* 指令判读 */
          this.records = this.instructionData
        } else {
          this.records = this.interpretationData
        }
      },
      immediate: true,
    },
    instructionData: {
      handler: function () {
        if (this.interpretationType === 1) {
          this.records = this.instructionData
        } else {
          this.records = this.interpretationData
        }
      },
      deep: true,
    },
  },
  methods: {
    goTemplate() {
      this.$emit('goTemplate')
    },
    /**
     * 添加操作
     */
    addCard(id) {
      console.log(this.records.items)
      this.records.items.find((e, i) => {
        if (e.stepId === id) {
          this.records.items.splice(i + 1, 0, this.createNewCard())
          return true
        }
      })
    },
    /**
     * 删除操作
     */
    delCard(id) {
      this.records.items.find((e, i) => {
        if (e.stepId === id) {
          this.records.items.splice(i, 1)
          return true
        }
      })
    },
    /**
     * 生成新操作
     */
    createNewCard() {
      const newCard = {
        behavior: {
          behaviorId: this.$fun.getSnowFlakeId(),
          behaviorName: '',
          behaviors: [],
        },
        group: {
          groupDescription: '',
          groupIcon:
            'http://sf1-ttcdn-tos.pstatp.com/obj/appbuilder/icon/lark_flow_message.png',
          groupId: '6909068912944562122',
          groupName: '',
          groupNumber: 0,
          groupTheme: '#3370ff',
          groupType: 3,
        },
        stepId: this.$fun.getSnowFlakeId(),
        type: 'card',
      }
      return newCard
    },
    deleteByType(item, id) {
      let type = item.type
      if (type === 'card') {
        this.findByCard(item, id)
      } else if (type == 'filter') {
        this.findByFilter(item, id)
      } else if (type == 'route') {
        this.findByRoute(item, id)
      } else if (this.data instanceof Array) {
        this.findByBranch(item, id)
      }
    },
    findByCard(item, id) {
      // console.log(item, id)
      this.deleteByType(item, id)
    },
    findByFilter(item, id) {
      // console.log(item, id)
      this.deleteByType(item, id)
    },
    findByRoute(item, id) {
      // console.log(item, id)
      this.deleteByType(item, id)
    },
    findByBranch(item, id) {
      // console.log(item, id)
      this.deleteByType(item, id)
    },
  },
  created() {
    console.log(this.records)
  },
  mounted() {
    this.$EventBus.$on('delBranch', (id) => {
      this.delBranch(id)
    })
    this.$EventBus.$on('addCard', (id) => {
      this.addCard(id)
    })
    this.$EventBus.$on('delCard', (id) => {
      this.delCard(id)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('delBranch')
  },
}
</script>
<style lang="scss">
.flow-container {
  /* 重置和保存 */
  .flow-btns {
    position: fixed;
    left: 230px;
    z-index: 999;
  }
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
  .root-node-wrap {
    display: flex;
    padding-top: 30px;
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

      .larkflow-steps-bizname {
        margin-bottom: 48px;
        display: flex;
        justify-content: center;
      }

      .larkflow-steps-flowname {
        display: flex;
        width: 280px;
        height: 48px;
        box-sizing: content-box;
        line-height: 20px;
        padding: 12px;
        padding-left: 16px;
        border-radius: 8px;
        border: solid 1px #dee0e3;
        background-color: #ffffff;
        height: 20px;
        font-size: 14px;
        color: #3e4759;
        cursor: pointer;
        transition: 0.3s border-color;
      }

      .flow-editor-node {
        margin: 0 auto;

        .add-node-btn {
          font-size: 27px;
          color: #3370ff;
          border-radius: 50%;
          background-color: #fff;
          cursor: pointer;
        }

        .bottom-line-mask,
        .top-line-mask {
          display: block;
          position: absolute;
          width: 50%;
          height: 2px;
          background-color: #f5f6f7;
        }

        // .bottom-v-line {
        //   position: absolute;
        //   bottom: 0;
        //   left: 154px;
        //   width: 2px;
        //   background-color: #c2c5cc;
        // }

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
              .guanbi {
                color: #646a73;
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

          .add-node-btn {
            position: absolute;
            bottom: 17px;
            left: 141px;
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

          > .add-node-btn {
            margin-top: -43px;
            margin-bottom: 15px;
            align-self: center;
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

              .filter-close {
                width: 14px;
                height: 14px;
                font-size: 18px;
                line-height: 13px;
                cursor: pointer;
                position: absolute;
                right: 16px;
                top: 16px;
                color: #646a73;
                transition: 0.3s opacity;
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

          .add-node-btn {
            position: absolute;
            bottom: 17px;
            left: 141px;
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
        .guanbi {
          width: 14px;
          height: 14px;
          font-size: 13px;
          line-height: 13px;
          cursor: pointer;
          position: absolute;
          right: 16px;
          top: 16px;
          color: #ffffff;
          transition: 0.3s opacity;
          .el-icon-close {
            font-size: 18px;
          }
        }
      }

      .node-card {
        width: 310px;
        height: 158px;
        border-radius: 8px;
        box-shadow: 0 5px 20px 0 rgba(#000, 0.04);
        position: relative;

        .steps-ui-card-head {
          padding: 16px;
          height: 79px;
          box-sizing: border-box;
          display: flex;

          .steps-ui-card-head-img-wrap {
            width: 50px;
            height: 50px;
            border-radius: 4px;
            background-color: white;
            display: flex;
            justify-content: center;
            align-items: center;

            img {
              width: 44px;
              height: 44px;
              border-radius: 4px;
            }
          }

          .h3 {
            height: 50px;
            line-height: 50px;
            padding-left: 12px;
            font-size: 18px;
            font-weight: 500;
            color: #ffffff;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }

        .sel-wrap-uicard {
          background: rgba(0, 0, 0, 0.04);
          height: 79px;
          box-sizing: border-box;
          border-radius: 0 0 8px 8px;
          display: flex;
          justify-content: center;
          align-items: center;
          .sel-wrap-uicard-sel {
            display: flex;
            align-items: center;

            width: 278px;
            height: 44px;
            padding: 11px;
            border-radius: 4px;
            background-color: #ffffff;
            cursor: pointer;
            border: 1px solid white;
            transition: all 0.3s;

            .Action {
              color: #646a73;
              width: 21px;
              font-size: 24px;
            }

            .text {
              flex: 1;
              padding-left: 14px;
              font-size: 14px;
              color: #1f2329;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
            }

            .rightarrow {
              color: #646a73;
              width: 14px;
              font-size: 16px;
            }
          }
        }
      }
    }
  }
}
</style>
