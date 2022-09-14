<template>
  <div class="flow-container">
    <!-- 1.流程图 -->
    <div class="root-node-wrap">
      <div class="flow-editor-node branch">
        <div class="nodes">
          <div class="larkflow-path-startnode">
            <div class="larkflow-path-startnode-text">开始</div>
            <div class="larkflow-path-startnode-bottom-line"></div>
          </div>
          <flow-editor-node
            v-for="item in faultInsConfig"
            :data="item"
            :key="item.stepId"
          ></flow-editor-node>
          <div class="larkflow-path-endnode">结束</div>
        </div>
      </div>
    </div>
    <!-- 2.抽屉 -->
    <application-fault />
  </div>
</template>
<script>
import FlowEditorNode from './FlowEditorNode.vue'
import applicationFault from '../applicationFault'
import { createInstruction, createGroup, createBranch } from '../data/basicData'

export default {
  components: { FlowEditorNode, applicationFault },
  props: {
    faultInsConfig: Array,
  },
  data() {
    return {}
  },
  created() {
    /* 第一个子元素不允许删除，添加isFirstCard字段标记 */
    this.faultInsConfig[0].isFirstCard = true
  },
  methods: {
    /**
     * 添加分支
     */
    addBranch(item) {
      let newBranch = createBranch()
      newBranch.parentId = item.parentId
      for (let i = 0; i < this.faultInsConfig.length; i++) {
        const element = this.faultInsConfig[i]
        if (element.fakeId === item.fakeId) {
          this.faultInsConfig.splice(i + 1, 0, newBranch)
          break
        }
      }
    },
    /**
     * 添加同级分支
     */
    addSiblingBranch(item) {
      let newGroup = createGroup()
      newGroup.parentId = item.fakeId
      item.children.push(newGroup)
    },
    /**
     * 删除分支
     */
    delBranch(group) {
      for (let i = 0; i < this.faultInsConfig.length; i++) {
        let element = this.faultInsConfig[i]
        if (element.fakeId === group.parentId) {
          if (element.children.length < 3) {
            /* 如果当前分支只有2个group,则清除节点 */
            this.faultInsConfig.splice(i, 1)
          } else {
            /* 如果当前分支只有3个及以上group,则清除当前group */
            for (let j = 0; j < element.children.length; j++) {
              const e = element.children[j]
              if (e.fakeId === group.fakeId) {
                element.children.splice(j, 1)
              }
            }
          }
        }
      }
    },
    /**
     * 添加操作
     */
    addCard(item) {
      const newIns = createInstruction()
      newIns.parentId = item.parentId
      let tree = this.faultInsConfig
      this.addInstructionAction(tree, item, newIns)
    },
    addInstructionAction(tree, item, newIns) {
      let size = tree.length
      for (let i = 0; i < size; i++) {
        let element = tree[i]
        if (element.fakeId === item.fakeId) {
          if (item.type === 'instruction' || item.type === 'branch') {
            /* 如果是操作下加操作 */
            tree.splice(i + 1, 0, newIns)
          } else if (item.type === 'group') {
            /* 如果是条件下加操作 */
            element.children.unshift(newIns)
          }
          break
        } else if (element.children.length) {
          this.addInstructionAction(element.children, item, newIns)
        }
      }
    },
    /**
     * 删除操作
     */
    delCard(item) {
      let tree = this.faultInsConfig
      this.delInstructionAction(tree, item)
    },
    delInstructionAction(tree, item) {
      let size = tree.length
      for (let i = 0; i < size; i++) {
        let element = tree[i]
        if (element.fakeId === item.fakeId) {
          tree.splice(i, 1)
          break
        } else if (element.children.length) {
          this.delInstructionAction(element.children, item)
        }
      }
    },
  },
  mounted() {
    this.$EventBus.$on('addSiblingBranch', (item) => {
      this.addSiblingBranch(item)
    })
    this.$EventBus.$on('addBranch', (item) => {
      this.addBranch(item)
    })
    this.$EventBus.$on('delBranch', (item) => {
      this.delBranch(item)
    })
    this.$EventBus.$on('addCard', (item) => {
      this.addCard(item)
    })
    this.$EventBus.$on('delCard', (item) => {
      this.delCard(item)
    })
  },
  beforeDestroy() {
    this.$EventBus.$off('addSiblingBranch')
    this.$EventBus.$off('addBranch')
    this.$EventBus.$off('delBranch')
    this.$EventBus.$off('addCard')
    this.$EventBus.$off('delCard')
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
              padding-top: 22px;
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
    }
  }
}
</style>
