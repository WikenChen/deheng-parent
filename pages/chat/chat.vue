<template>
	<view class="chat-box flex flex-column space-between" @touchend="talkOver" :style="{ touchAction: 'manipulation' }">
		<scroll-view class="chat-content" id="scrollview" :style="{ height: `calc(100vh - 160rpx)` }" scroll-y="true" @scrolltoupper="scrolltoupper" @scrolltolower="scrolltolower" :scroll-into-view="bottomRow">
			<view style="padding:30rpx 20rpx 12rpx" id="msglistview">
				<view :id="`row_${index}`" v-for="(list, index) in talkList" :key="index">
					<view v-if="list.msg_type == '3'">
						<view v-if="list.from_user != store.studentInfo.student_id" class="sound-mine flex flex-end align-items">
							<view :style="{ width: 20 + Number(list.second * 0.5) + '%' }" class="sound-info flex flex-end align-items"
								@tap="onListen(index)">
								<view class="sound-time">{{ list.second }}''</view>
								<view class="sound-img-mine sound-img-pub">
									<view class="img-1"></view>
									<view class="img-2" :class="[list.active ? 'img-2-active' : '']"></view>
									<view class="img-3" :class="[list.active ? 'img-3-active' : '']"></view>
								</view>
							</view>
							<image v-if="!store.userInfo.photo.length" class="sound-avatar" mode="aspectFit"
								src="../../static/images/default_head.png"></image>
							<image v-if="store.userInfo.photo.length" class="sound-avatar" mode="aspectFit"
								:src="store.userInfo.photo[0].file_path">
							</image>
						</view>
						<view v-if="list.from_user == store.studentInfo.student_id" class="sound-other flex flex-start align-items">
							<image v-if="!store.studentInfo.student_photo.length" class="sound-avatar" mode="aspectFill"
								src="../../static/images/default_head.png"></image>
							<image v-if="store.studentInfo.student_photo.length" class="sound-avatar" mode="aspectFill"
								:src="store.studentInfo.student_photo[0].file_path"></image>
							<view :style="{ width: 20 + Number(list.second * 0.5) + '%' }" class="sound-info flex flex-start align-items"
								@tap="onListen(index)">
								<view class="sound-img-other sound-img-pub">
									<view class="img-1"></view>
									<view class="img-2" :class="[list.active ? 'img-2-active' : '']"></view>
									<view class="img-3" :class="[list.active ? 'img-3-active' : '']"></view>
								</view>
								<view class="sound-time">{{ list.second }}''</view>
							</view>
						</view>
					</view>

					<view v-if="list.msg_type == '1'">
						<view v-if="list.from_user != store.studentInfo.student_id" class="text-mine flex flex-end">
							<view class="flex align-items text-info">{{ list.content }}</view>
							<image v-if="!store.userInfo.photo.length" class="text-avatar" mode="aspectFit"
								src="../../static/images/default_head.png"></image>
							<image v-if="store.userInfo.photo.length" class="text-avatar" mode="aspectFit"
								:src="store.userInfo.photo[0].file_path">
							</image>
						</view>
						<view v-if="list.from_user == store.studentInfo.student_id" class="text-other flex flex-start">
							<image v-if="!store.userInfo.photo.length" class="text-avatar" mode="aspectFit"
								src="../../static/images/default_head.png"></image>
							<image v-if="store.userInfo.photo.length" class="text-avatar" mode="aspectFit"
								:src="store.userInfo.photo[0].file_path">
							</image>
							<view class="flex align-items text-info">{{ list.content }}</view>
						</view>
					</view>

				</view>
			</view>
		</scroll-view>

		<view class="chat-type-box send-msg" :style="{ bottom: `${keyboardHeight}rpx` }">
			<view class="chat-type-box-hidden">
				<view class="chat-type-change">
					<image class="chat-type-change-svg" :src="curChatType === 'text' ? textImg : soundImg" mode="aspectFit" @tap="chatTypeChange">
					</image>
				</view>
				<view class="chat-type-input" v-if="curChatType === 'text'">
					<input v-model="msgInfo" class="chat-type-input-text-info" :maxlength="-1" :auto-height="true" :show-confirm-bar="false"
						:cursor-spacing="10" :fixed="true" :adjust-position="true"
						placeholder="请输入内容" />
				</view>
				<view class="chat-type-send" v-if="curChatType === 'text'" @tap="sendMsg">发送</view>
				<view class="flex align-items space-around chat-type-input-sound" @touchstart="pressToTalk" v-if="curChatType === 'sound'">
					{{ pressTalking ? '松开 发送' : '按住 说话' }}
				</view>
			</view>
		</view>

		<view v-if="pressTalking" class="talking-wave-box flex align-items space-around">
			<view class="talking-wave-load flex align-items space-around">
				<view class="one wave"></view>
				<view class="two wave"></view>
				<view class="three wave"></view>
				<view class="four wave"></view>
				<view class="five wave"></view>
				<view class="six wave"></view>
				<view class="seven wave"></view>
				<view class="eight wave"></view>
				<view class="nine wave"></view>
				<view class="ten wave"></view>
				<view class="eleven wave"></view>
				<view class="twelve wave"></view>
				<view class="thirteen wave"></view>
				<view class="talk-time">{{ talkTime }}</view>
			</view>
		</view>
	</view>
