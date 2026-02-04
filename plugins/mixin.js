// import Vue from 'vue';
import http from '@/plugins/http.js';
import config from '@/plugins/config.js';
import md5 from 'js-md5';
import * as commonApi from '@/plugins/api/common.js';
import * as chatApi from '@/plugins/api/chatService.js';
export const commonMixin = {
	data() {
		return {
			modules: [],
			statusName: '',

			titleBar: 0,
			isNull: false,
			loadingData: false, //防止列表滑到底部之后，多次请求
			scrollHeight: 0,
			tableData: [],
			isDoRefresh: false,
			inputKeywords: false,
			searchData: {
				keywords: '',
				page: 1,
				limit: 10,
			},
			maxPage: 0,

			//新增或者编辑之后,滚回到顶部
			oldScrollTop: 0,
			scrollTop: 0,
			loadingType: 0
		};
	},
	watch: {
		searchData: {
			handler(newVal, oldVal) {
				if (newVal.keywords !== '') {
					this.inputKeywords = true;
				} else {
					this.inputKeywords = false;
				}
			},
			deep: true
		}
	},
	onShow() {
		let pages = getCurrentPages();
		let currPage = pages[pages.length - 1];
		// #ifdef H5
		if (currPage.isDoRefresh == true) {
			currPage.isDoRefresh = false;
			//视图会发生重新渲染
			this.scrollTop = this.oldScrollTop;
			//当视图渲染结束 重新设置为0
			this.$nextTick(() => {
				this.scrollTop = 0;
			});
			this.onSearch();
		} else {
			//不用刷新
		}
		// #endif
	},
	methods: {
		getStatusName(name) {
			let modules = Vue.prototype.returnRouteInfo(name)['children'];
			let page = getCurrentPages();
			let route = page[page.length - 1].$page.fullPath;
			modules.forEach(v => {
				v.route !== '' ? this.modules.push(v) : '';
				if (route === v.route) {
					this.statusName = v['text'];
				}
			});
		},

		getData(eventType) {
			if (eventType == true) {
				eventType = true
			} else {
				eventType = false
			}
			this.isNull = false;
			return new Promise((resolve, reject) => {
				this.loadingData = true;
				this.loadingType = 1;
				http.postByToken(this.postUrl, this.searchData).then(successData => {
					let res = successData.data
					resolve();
					this.loadingData = false;
					if (res.data.count === 0) {
						this.loadingType = 2;
						this.isNull = true;
						return false;
					}
					this.maxPage = Math.ceil(res.data.count / this.searchData.limit);
					// eventType true 下拉加载数据  false 常规获取数据
					if (eventType) {
						this.tableData = this.tableData.concat(res.data.rows);
					} else {
						this.tableData = res.data.rows
					}
					if (res.data.rows.length < this.searchData.limit) {
						this.loadingType = 2;
						return false;
					}
					this.loadingType = 0;
				})
			})
		},

		loadMore() {
			//防止列表滑到底部之后，多次请求
			if (!this.loadingData) {
				this.loadingData = true;
				if (this.tableData.length) {
					this.searchData.page++;
					if (this.searchData.page > this.maxPage) {
						this.loadingData = false;
						this.loadingType = 2;
						uni.showToast({
							title: '没有更多数据了',
							icon: 'none'
						})
						return false;
					}
				}
				this.getData(true).then(() => {
					this.loadingData = false;
				});
			}
		},
		initHeight(mainClassName, searchClassName) {
			setTimeout(() => {
				let mainHeight = 0;
				let main = uni.createSelectorQuery().in(this).select(mainClassName);

				if (main) {
					main.boundingClientRect(mainData => { //data - 各种参数
						console.log(mainData)
						if (mainData) {
							mainHeight = mainData.height;
							if (searchClassName) {
								let info = uni.createSelectorQuery().in(this).select(searchClassName);
								info.boundingClientRect(infoData => { //data - 各种参数
									console.log(infoData)
									if (infoData) {
										this.scrollHeight = mainHeight - infoData.height;
										console.log(this.scrollHeight)
									}
								}).exec();
							} else {
								this.scrollHeight = mainHeight;
							}
						}
					}).exec();
				}
			}, 500);
		},

		onSearch(obj) {
			this.searchData = { ...this.searchData, ...obj }
			console.log(this.searchData);
			this.isNull = false;
			this.searchData.page = 1;
			this.tableData = [];
			this.loadingType = 0;
			this.getData();
		},

		onClearAll() {
			this.isNull = false;
			this.searchData.keywords = '';
			for (var key in this.searchData) {
				if (key != 'page' && key != 'limit') {
					if (Array.isArray(this.searchData[key])) {
						this.searchData[key] = [];
					} else {
						this.searchData[key] = '';
					}
				}
			}

			this.searchData.page = 1;
			this.tableData = [];
			this.loadingType = 0;
			this.getData();
		},

		onClearKeywords() {
			this.isNull = false;
			this.searchData.keywords = '';
			this.searchData.page = 1;
			this.tableData = [];
			this.loadingType = 0;
			this.getData();
		},

		scroll(e) {
			//记录scroll  位置
			this.oldScrollTop = e.detail.scrollTop
		},

		onRemove(url, id) {
			var self = this;
			let data = {};
			if (typeof id === 'object') {
				for (let i in id) {
					data[i] = id[i];
				}
			} else {
				data['id'] = id;
			}
			uni.showModal({
				title: '提示',
				content: '确定撤销么',
				success: res => {
					if (res.confirm) {
						http.postByToken(url, data).then(res => {
							uni.showToast({
								title: res.data.message,
								duration: 1000,
								icon: 'none'
							});
							if (res.data.code == 1) {
								setTimeout(() => {
									self.tableData = [];
									self.searchData.page = 1;
									self.getData();
								}, 1000);
							}
						});
					}
				}
			});
		},
	},
}

