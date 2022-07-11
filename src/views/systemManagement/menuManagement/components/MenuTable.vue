<template>
  <div class="user-list">
    <vxe-table
      resizable
      border="inner"
      align="center"
      :height="getHeight"
      :style="{ height: getHeight + 'px' }"
      :tree-config="{ transform: true }"
      :data="treeData"
      :row-config="{ isHover: true }"
    >
      <vxe-column
        field="name"
        title="菜单名称"
        tree-node
        header-align="center"
        align="left"
      ></vxe-column>
      <vxe-column field="type" title="类型">
        <template #default="{ row }">
          {{ getTypeLabel(row) }}
        </template>
      </vxe-column>
      <vxe-column field="icon" title="图标">
        <template #default="{ row }" v-if="row.type !== 3">
          <svg class="icon" aria-hidden="true">
            <use :xlink:href="row.icon || '#iconziyuanguanli'" />
          </svg>
        </template>
      </vxe-column>
      <vxe-column field="code" title="权限标识"></vxe-column>
      <vxe-column field="component" title="组件"></vxe-column>
      <vxe-column title="地址">
        <template #default="{ row }">
          <ul>
            <li v-for="(item, index) in getUrlArr(row)" :key="index">
              {{ item }}
            </li>
          </ul>
        </template>
      </vxe-column>
      <vxe-column field="sort" title="排序"></vxe-column>
      <vxe-column field="status" title="状态">
        <template #default="{ row }">
          <el-tag
            v-if="row.type !== 3"
            v-text="row.status ? '可用' : '禁用'"
            :type="row.status ? 'success' : 'danger'"
          >
          </el-tag>
        </template>
      </vxe-column>
      <vxe-column field="operate" title="操作" min-width="180">
        <template #default="{ row }">
          <el-button type="primary" @click="showModifyDialog('modify', row)" v-if="row.sort !== -1"
            >修改</el-button
          >
          <el-popconfirm
            cancel-button-text="取消"
            confirm-button-text="确定"
            icon="el-icon-info"
            icon-color="red"
            title="是否确认删除?"
            @confirm="delMenu(row)"
            style="margin-left: 6px"
          >
            <el-button slot="reference" type="danger" v-if="row.sort !== -1">删除</el-button>
          </el-popconfirm>
        </template>
      </vxe-column>
    </vxe-table>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import MenuModel from 'api/sat-user/MenuModel'
import store from 'store/store'
import { cloneDeep } from 'lodash'

export default {
  computed: {
    getHeight() {
      return document.body.offsetHeight - 60
    },
    ...mapState({
      menus: (state) => state.permission.menus,
    }),
  },
  data() {
    return {
      flatMenu: [],
      treeData: [],
    }
  },
  created() {
    this.getMenuList()
  },
  watch: {
    menus: {
      handler() {
        this.getMenuList()
      },
      deep: true,
    },
  },
  methods: {
    /* 获取菜单列表 */
    async getMenuList() {
      const {
        data: { info },
      } = await MenuModel.getMenuList()
      this.flatMenu = []
      this.flatMultiLevelMenus(info || [])
      this.treeData = this.flatMenu
    },
    /* 显示用户编辑框 */
    showModifyDialog(mode, menuInfo) {
      this.$EventBus.$emit('showModifyDialog', mode, menuInfo)
    },
    /* 扁平化菜单 */
    flatMultiLevelMenus(menus) {
      menus.forEach((menu) => {
        if (menu.children?.length > 0) {
          let tempFather = cloneDeep(menu)
          delete tempFather.children
          this.flatMenu.push(tempFather)
          this.flatMultiLevelMenus(menu.children)
        } else {
          delete menu.children
          this.flatMenu.push(menu)
        }
      })
    },
    /* 获取url数组 */
    getUrlArr(row) {
      return row.url?.split(',')
    },
    /* 删除菜单 */
    async delMenu(row) {
      const {
        data: { status },
      } = await MenuModel.removeMenuOrResource(row)
      if (status) this.$toastUtil.showMessage('删除成功!', 'success')
      await store.dispatch('user/getMenus')
    },
    /* 获取类型 */
    getTypeLabel(row) {
      switch (row.type) {
        case 1:
          return '目录'
        case 2:
          return '菜单'
        case 3:
          return '资源'
        default:
          return '未知'
      }
    },
  },
}
</script>
