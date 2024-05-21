<script>
import ElScrollbar from 'element-ui/packages/scrollbar'
import CascaderNode from './cascader-node.vue'
import Locale from 'element-ui/src/mixins/locale'
import { generateId } from 'element-ui/src/utils/util'

export default {
  name: 'ElCascaderMenu',

  mixins: [Locale],

  inject: ['panel'],

  components: {
    ElScrollbar,
    CascaderNode,
  },

  props: {
    nodes: {
      type: Array,
      required: true,
    },
    index: Number,
  },

  data() {
    return {
      activeNode: null,
      hoverTimer: null,
      id: generateId(),
    }
  },

  computed: {
    isEmpty() {
      return !this.nodes.length
    },
    menuId() {
      return `cascader-menu-${this.id}-${this.index}`
    },
  },

  methods: {
    getClass(num1, num2) {
      if (num1 === num2) {
        return 'all'
      } else if (num1 === 0) {
        return 'none'
      } else {
        return 'part'
      }
    },
    getRatio() {
      const num1 = this.panel.checkedValue?.length || 0
      const num2 = this.getAllLeafCount(this.nodes)
      return [num1, num2]
    },
    getRatio2() {
      if (this.index === 0) {
        return [0, 0]
      }
      const num1 = this.nodes.filter((e) => e.checked).length
      const num2 = this.nodes.length
      return [num1, num2]
    },
    getActivePath() {
      if (this.index === 0) return
      const { activePath } = this.panel
      return activePath[this.index - 1].label
    },
    getAllLeafCount(options) {
      // 递归函数，用于遍历节点
      function traverse(node) {
        // 基本情况：如果节点没有子节点，那么它是一个叶子节点
        if (!node.children || node.children.length === 0) {
          return 1 // 叶子节点，计数为1
        }
        // 递归情况：节点有子节点，遍历它们
        return node.children.reduce((sum, child) => sum + traverse(child), 0)
      }

      // 从根节点开始遍历
      return options.reduce((sum, option) => sum + traverse(option), 0)
    },
    handleExpand(e) {
      this.activeNode = e.target
    },
    handleMouseMove(e) {
      const { activeNode, hoverTimer } = this
      const { hoverZone } = this.$refs

      if (!activeNode || !hoverZone) return

      if (activeNode.contains(e.target)) {
        clearTimeout(hoverTimer)

        const { left } = this.$el.getBoundingClientRect()
        const startX = e.clientX - left
        const { offsetWidth, offsetHeight } = this.$el
        const top = activeNode.offsetTop
        const bottom = top + activeNode.offsetHeight

        hoverZone.innerHTML = `
          <path style="pointer-events: auto;" fill="transparent" d="M${startX} ${top} L${offsetWidth} 0 V${top} Z" />
          <path style="pointer-events: auto;" fill="transparent" d="M${startX} ${bottom} L${offsetWidth} ${offsetHeight} V${bottom} Z" />
        `
      } else if (!hoverTimer) {
        this.hoverTimer = setTimeout(
          this.clearHoverZone,
          this.panel.config.hoverThreshold
        )
      }
    },
    clearHoverZone() {
      const { hoverZone } = this.$refs
      if (!hoverZone) return
      hoverZone.innerHTML = ''
    },

    renderEmptyText(h) {
      return (
        <div class="el-cascader-menu__empty-text">{this.t('el.cascader.noData')}</div>
      )
    },
    renderNodeList(h) {
      const { menuId, getRatio, getRatio2, getActivePath, getClass } = this
      const { isHoverMenu } = this.panel
      const events = { on: {} }

      if (isHoverMenu) {
        events.on.expand = this.handleExpand
      }

      const nodes = this.nodes.map((node, index) => {
        const { hasChildren } = node
        return (
          <cascader-node
            key={node.uid}
            node={node}
            node-id={`${menuId}-${index}`}
            aria-haspopup={hasChildren}
            aria-owns={hasChildren ? menuId : null}
            {...events}
          ></cascader-node>
        )
      })
      const { multiple } = this.panel

      let titleNode = ''
      if (this.index === 0) {
        const [num1, num2] = getRatio()
        titleNode = (
          <div class={['title-node', getClass(num1, num2)]}>
            <span>全部</span>
            <span>
              {num1}/{num2}
            </span>
          </div>
        )
      } else {
        const [num1, num2] = getRatio2()
        titleNode = (
          <div class={['title-node', getClass(num1, num2)]}>
            <span>{getActivePath()}</span>
            <span>
              {num1}/{num2}
            </span>
          </div>
        )
      }
      const nodeList = [
        ...nodes,
        isHoverMenu ? (
          <svg ref="hoverZone" class="el-cascader-menu__hover-zone"></svg>
        ) : null,
      ]
      if (multiple) {
        return [titleNode, ...nodeList]
      } else {
        return [...nodeList]
      }
    },
  },

  render(h) {
    const { isEmpty, menuId } = this
    const events = { nativeOn: {} }

    // optimize hover to expand experience (#8010)
    if (this.panel.isHoverMenu) {
      events.nativeOn.mousemove = this.handleMouseMove
      // events.nativeOn.mouseleave = this.clearHoverZone;
    }

    return (
      <el-scrollbar
        tag="ul"
        role="menu"
        id={menuId}
        class="el-cascader-menu"
        wrap-class="el-cascader-menu__wrap"
        view-class={{
          'el-cascader-menu__list': true,
          'is-empty': isEmpty,
        }}
        {...events}
      >
        {isEmpty ? this.renderEmptyText(h) : this.renderNodeList(h)}
      </el-scrollbar>
    )
  },
}
</script>
