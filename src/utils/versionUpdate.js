import axios from 'axios'

const isNewVersion = () => {
  let url = `//${window.location.host}/version.json?t=${new Date().getTime()}`
  axios.get(url).then((res) => {
    if (res.status === 200) {
      const currentVersion = res.data.version || '1.0.0'
      const version = localStorage.getItem('vueVersion')
      if (version != currentVersion) {
        localStorage.setItem('vueVersion', currentVersion)
        if (window.caches && caches.keys) {
          caches.keys().then(function (keys) {
            keys.forEach(function (key) {
              caches.delete(key)
            })
            window.location.reload(true)
          })
        }
      }
    }
  })
}

export default {
  isNewVersion,
}
