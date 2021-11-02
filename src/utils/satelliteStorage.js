// 通用存储卫星信息

// 通用key
const satelliteKey = 'satellite-common-key'

// 获取所有卫星信息

export const getAllStorage = () => {
  return JSON.parse(localStorage.getItem(satelliteKey))
}

// 根据路由获取卫星信息
export const getStorage = (path) => {
  const satellite = JSON.parse(localStorage.getItem(satelliteKey))
  if (!satellite) return null
  return satellite[path]
}

// 把路由作为键名保存卫星信息
export const setStorage = (path = null, data) => {
  if (!path) return
  const satellite = JSON.parse(localStorage.getItem(satelliteKey)) || {}
  satellite[path] = data
  localStorage.setItem(satelliteKey, JSON.stringify(satellite))
}

// 根据路由删除保存的卫星信息
export const delStorage = (path) => {
  const satellite = JSON.parse(localStorage.getItem(satelliteKey)) || {}
  delete satellite[path]
  localStorage.setItem(satelliteKey, JSON.stringify(satellite))
}
