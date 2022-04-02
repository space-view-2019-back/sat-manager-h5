<template>
  <div class="hamburger-container">
    <!--  toggle sideBar icon  -->
    <div @click="toggleCollapse">
      <svg :class="{'is-active':!isCollapse}" class="hamburger__svg"
           viewBox="0 0 1024 1024" width="64" height="64"
           xmlns="http://www.w3.org/2000/svg">
        <path
          d="M408 442h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8zm-8 204c0 4.4 3.6 8 8 8h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56zm504-486H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zm0 632H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zM142.4 642.1L298.7 519a8.84 8.84 0 0 0 0-13.9L142.4 381.9c-5.8-4.6-14.4-.5-14.4 6.9v246.3a8.9 8.9 0 0 0 14.4 7z"/>
      </svg>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'Hamburger',
  methods: {
    /**
     * Toggle Menu Collapse
     */
    toggleCollapse () {
      this.$store.commit('sidebar/TOGGLE_SIDEBAR')
    }
  },
  computed: {
    ...mapState({
      isCollapse: state => state.sidebar.isCollapse
    })
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.hamburger-container {
  display: flex;
  align-items: center;
}

.hamburger__svg {
  display: inline-block;
  vertical-align: middle;
  width: 22px;
  height: 22px;

  &.is-active {
    transform: rotate(180deg);
  }
}
</style>
