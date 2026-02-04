/* ============ 学生表现 ============== */
import request from '@/plugins/http.js';

/**
 * 表现统计
 * @param {String} params.day 获取当天统计数据
 * @param {String} params.start_time 范围开始时间  
 * @param {String} params.end_time 范围结束时间  
 */
export const getPerformanceSummary = async (params, showLoading) => {
    const res = await request.post('/parent/student/performance/summary', params, showLoading);
    const info = res.data.data;
    info.plus_score = (info.plus_score || 0) * 1;
    info.score = (info.score || 0) * 1;
    return info;
}

// 表现列表
export const getPerformancePager = (params) => {
    return request.post('/parent/student/performance/pager', params);
}

// 表现列表
export const getPerformanceLists = (params) => {
    return request.post('/parent/student/performance/lists', params);
}