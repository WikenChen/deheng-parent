/* ============ 公共 ============== */
import request from '@/plugins/http.js';

export const getWxConfig = (params, showLoading) => {
	return request.post('/wechat/jsapi', params, showLoading);
}

// 获取支付信息
export const paymentCreate = (params) => {
	return request.post('/payment/parent/bill/create', params)
}

// 获取家长端菜单
export const getModulesLists = (params, showLoading) => {
	return request.post('/parent/user/modules', params, showLoading);
}

// 修改密码
export const updatePassword = (params) => {
	return request.post('/account/password/update', params);
}

// 获取SnTicket
export const getSnTicket = (params) => {
	return request.post('/parent/sn_ticket', params);
}

// 是否订阅
export const getIsSubscribe = (params) => {
	return request.post('/wx_account/is_subscribe', params);
}

// 设置订阅
export const setSubscribe = (params) => {
	return request.post('/wx_account/set_subscribe', params);
}

// 获取宿舍
export const getDormitoryInfo = (params, showLoading) => {
	return request.post('/parent/oa/dormitory/manage/dormitoryinfo', params, showLoading);
}

// 获取班主任电话
export const getHeaderTeacher = (params, showLoading) => {
	return request.post('/parent/header/teacher', params, showLoading);
}


// 结束微信绑定
export const getUnbind = (params) => {
	return request.post('/parent/user/unbind', params);
}

// 获取学校配置
export const getConfigList = (params) => {
	return request.post('/parent/setting/lists', params);
}

//取消上传
export const abortMultipart = (params) => {
	return request.post('/oss/abort_multipart', params)
}

//获取协议
export const settingSystem = (params) => {
	return request.post('/school/open/setting/system', params)
}

/**
 * 订阅消息 长期
 * @param { Array } [tmplIds]
 * @param { String } [sn]
 * @param { String } [snTicket]
 * @param { String } [modelId]
 * @returns { Promise<Object> }
 */
export const subscribeDeviceMessage = (tmplIds, sn, snTicket, modelId) => {
	console.log('tmplIds', tmplIds);
	return new Promise((resolve, reject) => {
		wx.requestSubscribeDeviceMessage({
			tmplIds,
			sn,
			snTicket,
			modelId,
			success(res) {
				resolve(res)
			},
			fail: reject
		})
	})
}
/**
 * 获取学校配置
 * @param { String } [com_id]
 */
export const getSchoolSetting = (com_id) => {
	return request.post('/parent/setting/lists', {
		name: 'call_price,call_voice_number,call_type,give_call_price,call_voice_price,disable_parent_chat_payment,give_call_number,trtc_config,chat_payment_type',
		...com_id,
	})
}