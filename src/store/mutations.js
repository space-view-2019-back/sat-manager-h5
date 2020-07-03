// import {SET_POST_LIST, SET_USER_INFO, SET_IS_LOGIN_DIALOG_SHOW} from './mutation-type'

export default {
  /**
   * 切换菜单折叠状态
   */
  toggleMenuCollapse (state) {
    state.isMenuCollapse = !state.isMenuCollapse
  }
}