</template>

<script>
import mqtt from 'mqtt/dist/mqtt.js'
import config from '@/plugins/config.js';
import * as chatRoom from '@/plugins/api/chatRoom.js';
import textImg from '@/static/images/chatRoom/text.svg';
import soundImg from '@/static/images/chatRoom/sound.svg';

export default {
	data() {
		return {
			topic: null,
			client: null,

			curChatType: 'text',
			keyboardHeight: 0,

			msgInfo: '',

			talkList: [],

			pressTalking: false,
			talkTimeInter: null,
			talkTime: 0,
			talkTimeMin: 1,
			talkTimeMax: 60,
			talkTimeCanSend: false,

			curClick: null,
			preClick: null,

			bottomRow: '',

			mediaRecorder: null,
			innerAudioContext: null,

			playUrl: '',

			textImg,
			soundImg,
		}
	},
	computed: {
		store() {
			return this.$store.state;
		},
	},
	mounted() { },
	onUnload() {
		if (this.innerAudioContext) {
			this.innerAudioContext.stop();
			this.innerAudioContext.offPlay(); // 移除所有事件监听
			this.innerAudioContext.offPause();
			this.innerAudioContext.offStop();
			this.innerAudioContext.offEnded();
			this.innerAudioContext.offError();
			this.innerAudioContext.destroy();
			this.innerAudioContext = null; // 置空避免后续引用
		}
		if (this.client) {
			this.client.end(true); // 强制关闭连接
			this.client = null;
		}
		if (this.talkTimeInter) {
			clearInterval(this.talkTimeInter);
			this.talkTimeInter = null;
		}
		if (this.handleKeyboardChange) {
			uni.offKeyboardHeightChange(this.handleKeyboardChange);
			this.handleKeyboardChange = null;
		}
	},
	onLoad(param) {
		this.getRoomId()
		let setInfo = Object.keys(param).length ? {
			id: param.child_id,
			live: param.live_room_id,
			chat: param.chat_room_id,
		} : {
			id: this.store.studentInfo.student_id,
			chat: this.store.studentInfo.room_id || 0,
		};
		this.$store.dispatch('compareStudentId', setInfo).then(() => {
			this.mediaRecorder = uni.getRecorderManager();
			this.topic = `chat-room-${this.store.studentInfo.student_id}`;
			this.mqttMsg();
			this.getChatList();
		})

		this.handleKeyboardChange = (res) => {
			this.keyboardHeight = Math.max(res.height, 0);
			setTimeout(() => {
				this.toBottom();
			}, 300);
		};
		// 注册监听
		uni.onKeyboardHeightChange(this.handleKeyboardChange);
	},
	methods: {
		async getRoomId() {
			const { data } = await chatRoom.getRoom()
			const studentList = this.$store.getters.studentList;
			if (data.code == 1 && data.data.length > 0) {
				studentList.map(el => {
					if (el.id === data.data[0].id) {
						return data.data[0]
					} else {
						return el;
					}
				});
				this.$store.commit('setStudentList', studentList);
			}
		},

		getMinMaxByField(arr, field) {
			if (arr.length === 0) return {
				min: 0,
				max: 0
			};
			return arr.reduce((acc, item) => {
				// 比较并更新最小值
				if (item[field] < acc.min) {
					acc.min = item[field];
				}
				// 比较并更新最大值
				if (item[field] > acc.max) {
					acc.max = item[field];
				}
				return acc;
			}, {
				min: arr[0][field], // 初始最小值
				max: arr[0][field] // 初始最大值
			});
		},

		async getChatList(pushType = 'lower', obj = {}) {
			let search = {
				student_id: this.store.studentInfo.student_id,
				room_id: this.store.chat_room_id,
				limit: 20,
				page: 1,
				last_id: 0,
				prev_id: 0,
				...obj
			}
			chatRoom.chatRoomPager(search).then(res => {
				if (res.data.code === 1) {
					if (pushType == "upper") {
						this.talkList = [...res.data.data.rows, ...this.talkList];
						this.scrollToTop();
					} else {
						this.talkList = [...this.talkList, ...res.data.data.rows];
						this.toBottom();
					}
				}
			})
		},

		scrolltoupper(e) {
			const {
				min,
				max
			} = this.getMinMaxByField(this.talkList, "log_id");
			this.getChatList("upper", { prev_id: min, last_id: 0 });
		},
		scrolltolower(e) {
			const {
				min,
				max
			} = this.getMinMaxByField(this.talkList, "log_id")
			this.getChatList("lower", { prev_id: 0, last_id: max });
		},

		toBottom() {
			if (!this.talkList.length) return; // 无消息时不执行
			this.bottomRow = '';
			setTimeout(() => {
				this.bottomRow = `row_${this.talkList.length - 1}`;
			}, 300)

			// setTimeout(() => {
			// 	const query = uni.createSelectorQuery().in(this);
			// 	query.select('#scrollview').boundingClientRect();
			// 	query.select('#msglistview').boundingClientRect();
			// 	query.exec((res) => {
			// 		if (res && res[0] && res[1]) {
			// 			// 计算滚动距离（内容高度 - 容器高度）
			// 			const scrollHeight = res[1].height - res[0].height;
			// 			if (scrollHeight > 0) {
			// 				this.scrollTop = scrollHeight; // 直接设置滚动位置
			// 			}
			// 		}
			// 	});
			// }, 300);
		},

		scrollToTop() {
			this.bottomRow = '';
			setTimeout(() => {
				this.bottomRow = `row_0`;
			}, 20);
		},

		chatTypeChange() {
			this.curChatType = this.curChatType === 'sound' ? 'text' : 'sound';
		},

		pressToTalk() {
			if (this.mediaRecorder) {
				const options = {
					sampleRate: 16000,
					numberOfChannels: 1,
					encodeBitRate: 96000,
					format: 'mp3',
					frameSize: 50,
				};
				this.mediaRecorder.start(options);
				this.mediaRecorder.onStart(() => {
					console.log('开始录音');
				});

				this.pressTalking = true;
				this.talkTimeInter = setInterval(() => {
					this.talkTime++;
					if (this.talkTime > this.talkTimeMin) {
						this.talkTimeCanSend = true;
					}
					if (this.talkTime > this.talkTimeMax) {
						this.talkOver();
					}
				}, 1000);
			}
		},

		talkOver() {
			if (this.talkTimeInter) {
				clearInterval(this.talkTimeInter);
				this.talkTimeInter = null;

				this.pressTalking = false;

				this.mediaRecorder.onError(() => {
					this.talkTime = 0;
					uni.showToast({
						title: `录音失败`,
						icon: 'none',
					})
				});

				this.mediaRecorder.stop();
				this.mediaRecorder.onStop(res => {
					if (this.talkTimeCanSend) {
						this.talkTimeCanSend = false;
						this.sendSoundContent(res.tempFilePath, this.talkTime);
					} else {
						uni.showToast({
							title: `说话时长太短`,
							icon: 'none',
						})
					}
					this.talkTime = 0;
				})
			}
		},

		async sendSoundContent(tempPath, time) {
			uni.showLoading({
				mask: true,
				icon: 'none',
				title: '正在发送...'
			});
			var data = await chatRoom.sendAudio(tempPath, {
				student_id: this.store.studentInfo.student_id,
				room_id: this.store.chat_room_id,
				room_type: 0,
				from_user: this.store.userInfo.uid,
				from_user_type: 1,
				from_user_name: this.store.userInfo.full_name,
				to_user: this.store.studentInfo.student_id,
				to_user_type: 2,
				to_user_name: this.store.studentInfo.student_name,
				msg_type: 3,
				content: '',
				second: time,
			});
			uni.hideLoading();
			let res = JSON.parse(data.data);

			if (res.code != 1) {
				uni.showToast({
					title: res.message,
					icon: 'none',
				})
				return;
			} else {
				var data = res.data;
				var msgArr = [{
					content: data.content,
					create_time: data.create_time,
					create_time_text: data.create_time_text,
					from_user: data.from_user,
					from_user_type: data.from_user_type,
					from_user_name: data.from_user_name,
					log_id: data.log_id,
					msg_type: data.msg_type,
					photo: data.photo,
					room_id: data.room_id,
					room_type: data.room_type,
					second: data.second,
					status: data.status,
					to_user: data.to_user,
					to_user_type: data.to_user_type
				}];
				this.talkList = [...this.talkList, ...msgArr]
				if (this.store.chat_room_id == 0) {
					this.store.chat_room_id = res.data.room_id;
					await this.getChatList();
				}
				// 滚动到底部
				this.toBottom();
			}
		},

		onListen(index) {
			if (!this.innerAudioContext) {
				this.innerAudioContext = uni.createInnerAudioContext();
				this.setupAudioEvents();
			}

			this.playUrl = this.talkList[index].content;
			setTimeout(() => {
				if (this.curClick !== null) {
					this.preClick = this.curClick;
					this.talkList[this.preClick].active = false;
				}
				this.curClick = index;

				if (this.preClick !== this.curClick) {
					this.innerAudioContext.src = this.playUrl;
					this.innerAudioContext.play();
					this.talkList[this.curClick].active = true;
					this.$forceUpdate();
				} else {
					if (this.innerAudioContext.paused) {
						this.innerAudioContext.play();
					} else {
						this.innerAudioContext.pause();
					}
				}
			}, 200);
		},

		setupAudioEvents() {
			this.innerAudioContext.onPlay(() => {
				console.log("开始播放");
				if (this.curClick !== null) {
					this.talkList[this.curClick].active = true;
					this.$forceUpdate();
				}
			});

			this.innerAudioContext.onPause(() => {
				console.log("暂停播放");
				if (this.curClick !== null) {
					this.talkList[this.curClick].active = false;
					this.$forceUpdate();
				}
			});

			this.innerAudioContext.onStop(() => {
				console.log("停止播放");
				this.handleAudioStop();
			});

			this.innerAudioContext.onEnded(() => {
				console.log("播放结束");
				this.handleAudioStop();
			});

			this.innerAudioContext.onError((res) => {
				console.log("播放错误", res);
				this.handleAudioStop();
				uni.showToast({
					title: '音频播放失败',
					icon: 'none'
				});
			});
		},

		handleAudioStop() {
			if (this.curClick !== null) {
				this.talkList[this.curClick].active = false;
			}
			if (this.preClick !== null) {
				this.talkList[this.preClick].active = false;
			}
			this.curClick = null;
			this.preClick = null;
			this.$forceUpdate();
		},

		async sendMsg() {
			console.log(1)
			if (!this.msgInfo) {
				return uni.showToast({
					title: '请输入内容',
					icon: 'none'
				})
			};
			const { data } = await chatRoom.sendMessage({
				student_id: this.store.studentInfo.student_id,
				room_id: this.store.chat_room_id,
				room_type: 0,
				from_user: this.store.userInfo.uid,
				from_user_type: 1,
				from_user_name: this.store.userInfo.full_name,
				to_user: this.store.studentInfo.student_id,
				to_user_type: 2,
				to_user_name: this.store.studentInfo.student_name,
				msg_type: 1,
				content: this.msgInfo,
				second: 0,
			});

			if (data.code != 1) {
				uni.showToast({
					title: data.message,
					icon: 'none',
				})
				return;
			}
			const o = data.data;

			if (this.store.chat_room_id == 0) {
				this.store.chat_room_id = o.room_id;
			}
			var msgArr = [{
				content: o.content,
				create_time: o.create_time,
				create_time_text: o.create_time_text,
				from_user: o.from_user,
				from_user_type: o.from_user_type,
				from_user_name: o.from_user_name,
				log_id: o.log_id,
				msg_type: o.msg_type,
				photo: o.photo,
				room_id: o.room_id,
				room_type: o.room_type,
				second: o.second,
				status: o.status,
				to_user: o.to_user,
				to_user_type: o.to_user_type
			}];
			this.talkList = [...this.talkList, ...msgArr]
			this.toBottom();
			this.msgInfo = '';
		},

		mqttMsg() {
			let wxOptions = {
				...config.wxOptions,
				clientId: Math.random().toString(),
			}
			this.client = mqtt.connect(
				'wxs://' + config.hostname,
				wxOptions,
			);

			this.client.on('connect', e => {
				console.log('连接成功！！！', this.topic);
				this.client.subscribe(this.topic, {
					qos: 0
				}, error => {
					if (!error) {
						console.log('订阅成功');
					} else {
						console.log('订阅失败');
					}
				});
			});
			this.client.on('error', (error) => {
				console.log('连接失败:', error)
			});

			this.client.on('message', (topic, message) => {
				let msg = JSON.parse(message.toString());
				console.log('收到来自', topic, '的消息', msg);
				switch (msg.method) {
					case "chat-content":
						if (this.store.chat_room_id == msg.data.room_id && this.store.userInfo.uid == msg.data.to_user) {
							this.talkList = [...this.talkList, ...[msg.data]]
							// 滚动到底部
							this.toBottom();
						}
						break;
					case "chat-response":
						for (let index = 0; index < this.talkList.length; index++) {
							let item = this.talkList[index];
							if (item.log_id == msg.data.log_id) {
								this.talkList[index].status = 1;
								break;
							}
						}
						break;
				}
			});
		},

		goback() {
			uni.switchTab({
				url: "/pages/tutorship/tutorship"
			})
		},
	}
}
</script>

