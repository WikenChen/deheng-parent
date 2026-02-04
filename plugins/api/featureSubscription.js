/**
 * @description  功能订阅Api
 * @author guozihou
 * @date 2023-10-25 17:34
 * @lastModifiedBy guozihou
 * @lastModifiedTime  2023-10-25 18:00
 */
import request from '@/plugins/http.js';

// 获取语音套餐信息
export const getVoiceInformation = (params) => {
    return request.post('/parent/ability/info', params);
}
// 生成订单号
export const generateOrderNumber = (params) => {
    return request.post('/parent/ability/create_order', params);
}
// 获取订单列表
export const getSubscribeOrderList = (params) => {
    return request.post('/parent/ability/subscribe_order', params);
}
// 获取当前学生配置模式
export const getCurrentStudentConfigMode = (params) => {
    return request.post('/parent/ability/power_manage', params);
}
// 获取功能列表
export const getFunctionList = (params) => {
    return request.post('/parent/ability/function_list', params);
}
// 重新支付
export const reorderPaymentOrder = (params) => {
    return request.post('/parent/ability/order_pay_again', params)
}
// 是否需要支付
export const isPaymentRequired = (params, showLoading) => {
    return request.post('/parent/ability/check_need_pay', params, showLoading)
}



