/* ============ 成绩 ============== */
import request from '@/plugins/http.js';

// 考勤列表
export const getAttendanceList = (params) => {
    return request.post('/parent/pick/record/pager', params);
}

// 考勤配置
export const getConfigList = (params) => {
    return request.post('/parent/setting/lists', params);
}