export const noListOfBarMixin = {
	data() {
		return {
			titleBar: 0,
		};
	},
	mounted() {
		var _this = this;
		// 获取手机状态栏高度
		uni.getSystemInfo({
			success: function (data) {
				// 将其赋值给this
				_this.titleBar = data.statusBarHeight;
			}
		})
	}
}

export const backToRefreshMixin = {
	methods: {
		returnPrevPage() {
			var pages = getCurrentPages();
			var currPage = pages[pages.length - 1]; //当前页面
			var prevPage = pages[pages.length - 2]; //上一个页面
			//直接调用上一个页面的setData()方法，把数据存到上一个页面中去
			try {
				prevPage.isDoRefresh = true;
			} catch (e) {
				//TODO handle the exception
			}
		},
	}
}

export const uploadMixin = {
	data() {
		return {
			ossSign: {}
		}
	},
	methods: {
		getOssPolicy() {
			return new Promise((resolve, reject) => {
				if (Object.keys(this.ossSign).length > 0) {
					resolve(this.ossSign);
				} else {
					http.postByToken('/exempt/oss/policy').then(res => {
						this.ossSign.Policy = res.data.policy;
						this.ossSign.Signature = res.data.signature;
						this.ossSign.accesskeyid = res.data.accesskeyid;

						resolve(this.ossSign);
					})
				}
			});

		},
		uploadToOss(file) {
			return this.getOssPolicy().then(sign => {
				let corpId = this.$store.state.corp_id;
				let timestamp = (new Date()).valueOf();
				let fileName = `${corpId}/${timestamp}.${file.file_ext}`;

				let data = {
					'Key': fileName, //OSS存储路径/图片名称 => 如：task/test.jpg
					'OSSAccessKeyId': sign.accesskeyid, //OSS控制台获取
					'Policy': sign.Policy, //后端Base64编码格式的授权策略 用于签名
					'Signature': sign.Signature, //服务端返回的签名内容
					'Success_Action_Status': '200', //让服务端返回200,不然，成功上传图片后阿里默认返回statusCode: 204
				};
				return new Promise(function (resolve, reject) {
					uni.uploadFile({
						url: config.ossUrl,
						name: 'file',
						filePath: file['file_path'],
						formData: data,
						success: (res) => {
							if (fileName) {
								file['file_path'] = config.zlc100.domain + fileName;
							}
							resolve(file);
						}
					});
				})
			})
		}
	}
}

