// 通用存储卫星信息

// 通用key
const satelliteKey = 'satellite-common-alike-key'

// 是否开启页面数据隔离
const isQuarantine = false

// 获取所有卫星信息
export const getAllStorage = () => {
  return JSON.parse(localStorage.getItem(satelliteKey))
}

// 根据路由获取卫星信息
export const getStorage = (path) => {
  const satellite = JSON.parse(localStorage.getItem(satelliteKey))
  if (!satellite) return null
  if (isQuarantine) {
    return satellite[path]
  } else {
    return satellite
  }
}

// 把路由作为键名保存卫星信息
export const setStorage = (path = null, data) => {
  if (!path) return
  let satellite = JSON.parse(localStorage.getItem(satelliteKey)) || {}
  if (isQuarantine) {
    satellite[path] = data
  } else {
    satellite = data
  }
  localStorage.setItem(satelliteKey, JSON.stringify(satellite))
}

// 根据路由删除保存的卫星信息
export const delStorage = (path) => {
  let satellite = JSON.parse(localStorage.getItem(satelliteKey)) || {}
  if (isQuarantine) {
    delete satellite[path]
  } else {
    satellite = {}
  }
  localStorage.setItem(satelliteKey, JSON.stringify(satellite))
}
