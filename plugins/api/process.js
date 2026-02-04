/*========= 流程申请==========*/
import request from '@/plugins/http.js';

// 流程申请模块
export const getgroup = (params) => {
    return request.postUserType('/parent/oa/approval/template/group', params);
}
// 流程申请模块详情
export const templateDetail = (params) => {
    return request.postUserType('/parent/oa/approval/template/detail', params);
}
// 我的申请列表
export const applyDetail = (params) => {
    return request.postUserType('/parent/oa/approval/apply/detail', params);
}
// 获取设置的 审批 抄送 办理 的 controls 值
export const applyGetapprover = (params) => {
    return request.postUserType('/parent/oa/approval/template/getapprover', params);
}
// 获取是否办理的状态值
export const handleDetail = (params) => {
    return request.postUserType('/parent/oa/approval/handle/detail', params);
}
// 办理历史
export const handleHistory = (params) => {
    return request.postUserType('/parent/oa/approval/handle/history', params);
}
// 审批历史
export const logLists = (params) => {
    return request.postUserType('/parent/oa/approval/log/lists', params);
}
// 新增和修改
export const applyCreateUpdate = (url, params) => {
    return request.postUserType(url, params);
}
