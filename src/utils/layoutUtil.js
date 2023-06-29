import store from 'store/store'

export default function (to) {
  let { query } = to
  if (query && query.code === 'ait') {
    store.commit('commonState/UPDATE_LAYOUT', false)
  } else {
    store.commit('commonState/UPDATE_LAYOUT', true)
  }
}
