/*======== 接送系统 ========*/
import request from '@/plugins/http.js';

/**
 * 接送历史列表
 */
export const getHistoryPager = (params) => {
	return request.post('/parent/pick/history/pager', params);
}

/**
 * 接送历史详情
 */
export const getHistoryDetail = (params) => {
	return request.post('/parent/pick/history/detail', params);
}

/**
 * 一键通知班主任
 */
export const sendMsgTeacher = (params) => {
	return request.post('/parent/pick/message/teacher', params);
}

/**
 * 接送系统配置
 */
export const getConfigDetail = (params) => {
	return request.post('/parent/pick/config/detail', params);
}

/**
 * 获取设备列表
 */
export const getDeviceList = (params) => {
	return request.post('/parent/pick/device/lists', params);
}

/**
 * 根据身份证号获取头像图片
 * @param {String} params.idcard 身份证号码
 */
export const getFace = (params) => {
	return request.post('/parent/pick/face/check', params);
}

/**
 * 获取接送家属详情
 */
export const getParentDetail = (params) => {
	return request.post('/parent/pick/parent/detail', params);
}

/**
 * 获取接送家属列表
 */
export const getParentPager = (params) => {
	return request.post('/parent/pick/parent/pager', params);
}

/**
 * 添加接送家属
 */
export const createParent = (params) => {
	return request.post('/parent/pick/parent/create', params);
}

/**
 * 更新接送家属
 */
export const updateParent = (params) => {
	return request.post('/parent/pick/parent/update', params);
}

/**
 * 删除接送家属
 */
export const deleteParent = (params) => {
	return request.post('/parent/pick/parent/delete', params);
}

/**
 * 学生详情
 */
export const getStudentDetail = (params) => {
	return request.post('/parent/pick/face/student/detail', params);
}

/**
 * 添加临时接送
 */
export const createRelease = (params) => {
	return request.post('/parent/pick/release/create', params);
}

/**
 * 更新临时接送
 */
export const updateRelease = (params) => {
	return request.post('/parent/pick/release/update', params);
}

/**
 * 临时接送审核
 */
export const auditRelease = (params) => {
	return request.post('/parent/pick/release/check', params);
}

/**
 * 临时接送删除
 */
export const deleteRelease = (params) => {
	return request.post('/parent/pick/release/delete', params);
}

/**
 * 临时接送列表
 */
export const getReleaseList = (params) => {
	return request.post('/parent/pick/release/lists', params);
}

/**
 * 提交是否订阅通知
 */
export const subscribeSave = (params) => {
	return request.post('/parent/pick/openid/parent/subscribe', params);
}

/**
 * 获取是否已经订阅通知
 */
export const subscribeDetail = (params) => {
	return request.post('/parent/pick/openid/parent/details', params);
}

/**
 * 学生在校状态
 */
export const absentDetails = (params) => {
	return request.post('/parent/pick/message/absent/details', params);
}

/**
 * 确认到校
 */
export const comeConfirm = (params) => {
	return request.post('/parent/pick/message/come/confirm', params);
}

/**
 * 上传学生头像
 */
export const uploadStudentFace = (params) => {
	return request.post('/parent/student/info/photo', params);
}

/**
 * 下发学生头像
 */
export const downloadStudentFace = (params) => {
	return request.post('/parent/pick/face/student/download', params);
}

/**
 * 确认离校
 */
export const sureStudentHome = (params) => {
	return request.post('/parent/pick/record/setrecord', params);
}


/**
 * 查看是否离校
 */
export const checkStudentHome = (params) => {
	return request.post('/parent/pick/record/noLeave', params);
}
