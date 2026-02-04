import request from '@/plugins/http.js';

const getParams = (params = {}) => {
	const studentInfo = uni.getStorageSync('studentInfo');
	return {
		...params,
		user_type: '2',
		user_id: studentInfo.student_id
	}
}

// 获取支付信息
export const paymentCreate = (params = {}) => {
	params = getParams(params);
	return request.post('/payment/canteen/order/create', params)
}

// 设置密码
// export const updatePassword = (params) => {
	// params = getParams(params);
// 	return request.post('/parent/canteen/passport/update_password', params)
// }

// 获取卡详情
export const getCardInfo = (params = {}) => {
	params = getParams(params);
	return request.post('/parent/canteen/card/info', params)
}

// 获取钱详情
export const getWalletInfo = (params = {}) => {
	params = getParams(params);
	return request.post('/parent/canteen/wallet/info', params)
}

// 消费记录列表
export const getConsumePage = (params = {}) => {
	params = getParams(params);
	return request.post('/parent/canteen/consume/pager', params)
}

// 获取预定数据
export const getOrderOrdering = (params = {}) => {
	params = getParams(params);
	return request.post('/parent/canteen/order/ordering', params)
}

// 预订
export const orderCreate = (params = {}) => {
	params = getParams(params);
	return request.post('/parent/canteen/order/create', params);
}

// 获取预定历史列表
export const getOrderPager = (params = {}) => {
	params = getParams(params);
    return request.post('/parent/canteen/order/pager', params);
}

// 获取预定历史详情
export const getOrderDetail = (params) => {
	params = getParams(params);
    return request.post('/parent/canteen/order/detail', params);
}

// 获取停餐申请列表
export const getMisericordList = (params) => {
	params = getParams(params);
	return request.post('/parent/canteen/apply/pager', params);
}

// 获取停餐申请新增
export const misericordCreate = (params) => {
	params = getParams(params);
	return request.post('/parent/canteen/apply/create', params);
}

// 获取停餐申请编辑
export const misericordUpdate = (params) => {
	params = getParams(params);
	return request.post('/parent/canteen/apply/update', params);
}

// 获取停餐申请删除
export const misericordDelete = (params) => {
	params = getParams(params);
	return request.post('/parent/canteen/apply/delete', params);
}

// 获取餐别列表
export const getCanteenCategoryList = (params) => {
	params = getParams(params);
	return request.post('/parent/canteen/category/lists', params);
}


// 获取充值记录
export const getCanteenRechargeList = (params) => {
	params = getParams(params);
	return request.post('/parent/canteen/order/pager', params);
}
