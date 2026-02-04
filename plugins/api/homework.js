/*======= 家庭作业 ========*/
import request from '@/plugins/http.js';

// 作业列表
export const getHomeworkPager = (params) => {
    return request.post('/parent/student/homework/pager', params);
}

// 提交作业
export const homeworkSubmit = (params) => {
    return request.post('/parent/student/homework/submit', params);
}

// 重新提交作业
export const homeworkResubmit = (params) => {
    return request.post('/parent/student/homework/resubmit', params);
}

// 作业记录列表
export const getHomeworkRecord = (params) => {
    return request.post('/parent/student/homework/record', params);
}

//作业详情
export const getHomeworkDetail = (id) => {
    return request.post('/parent/student/homework/detail', { id })
}