// export const listMixin = {
// 	data() {
// 		return {
// 			searchData: {
// 				keywords: '',
// 				page: 1,
// 				limit: 20,
// 			},
// 			listData: [],
// 			listCount: 0,
// 			navStyle: 'transparent'
// 		}
// 	},
// 	computed: {
// 		listPage() {
// 			return Math.ceil(this.listCount / this.searchData.limit);
// 		}
// 	},
// 	watch: {
// 		listData(lists) {
// 			if (lists.length < 1) {
// 				this.searchData.page = Math.max(--this.searchData.page, 1);
// 			}
// 		}
// 	},
// 	onPullDownRefresh() {
// 		this.refresh(() => {
// 			setTimeout(function () {
// 				uni.stopPullDownRefresh();
// 			}, 200);
// 		})
// 	},
// 	onReachBottom() {
// 		console.log("onReachBottom")
// 		this.nextPage()
// 	},
// 	onPageScroll(e) {
// 		if (e.scrollTop > 0) {
// 			this.navStyle = 'light'
// 		} else {
// 			this.navStyle = 'transparent'
// 		}
// 	},
// 	methods: {
// 		async getList() { },
// 		async getData() {
// 			this.getList().then(res => {
// 				if (res.code == 1) {
// 					this.listCount = res.data.count;
// 					if (this.listCount > 0) {
// 						this.listData = [...this.listData, ...res.data.rows];
// 					} else {
// 						this.listData = [];
// 					}
// 				} else {
// 					uni.showModal({
// 						content: res.message,
// 						showCancel: false
// 					})
// 				}

// 			}).catch(err => {
// 				console.log(err)
// 			})
// 		},
// 		async nextPage() {
// 			if (this.listPage > this.searchData.page) {
// 				this.searchData.page++;
// 				await this.getData();
// 			} else {
// 				uni.showToast({
// 					title: '没有数据了~~',
// 					duration: 2000
// 				})
// 			}
// 		},
// 		async prevPage() {
// 			this.searchData.page--;
// 			if (this.searchData.page < 1) {
// 				this.searchData.page = 1;
// 				return false;
// 			}
// 			await this.getData();
// 		},
// 		async refresh(callback) {
// 			this.listData = []
// 			this.searchData.page = 1;
// 			await this.getData();
// 			if (callback) callback();
// 		}
// 	}
// }

//页面通讯,可传对象
export const eventCananeMixin = {
	data() {
		return {
			// eventCananel: null
		};
	},

	methods: {
		// 跳转传参
		onNavigateTo(url, params) {
			uni.navigateTo({
				url,
				events: {
					//监听目标页面返回来的事件
					onBackEvent: this.onBackEvent
				},
				success: ({ eventChannel }) => {
					eventChannel.emit('onEventChannel', params);
				}
			});
		},

		// 目标页返回接收参数，判断页面是否需要刷新
		onBackEvent(data) { },

		// 设置接收监听 目标页面使用
		onEventChannel() {
			const eventChannel = this.getOpenerEventChannel()
			if (eventChannel.on) {
				eventChannel.once('onEventChannel', this.getEventParams);
			}
		},

		// 获取跳转参数  目标页面使用
		getEventParams(data) { },

		// 返回上一页，调用跳转监听  目标页面使用,通知上一页刷新数据
		onBack(data, timestamp = 500, delta = 1) {
			const eventChannel = this.getOpenerEventChannel()
			setTimeout(() => {
				uni.navigateBack({
					delta,
					success: () => {
						eventChannel && eventChannel.emit('onBackEvent', data);
					}
				});
			}, timestamp);
		}
	}
}


