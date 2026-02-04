/*========= 学生成长 ==========*/
import request from '@/plugins/http.js';

// 获奖列表
export const getRewardPager = (params) => {
    return request.post('/parent/student/reward/pager', params);
}

// 职位列表
export const getJobPager = (params) => {
    return request.post('/parent/student/job/pager', params);
}

// 德育列表
export const getMoralPager = (params) => {
    return request.post('/parent/student/moral/pager', params);
}
