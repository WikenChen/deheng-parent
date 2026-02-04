/*========= 图书管理 ==========*/
import request from '@/plugins/http.js';

// 借阅列表
export const getBorrowPager = (params) => {
    return request.post('/parent/library/book/borrow/pager', params);
}


// 我的心得
export const getMyInspirationPager = (params) => {
    return request.post('/parent/library/inspiration/my/pager', params);
}

// 借阅详情
export const getBorrowDetail = (params) => {
    return request.post('/parent/library/book/borrow/detail', params);
}

// 他人分享
export const getShareInspirationPager = (params) => {
    return request.post('/parent/library/inspiration/share/pager', params);
}

// 心得详情
export const getInspirationDetail = (params) => {
    return request.post('/parent/library/inspiration/detail', params);
}

// 点赞
export const setPraise = (params) => {
    return request.post('/parent/library/praise/create', params);
}

// 他人分享
export const save = (params) => {
    return request.post('/parent/library/inspiration/create', params);
}