// 支付
export const payMixin = {
	data() {
		return {
			payConfig: {},
			payConfigLoading: true,
		}
	},
	methods: {
		async getWxConfig(callback) {
			const res = await commonApi.getWxConfig({
				url: location.href
			});

			this.payConfig = {
				...res.data.data
			};
			this.$emit('on-config', this.payConfig);

			this.$wx.config({
				...res.data.data,
				debug: false,
				jsApiList: ['chooseWXPay', 'chooseImage'],
				openTagList: ['wx-open-launch-weapp']
			});

			this.$wx.ready(() => {
				try {
					callback.call(this);
				} catch (e) { }
			});

			this.$wx.error((err) => {
				this.payConfigLoading = false;
			});
		},

		async chatPay(params) {
			const res = await chatApi.orderCreate(params);
			uni.setStorageSync('payInfo', res.data.data);
			if (res.data.code == 1) {
				this.onPay(res.data.data.pay_data, this.$path.chatPaySuccess);
			} else {
				uni.showToast({
					title: res.data.message,
					icon: 'none'
				});
				return;
			}
		},

		async onPay(data, redirect) {
			// #ifdef H5
			this.$wx.chooseWXPay({
				timestamp: data.timestamp,
				nonceStr: data.nonceStr,
				package: data.package,
				signType: data.signType,
				paySign: data.paySign, // 支付签名
				success: res => {
					// 支付成功后的回调函数
					console.log(res);
					uni.redirectTo({
						url: redirect
					});
				},
				fail: (err) => {
					uni.showToast({
						title: '支付失败',
						icon: 'none'
					});
					return;
				}
			});
			// #endif
		},
	}
}

