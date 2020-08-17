/**
 * 路由正常加载
 */
module.exports = fileName => require(`views/${fileName}.vue`).default
