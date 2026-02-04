/*========= 流程申请==========*/
import request from '@/plugins/http.js';

// 接龙详情
export const getRelayDetail = (params) => {
  return request.postUserType('/parent/oa/relay/detail', params);
}

// 参加接龙
export const recordCreate = (params) => {
  return request.postUserType('/parent/oa/relay/record/create', params);
}

// 重新接龙
export const recordUpdate = (params) => {
  return request.postUserType('/parent/oa/relay/record/update', params);
}

export const getNojoinlist = (params) => {
  return request.postUserType('/parent/oa/relay/record/nojoinlist', params);
}

export const getJoinpager = (params) => {
  return request.postUserType('/parent/oa/relay/record/joinpager', params);
}