export const watermarkMixin = {
	data() {
		return {
			waterMarkData: null,
			hasWaterMarkData: [], //打印过的，跨页的情况下用来判断是否已经打印过
		}
	},
	onLoad() {

	},
	methods: {
		// 添加水印
		addWatermark(src, pageIndex) {
			return new Promise((resolve, reject) => {
				uni.getImageInfo({
					src: src,
					success: (img) => {
						this.canvasUpdateKey = Date.now();  // 更新key值强制重新渲染
						// 确保canvas尺寸更新
						this.imgWidth = img.width;
						this.imgHeight = img.height;

						// 显示Canvas并等待DOM更新
						this.showCanvas = true;
						setTimeout(() => {
							const ctx = uni.createCanvasContext('watermarkCanvas', this);

							// 清空画布
							ctx.clearRect(0, 0, this.imgWidth, this.imgHeight);

							ctx.drawImage(img.path, 0, 0, this.imgWidth, this.imgHeight);

							const el = this.waterMarkData[pageIndex].pos_list;
							ctx.setFillStyle('rgba(255, 0, 0, 1)');
							ctx.fontFamily = 'SimHei';
							el.forEach(waterMarkEl => {
								// 分数水印
								if (waterMarkEl.text) {
									const lines = waterMarkEl.text.split(/\r?\n/);	//按 \r\n分割文本为多行
									ctx.setFontSize(waterMarkEl.font_size);
									lines.forEach((line, index) => {
										let textY;
										if (waterMarkEl.relationship !== 0) {	//有背景框的

											const textWidth = ctx.measureText(line).width; // 文字宽度
											const padding = waterMarkEl.relationship;

											// 计算背景框位置
											const bgX = waterMarkEl.left - padding;
											const bgY = waterMarkEl.top - waterMarkEl.font_size - padding;
											const bgWidth = textWidth + 2 * padding;
											const bgHeight = waterMarkEl.font_size + 2 * padding;

											// 绘制半透明黄色背景
											ctx.save();
											ctx.setFillStyle('rgba(255, 255, 170, 0.3)');
											ctx.fillRect(bgX, bgY, bgWidth, bgHeight);
											ctx.restore();

											textY = waterMarkEl.top;

										} else {	// 无背景框
											textY = waterMarkEl.top + (index * waterMarkEl.font_size);
										}

										// 绘制文字
										ctx.fillText(line, waterMarkEl.left, textY);
									});
								}

								// 选择题框选水印
								if (waterMarkEl.answer) {
									const optArr = waterMarkEl.answer.options, optChecked = waterMarkEl.answer.checked;
									//获取正确答案的索引数组
									const optChenkIndexs = optChecked.map(item => optArr.indexOf(item));
									//获取已选答案的索引数组
									const optSelected = waterMarkEl.answer.selected ? waterMarkEl.answer.selected.split(",").map(item => optArr.indexOf(item)) : [];
									optSelected.forEach(optEl => {
										ctx.strokeStyle = optChenkIndexs.includes(optEl) ? "green" : "red";
										const optW = (waterMarkEl.width / optArr.length);
										const interval = optW / 8;	//空出一点边距，避免框与框之间贴在一起
										const optLeft = waterMarkEl.left + (optW * optEl)
										ctx.strokeRect(optLeft + interval, waterMarkEl.top + interval, optW - interval, waterMarkEl.height - interval);
									})
								}

								// 移动端水印
								if (waterMarkEl.mark_path_list) {
									waterMarkEl.mark_path_list.forEach(phoneWater => {
										ctx.drawImage(phoneWater.mark_path.file_path, phoneWater.left, phoneWater.top, phoneWater.mark_path_area.width, phoneWater.mark_path_area.height);
									})
								}

								// pc水印
								if (waterMarkEl.mark_position_list) {
									waterMarkEl.mark_position_list.forEach((otherWaterMarkEl, otherWaterMarkIndex) => {
										if (otherWaterMarkEl.name === 'InputBox') {
											ctx.setFontSize(otherWaterMarkEl.font_size);
											const textareaVal = otherWaterMarkEl.value.split("\n");
											textareaVal.forEach((textItem, textIndex) => {
												ctx.fillText(
													textItem,
													otherWaterMarkEl.left,
													otherWaterMarkEl.top + (textIndex * (otherWaterMarkEl.font_size + 4))
												);
											})
										} else {
											ctx.drawImage(`/static/images/icons/exam/icon-${otherWaterMarkEl.name}.png`, otherWaterMarkEl.left, otherWaterMarkEl.top, otherWaterMarkEl.width, otherWaterMarkEl.height);
										}
									})
								}
							});

							// 使用同步绘制确保执行
							ctx.draw(true, () => {
								uni.canvasToTempFilePath({
									canvasId: 'watermarkCanvas',
									destWidth: this.imgWidth,  // 指定输出尺寸
									destHeight: this.imgHeight,
									quality: 1, // 最高质量
									success: (res) => {
										// #ifdef H5
										this.showCanvas = false;
										console.log("成功", res)
										resolve(res.tempFilePath);
										// #endif

										// #ifdef APP-PLUS
										plus.io.resolveLocalFileSystemURL(res.tempFilePath, function (entry) {
											entry.file(function (file) {
												var fileReader = new plus.io.FileReader();
												fileReader.onloadend = function (evt) {
													var base64 = evt.target.result;
													this.showCanvas = false;
													console.log("成功", res)
													resolve(base64);
												};
												fileReader.readAsDataURL(file); // 读取文件并将其转换为Base64
											}, function (e) {
												console.error("Error reading file:", e.message);
											});
										}, function (e) {
											console.error("Failed to resolve the file system URL:", e.message);
										});
										// #endif
									},
									fail: (err) => {
										this.showCanvas = false;
										console.log("失败", err)
										reject(err);
									}
								}, this);
							});
						}, 300);


					},
					fail: function (err) {
						console.log(err)
						reject(err);
					}
				});
			})
		},
	}
}