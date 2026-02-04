/*========= 消息 ==========*/
import request from '@/plugins/http.js';

// 通知列表
export const getNotifyList = (params) => {
	return request.post('/parent/note/pager', params);
	// return { data: [] }
}

export const getNotifyDetail = (params) => {
	return request.post('/parent/note/detail', params);
}


// 通知列表(修改)
export const getNotesPager = (params) => {
	return request.post('/parent/oa/notes/pager', params);
	// return { data: [] }
}

export const getNotesDetail = (params) => {
	//return request.post('/bancard/note/classes/detail', params);
	return request.post('/parent/note/detail', params);
}

// 提交签名
export const notesSignCreate = (params) => {
	// return request.post('/parent/oa/notes/sign/create', params);
	return request.post('/parent/oa/notes/sign/replace', params);

}

