/*======= 家长设置 ========*/
import request from '@/plugins/http.js';

// 家长列表
export const getGuardianList = (params) => {
    return request.post('/parent/student/guardian/lists', params);
}

// 创建家长
export const createGuardian = (params) => {
    return request.post('/parent/student/guardian/create', params);
}

// 删除家长
export const deleteGuardian = (params) => {
    return request.post('/parent/student/guardian/delete', params);
}
