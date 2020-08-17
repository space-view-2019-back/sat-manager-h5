<template>
  <div>
    <template v-for="item in menus">
      <div :key="item.id">
        <el-menu-item v-if="!item.children || item.children.length===0 " :index="item.url"
                      style="padding: 0 10px">
          <i class="el-icon-menu"/>
          <span v-text="item.name"/>
        </el-menu-item>

        <el-submenu v-else :index="item.id.toString()" :key="item.id">
          <template slot="title">
            <i class="el-icon-menu"/>
            <span v-text="item.name"/>
          </template>

          <template v-for="child in item.children">
            <sidebar-item v-if="child.children&&child.children.length>0" :menus="[child]" :key="child.id">
            </sidebar-item>

            <el-menu-item :index="child.url" :key="child.id">
              <span v-text="child.name"/>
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
