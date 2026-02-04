import request from '@/plugins/http.js';

// 获取余额
export const getWalletInfo = (params) => {
	return request.post('/parent/chat/mobile/expiration_time', params);
}

// 充值话费
export const orderCreate = (params) => {
	return request.post('/parent/chat/order/create', params);
}

// 充值列表
export const getOrderList = (params) => {
	return request.post('/parent/chat/order/pager', params);
}