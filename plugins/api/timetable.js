/*========= 充值 ==========*/
import request from '@/plugins/http.js';

// 课程表
export const getTimetableList = (params) => {
	return request.post('/parent/arrange/detail', params);
}
