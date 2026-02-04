/*========= 充值 ==========*/
import request from '@/plugins/http.js';

// 充值话费
export const orderCreate = (params) => {
	return request.post('/parent/chat/order/create', params);
}

// 充值列表
export const getOrderList = (params) => {
	return request.post('/parent/chat/order/pager', params);
}

// 获取余额
export const getWalletInfo = (params) => {
	return request.post('/parent/chat/video/service_info', params);
}

// 通话记录
export const getVideoPager = (params) => {
	return request.post('/parent/chat/consume/pager', params);
}

// 套餐
export const getCallPackage = (params) => {
	return request.post('/parent/chat/order/call_package', params);
}

// 套餐余额
export const getGiftInfo = (params) => {
	return request.post('/parent/chat/gift/info', params);
}

// 套餐列表
export const getGiftList = (params) => {
	return request.post('/parent/chat/gift/package_pager', params);
}

// 套餐列表2
export const getChatorderList = (params) => {
	return request.post('/parent/chat/order/lists', params);
}


