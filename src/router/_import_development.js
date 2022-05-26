/**
 * 路由正常加载
 */
// module.exports = fileName => require(`views/${fileName}.vue`).default
module.exports = fileName => () => import('views/' + fileName + '.vue')
