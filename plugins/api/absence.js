/*======= 学生请假 ========*/
import request from '@/plugins/http.js';

// 请假列表
export const getStudentLeavePager = (params) => {
    return request.post('/parent/student/leave/pager', params);
}

// 添加请假
export const createStudentLeave = (params) => {
    return request.post('/parent/student/leave/create', params);
}

// 编辑请假
export const updateStudentLeave = (params) => {
    return request.post('/parent/student/leave/update', params);
}

// 撤回请假
export const deleteStudentLeave = (params) => {
    return request.post('/parent/student/leave/revocation', params);
}

//详情
export const getDetail = (id) => {
    return request.post('/parent/student/leave/detail', { id })
}

//请假类型
export const getleaveTypeList = (params) => {
    return request.post('/parent/setting/lists', params)
}

//上传base64
export const updateBase64 = (params) => {
    return request.post('/parent/oss/upload/base64', params)
}
