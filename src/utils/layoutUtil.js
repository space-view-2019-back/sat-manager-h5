import store from 'store/store'

export default function (to) {
  let { query } = to
  if (query && query.token) {
    store.commit('commonState/UPDATE_LAYOUT', false)
  } else {
    store.commit('commonState/UPDATE_LAYOUT', true)
  }
}
