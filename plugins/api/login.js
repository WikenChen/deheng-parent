/* ============ 登录 ============== */
import request from '@/plugins/http.js';

/**
 * 账号登录
 * @param {String} params.mobile *手机号码
 * @param {String} params.password *密码
 * @param {String} params.platform *平台: parent
 * @param {String} params.openid 微信openid
 * @param {String} params.unionid 微信unionid  
 */
export const login = (params) => {
    return request.post('/passport/login/pwd', params);
}

/**
 * 小程序登录
 * @param {String} params.code *微信登录获取到的code
 * @param {String} params.platform *平台: parent
 */
export const miniLogin = (params) => {
    return request.post('/passport/login/mini', params);
}

/**
 * 公众号授权登录
 */
export const wxLogin = (params) => {
    return request.post('/passport/login/wx', params);
}

