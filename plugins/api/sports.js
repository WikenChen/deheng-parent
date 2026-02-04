import request from '@/plugins/http.js';

// 成绩列表
export const getSportsLists = (params, showLoading) => {
  return request.post('/parent/oa/sports/examrecord/pager', params, showLoading);
}