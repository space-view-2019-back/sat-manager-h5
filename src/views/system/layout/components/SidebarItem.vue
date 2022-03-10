<template>
  <div>
    <template v-for="item in menus">
      <div :key="item.id">
        <!-- 没有父节点的菜单（）  -->
        <el-menu-item
          v-if="!item.children || !item.children.length "
          :index="item.url"
          style="padding: 0 10px!important;">

          <svg class="icon" aria-hidden="true">
            <use :xlink:href="item.icon||'#iconziyuanguanli'"/>
          </svg>
          <router-link :to="{path:item.url}" v-text="item.name+''"/>
        </el-menu-item>

        <!--  有父节点的菜单 -->
        <el-submenu v-else :index="item.id.toString()" :key="item.id">
          <!-- 父节点 -->
          <template slot="title">
            <svg class="icon" aria-hidden="true">
              <use :xlink:href="item.icon||'#iconziyuanguanli'"/>
            </svg>
            <router-link :to="{path:item.url}" v-text="item.name"/>
          </template>

          <!-- 父节点中的子节点 -->
          <template v-for="child in item.children">
            <sidebar-item
              v-if="child.children&&child.children.length>0"
              :menus="[child]"
              :key="child.id">
            </sidebar-item>

            <el-menu-item :index="child.url" :key="child.id">
              <svg class="icon" aria-hidden="true">
                <use :xlink:href="child.icon||'#iconziyuanguanli'"/>
              </svg>
              <router-link :to="{path:child.url}" v-text="child.name"/>
            </el-menu-item>
          </template>
        </el-submenu>
      </div>
    </template>
  </div>
</template>

<script>
export default {
  name: 'SidebarItem',
  props: {
    menus: {
      type: Array
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
/deep/ .el-submenu, /deep/ .el-menu-item {
  a {
    color: unset;
  }
}

/deep/ .el-submenu__title {
  display: flex;
  align-items: center;
}
</style>