<style lang="scss" scoped>
.chat-box {
	box-sizing: border-box;
	height: 100vh;
	overflow: hidden;
	position: relative;
	background: #f1f1f1;
	padding-bottom: constant(safe-area-inset-bottom);
	padding-bottom: env(safe-area-inset-bottom);

	.chat-content {
		// flex-grow: 1;
		// padding: 0rpx 10rpx;
		// overflow: hidden;

		.text-other,
		.text-mine {
			margin-bottom: 40rpx;
			width: 100%;

			.text-info {
				padding: 12rpx;
				box-sizing: border-box;
				border-radius: 10rpx;
				background: #b7dcff;
				max-width: 64vw;
				min-height: 80rpx;
				color: #3a3a3a;
				word-break: break-all;
				word-wrap: break-word;
			}

			.text-avatar {
				width: 80rpx;
				height: 80rpx;
			}
		}

		.text-mine {
			.text-info {
				margin-right: 20rpx;
			}
		}

		.text-other {
			.text-info {
				margin-left: 20rpx;
			}
		}

		.sound-other,
		.sound-mine {
			margin-bottom: 40rpx;
			width: 100%;
			// height: 120rpx;

			.sound-avatar {
				width: 80rpx;
				height: 80rpx;
			}

			.sound-info {
				position: relative;
				height: 80rpx;

				.sound-img-pub {
					.img-1 {
						position: absolute;
						top: 50%;
						left: 50%;
						transform: translate(-50%, -50%);
						z-index: 10;
						width: 16rpx;
						height: 16rpx;
						border-right: 16rpx solid #7b7b7b;
						border-left: 16rpx solid transparent;
						border-top: 16rpx solid transparent;
						border-bottom: 16rpx solid transparent;
						border-radius: 50%;
					}

					.img-2 {
						position: absolute;
						top: 50%;
						left: 50%;
						transform: translate(-50%, -50%);
						z-index: 6;
						width: 58rpx;
						height: 58rpx;
						border-right: 6rpx solid #7b7b7b;
						border-left: 6rpx solid transparent;
						border-top: 6rpx solid transparent;
						border-bottom: 6rpx solid transparent;
						border-radius: 50%;
					}

					.img-3 {
						position: absolute;
						top: 50%;
						left: 50%;
						transform: translate(-50%, -50%);
						z-index: 2;
						width: 84rpx;
						height: 84rpx;
						border-right: 6rpx solid #7b7b7b;
						border-left: 6rpx solid transparent;
						border-top: 6rpx solid transparent;
						border-bottom: 6rpx solid transparent;
						border-radius: 50%;
					}

					.img-2-active {
						animation: imgactive 1s ease-in-out infinite 0.4s;
					}

					.img-3-active {
						animation: imgactive 1s ease-in-out infinite 0.6s;
					}

					@keyframes imgactive {
						from {
							opacity: 0;
						}

						to {
							opacity: 1;
						}
					}
				}

				.sound-time {
					font-size: 24rpx;
				}
			}
		}

		.sound-mine {
			.sound-avatar {
				margin-left: 20rpx;
			}

			.sound-info {
				padding-right: 20rpx;
				box-sizing: border-box;
				border-radius: 10rpx;
				background: #b7dcff;

				.sound-img-mine {
					position: relative;
					transform: scale(0.6) rotate(-180deg);
				}

				.sound-time {
					margin-right: 30rpx;
				}

				&::before {
					content: '';
					position: absolute;
					top: 20rpx;
					right: -36rpx;
					border-left: 20rpx solid #b7dcff;
					border-bottom: 20rpx solid transparent;
					border-top: 20rpx solid transparent;
					border-right: 20rpx solid transparent;
				}
			}
		}

		.sound-other {
			.sound-avatar {
				margin-right: 20rpx;
			}

			.sound-info {
				padding-left: 20rpx;
				box-sizing: border-box;
				border-radius: 10rpx;
				background: #fff;

				.sound-img-other {
					position: relative;
					transform: scale(0.6);
				}

				.sound-time {
					margin-left: 35rpx;
				}

				&::before {
					content: '';
					position: absolute;
					top: 20rpx;
					left: -36rpx;
					border-left: 20rpx solid transparent;
					border-bottom: 20rpx solid transparent;
					border-top: 20rpx solid transparent;
					border-right: 20rpx solid #fff;
				}
			}
		}
	}

	.chat-type-box {
		height: 160rpx;
		display: flex;
		align-items: center;
		overflow: hidden;
		background: #e8e8e8;
		// position: fixed;
		width: 100%;
		// left: 0;
		// bottom: 0;
		// z-index: 99999;

		.chat-type-box-hidden {
			display: flex;
			align-items: center;
			flex: 1;

			.chat-type-change {
				margin: 0 20rpx;
				display: flex;
				align-items: center;

				&-svg {
					width: 50rpx;
					height: 50rpx;
				}
			}

			.chat-type-input {
				flex-grow: 1;

				.chat-type-input-text-info {
					padding: 16rpx;
					// box-sizing: border-box;
					border-radius: 10rpx;
					width: 94%;
					background: #fff;
					font-size: 24rpx !important;
					min-height: 60rpx;
					// line-height: 24rpx;
				}
			}

			.chat-type-send {
				background: #3395ff;
				border-radius: 10rpx;
				color: #fff;
				display: flex;
				align-items: center;
				margin: 0 20rpx;
				font-size: 24rpx;
				padding: 10rpx 20rpx;
			}

			.chat-type-input-sound {
				height: 60rpx;
				background: #fff;
				border-radius: 10rpx;
				color: #767676;
				flex-grow: 1;
				margin-right: 20rpx;
			}
		}
	}

	.chat-talk {
		transform: translateX(-20rpx);
		width: 100vw;
		background: #fff;

		.chat-img {
			transform: translateY(-50rpx);

			.chat-yuyin {
				margin: auto 0;
				width: 120rpx;
				height: 120rpx;
			}
		}
	}

	.talking-wave-box {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.5);
		pointer-events: none;

		.talking-wave-load {
			position: relative;
			padding: 40rpx;
			width: 250rpx;
			height: 120rpx;
			background: #7fff4a;
			border-radius: 10rpx;
			box-sizing: border-box;

			&::before {
				content: '';
				position: absolute;
				bottom: -36rpx;
				left: 50%;
				transform: translateX(-50%);
				border-left: 20rpx solid transparent;
				border-bottom: 20rpx solid transparent;
				border-top: 20rpx solid #7fff4a;
				border-right: 20rpx solid transparent;
			}

			.talk-time {
				font-size: 28rpx;
				margin-left: 16rpx;
			}

			.wave {
				width: 2rpx;
				height: 2%;
				border-radius: 100rpx;
				background-color: #616161;
			}

			.one {
				animation: yuying3 0.8s infinite 0.5s;
			}

			.two {
				animation: yuying2 0.6s infinite 0.5s;
			}

			.three {
				animation: yuying4 2.5s infinite 0.5s;
			}

			.four {
				animation: yuying2 0.9s infinite 0.5s;
			}

			.five {
				animation: yuying5 1.4s infinite 0.5s;
			}

			.six {
				animation: yuying1 1.6s infinite 0.5s;
			}

			.seven {
				animation: yuying4 0.7s infinite 0.5s;
			}

			.eight {
				animation: yuying1 1.3s infinite 0.5s;
			}

			.nine {
				animation: yuying5 1.8s infinite 0.5s;
			}

			.ten {
				animation: yuying3 1.1s infinite 0.5s;
			}

			.eleven {
				animation: yuying2 1.7s infinite 0.5s;
			}

			.twelve {
				animation: yuying1 2.1s infinite 0.5s;
			}

			.thirteen {
				animation: yuying4 1.5s infinite 0.5s;
			}

			@keyframes yuying1 {
				0% {
					height: 10%;
				}

				20% {
					height: 50%;
				}

				50% {
					height: 100%;
				}

				80% {
					height: 50%;
				}

				100% {
					height: 0%;
				}
			}

			@keyframes yuying2 {
				0% {
					height: 10%;
				}

				20% {
					height: 30%;
				}

				50% {
					height: 80%;
				}

				80% {
					height: 60%;
				}

				100% {
					height: 0%;
				}
			}

			@keyframes yuying3 {
				0% {
					height: 10%;
				}

				20% {
					height: 30%;
				}

				50% {
					height: 10%;
				}

				80% {
					height: 40%;
				}

				100% {
					height: 0%;
				}
			}

			@keyframes yuying4 {
				0% {
					height: 10%;
				}

				20% {
					height: 30%;
				}

				50% {
					height: 44%;
				}

				80% {
					height: 26%;
				}

				100% {
					height: 0%;
				}
			}

			@keyframes yuying5 {
				0% {
					height: 10%;
				}

				20% {
					height: 30%;
				}

				50% {
					height: 50%;
				}

				80% {
					height: 10%;
				}

				100% {
					height: 0%;
				}
			}
		}
	}
}

::v-deep .ui-page-body {
	margin-top: 0 !important;
}
</style>