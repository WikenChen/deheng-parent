import request from '@/plugins/http.js';

export const chatRoomList = params => {
	return request.post('/parent/chat/content/lists', params);
}

export const chatRoomPager = params => {
	return request.post('/parent/chat/content/pager', params, false);
}

export const sendAudio = (file, params) => {
	return request.upload(file, params, '/parent/chat/content/create');
}

export const sendMessage = params => {
	return request.post('/parent/chat/content/create', params);
}

export const getRoom = params => {
	return request.post('/parent/chat/user/student', params)
}