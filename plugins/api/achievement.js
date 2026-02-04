/* ============ 成绩 ============== */
import request from '@/plugins/http.js';

// 成绩列表
export const getAchievementLists = (params, showLoading) => {
    return request.post('/parent/exam/studyreport/exampager', params, showLoading);
}

// 获取权限
export const getPower = (params) => {
    return request.post('/parent/exam/analysis/power', params);
}

// 获取总分、排名、等级、科目成绩等
export const getRanking = (params) => {
    return request.post('/parent/exam/studyreport/ranking', params);
}

// 获取考试科目
export const getExamCourse = (params) => {
    return request.post('/parent/exam/studyreport/examcourse', params);
}

// 获取历次成绩变化
export const getHistorylevel = (params) => {
    return request.post('/parent/exam/studyreport/historylevel', params);
}

// 发挥水平诊断
export const getDiagnosisechart = (params) => {
    return request.post('/parent/exam/studyreport/diagnosisechart', params);
}

// 获取试卷图片
export const getPapermarkingPic = (params) => {
    return request.post('/parent/exam/studyreport/papermarking/index', params);
}

// 获取原卷有水印的图片
export const getWaterMarkPic = (params) => {
    return request.post('/parent/exam/watermark/run', params);
}

// 错题解析
export const getErroranalysis = (params) => {
    return request.post('/parent/exam/studyreport/erroranalysis/lists', params);
}

// 本次学情诊断
export const getDiagnosisdata = (params) => {
    return request.post('/parent/exam/studyreport/diagnosisdata', params);
}

// 等级规则说明
export const getAnalysisleveldesc = (params) => {
    return request.post('/parent/exam/studyreport/analysisleveldesc', params);
}

// 获取原卷批阅
export const getPapermarking = (params) => {
    return request.post('/parent/exam/studyreport/papermarking/lists', params);
}

// 获取原卷批阅解析
export const getPapermarkingDetail = (params) => {
    return request.post('/parent/exam/studyreport/papermarking/detail', params);
}

// 获取错题解析详情
export const erroranalysisDetail = (params) => {
    return request.post('/parent/exam/studyreport/erroranalysis/detail', params);
}

// 获取试卷解析
export const getPaperanalysis = (params) => {
    return request.post('/parent/exam/studyreport/paperanalysis', params);
}

// 重新生成原卷
export const getScanimg = (params) => {
    return request.post('/parent/exam/scanimg/image', params);
}






