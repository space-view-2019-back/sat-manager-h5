/**
 * 路由懒加载，仅用于正式版，否则影响本地开发热更新速度（ES提出的import方法）
 */
module.exports = fileName => () => import('views/' + fileName + '.vue')
