import authUtil from 'utils/authUtil'

const listen23Promise = function () {
  return new Promise((resolve) => {
    if (!authUtil.getToken()) {
      window.addEventListener('message', function (e) {
        if ((typeof e.data) === 'string') {
          console.log(e.data)
          authUtil.setToken(JSON.parse(e.data))
        }
      })
      resolve(true)
    } else {
      resolve(true)
    }
  })
}
export default listen23Promise
