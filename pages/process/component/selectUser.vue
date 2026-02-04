<template>
	<view class="flex-box">
		<view @tap="onPreview(user)" class="selected-box" v-for="(user, key) in selectedData" :key="key">
			<image v-if="user.photo.length" :src="user.photo[0]['file_path']" mode="aspectFit" />
			<image v-else src="@/static/images/default_head.png" />
			<view class="selected-box-avatar">{{ user.full_name }}</view>
			<image v-if="!readonly" class="uni-i" src="@/static/images/icons/close.png" @tap.stop="onRemove(key)"
				style="position: absolute;width:30rpx;height:30rpx;top:-10rpx;right:-10rpx;"></image>
		</view>

		<view style="position: relative;" class="selected-box" v-if="showSelectBotton" @tap="dialogVisible">
			<view class="border-cross"></view>
			<view class="border-cross broder-cross-rotate">
			</view>
		</view>

		<xy-dialog ref="xyDialog" @confirmButton="onReturn">
			<radio-group :value="selectType" v-if="type == 1" class="select-type">
				<radio :label="1">上级（ 自动设置通讯录中的上级领导为审批人 ）</radio>
				<br />
			</radio-group>
			<hr v-if="type == 1" />
			<view v-if="selectType == 2">
				<input style="text-align: center;border-bottom: 1px solid #efefef;" size="mini" placeholder="输入关键字过滤" v-model="filterText" />
				<scroll-view scroll-y="true" style="height: 20rem; margin-top: 40rpx;">
					<checkbox-group v-if="multiple == true" class="user-list" @change="choosePeople">
						<template v-for="(userzz, keyss) in userData">
							<label class="user-list-item-personal" v-if="userzz.display == true" :key="keyss" style="margin-bottom: 10rpx;">
								<view :data-radio="keyss" :data-ukey="userzz.uid" class="user-info">
									<image :data-radio="keyss" :data-ukey="userzz.uid" v-if="userzz.photo.length" mode="aspectFill"
										:src="userzz.photo[0]['file_path']" />
									<image :data-radio="keyss" :data-ukey="userzz.uid" v-else src="@/static/images/default_head.png" />
									<text :data-radio="keyss" :data-ukey="userzz.uid">{{ userzz.full_name }}</text>
								</view>
								<view :data-radio="keyss" :data-ukey="userzz.uid" class="check">
									<checkbox :checked="userzz.checked" style="padding-top: 20rpx;" :data-radio="keyss" :data-ukey="userzz.uid"
										:value="String(userzz.uid)" />
								</view>
							</label>
						</template>
					</checkbox-group>

					<radio-group v-if="multiple == false" class="user-list" @change="choosePeople">
						<template v-for="(user, keyzz) in userData">
							<label class="user-list-item-personal" v-if="user.display == true" :key="keyzz" style="margin-bottom: 10rpx;">
								<view :data-radio="keyzz" :data-ukey="user.uid" class="user-info">
									<image :data-radio="keyzz" :data-ukey="user.uid" v-if="user.photo.length" mode="aspectFill"
										:src="user.photo[0]['file_path']" />
									<image :data-radio="keyzz" :data-ukey="user.uid" v-else src="@/static/images/default_head.png" />
									<text :data-radio="keyzz" :data-ukey="user.uid">{{ user.full_name }}</text>
								</view>
								<view :data-radio="keyzz" :data-ukey="user.uid" class="check">
									<radio style="padding-top: 20rpx;" :data-radio="keyzz" :data-ukey="user.uid" :value="String(user.uid)">&nbsp;
									</radio>
								</view>
							</label>
						</template>
					</radio-group>
				</scroll-view>
			</view>
		</xy-dialog>
	</view>
</template>

<script>
import xyDialog from './xy-dialog.vue';
import http from '@/plugins/http.js';

export default {
	components: {
		xyDialog,
	},
	props: {
		multiple: {
			type: Boolean,
			default: true
		},
		value: [String, Number, Array],
		readonly: {
			type: Boolean,
			default: false
		},
		type: {
			type: Number,
			default: 0
		},
	},
	data() {
		return {
			selectType: 2,
			leader: {
				photo: '@/static/images/default_head.png',
				full_name: '上级',
				type: 'leader'
			},
			userData: [], //所有人的列表
			selectedData: [], //显示选择的人的列表
			selectUidArr: [], //选择的uid
			selectUidArrOnReturn: [],
			filterText: '', //搜索的名字
			showSelectBotton: true, //是否显示十字框
		};
	},
	watch: {
		filterText(val) {
			//搜索
			this.userData.forEach((item, index) => {
				this.userData[index]['display'] = true;
				if (item.full_name != null && item.full_name != 'NULL' && item.full_name != '') {
					if (item.full_name.indexOf(val) == -1) {
						this.userData[index]['display'] = false;
					}
				} else {
					this.userData[index]['display'] = false;
				}
			});
		},
		value(val) {
			this.onInitPeople(String(val));
		},
	},
	mounted() {
		let data = uni.getStorageSync(this.$store.state.key);
		if (data.uid) {
			this.getBookAllList();
		}
	},
	methods: {
		onInitPeople(val) {
			if (this.readonly) {
				this.showSelectBotton = false;
			} else {
				if (!this.multiple && val.split(',').filter(v => v != '').length >= 1) {
					this.showSelectBotton = false;
				} else {
					this.showSelectBotton = true;
				}
			}

			this.userData.forEach(user => {
				this.$set(user, 'checked', false);
			});


			this.selectUidArr = val ? val.split(',') : [];
			this.selectedData = [];
			this.selectUidArr.forEach(item => {
				if (item.indexOf('leader') != -1) {
					this.selectedData.push(this.leader);
				} else {
					this.userData.forEach((user, index) => {
						if (Number(user['uid']) == Number(item)) {
							this.$set(user, 'checked', true);
							this.selectedData.push(user);
						}
					});
				}
			});
		},

		getBookAllList() {
			let userData = this.$store.state.SelectUserUserData;
			if (userData && userData.length > 0) {
				this.userData = JSON.parse(userData);
				this.onInitPeople(String(this.value));
			} else {
				// { status: 0 }
				http.postByToken('/parent/user/personnel', { status: 0 }).then(res => {
					let userArr = res.data.data;
					userArr.forEach((item, index) => {
						userArr[index]['display'] = true;
					});
					this.userData = userArr;
					this.$store.state.SelectUserUserData = JSON.stringify(this.userData);
					this.onInitPeople(String(this.value));
				});
			}
			this.userData.forEach((item, index) => {
				this.$set(item, 'checked', false);
				item.uid = String(item.uid);
			});
		},

		onPreview(file) {
			let imgData = [];
			this.selectedData.forEach((item, index) => {
				item.photo.length ? imgData.push(item.photo[0]['file_path']) : '';
			});
			if (imgData.length) {
				let current = file.photo[0]['file_path'];
				uni.previewImage({
					current: current,
					urls: imgData
				});
			}
		},

		onRemove(userKey) {
			this.selectUidArr.splice(userKey, 1);
			this.userData.forEach((item, index) => {
				if (this.selectUidArr.length == 0) {
					this.$set(item, 'checked', false);
				} else {
					this.selectUidArr.forEach((v, i) => {
						if (v.includes(item.uid)) {
							this.$set(item, 'checked', true);
						} else {
							this.$set(item, 'checked', false);
						}
					});
				}
			});
			this.onReturn(this.selectUidArr);
		},

		onReturn(data) {
			if (!data) {
				data = this.selectUidArrOnReturn
			}
			this.$emit('input', data.join(','));
		},

		choosePeople(e) {
			if (this.multiple) {
				let curUids = JSON.parse(JSON.stringify(this.selectUidArr));
				let changeUids = JSON.parse(JSON.stringify(e.detail.value));
				// changeUids.concat(curUids)
				this.selectUidArrOnReturn = JSON.parse(JSON.stringify([...new Set([...curUids, ...changeUids])]));
				console.log(this.selectUidArrOnReturn, this.selectUidArr, changeUids, curUids, 9999);
				// //主要是保持好选择的顺序
				// if (changeUids.length > curUids.length) {
				// 	//增加人
				// 	this.selectUidArr = [...new Set([...curUids, ...changeUids])];
				// } else {
				// 	//减少人
				// 	let set1 = new Set(curUids);
				// 	let set2 = new Set(changeUids);
				// 	let del = Array.from(new Set([...set1].filter(x => !set2.has(x))));
				// 	this.selectUidArr = curUids.filter(v => v != del).filter(v => v != '');
				// }
			} else {
				this.selectUidArr = [];
				this.selectUidArr.push(e.detail.value);
			}
		},

		dialogVisible() {
			this.$refs.xyDialog.showDialog();
		},
	}
};
</script>

<style lang="scss" scoped="scoped">
.user-list {
	display: flex;
	align-items: center;
	justify-content: left;
	height: 100rpx;
	width: 100%;
	padding: 20rpx;
	flex-wrap: wrap;
	box-sizing: border-box;

	.user-list-item-personal {
		width: 100%;
		display: flex;
		justify-content: space-between;

		.user-info {
			display: flex;
			align-items: center;
			flex-grow: 1;

			image {
				width: 80rpx;
				height: 80rpx;
				margin-right: 20rpx;
			}
		}
	}
}

.select-type .el-radio {
	line-height: 70rpx;
}

.flex-box {
	display: flex;
	margin-top: 6rpx;
	justify-content: flex-start;
	flex-wrap: wrap;
	padding-left: 20rpx;

	//成员选择框
	.selected-box {
		border: 1px solid #e6e6e6;
		border-radius: 6rpx;
		width: 100rpx;
		height: 100rpx;
		margin: 10rpx 20rpx 10rpx 0;
		position: relative;
		display: flex;
		text-align: center;
		align-items: center;
		justify-content: flex-start;
		position: relative;

		.uni-i {
			background: #fff;
			position: absolute;
			right: -16rpx;
			top: -16rpx;
			border-radius: 50%;
			text-align: center;
		}

		.selected-box-avatar {
			position: absolute;
			bottom: 0;
			left: 0;
			width: 100%;
			text-align: center;
			background: rgba(0, 0, 0, 0.4);
			font-size: 24rpx;
			color: #fff;
			border-bottom-left-radius: 6rpx;
			border-bottom-right-radius: 6rpx;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
		}

		image {
			width: 100rpx;
			height: 100rpx;
		}
	}
}

.border-cross {
	position: absolute;
	height: 1px;
	width: 50%;
	background: #ddd;
	top: 50rpx;
	left: 26rpx;
}

.broder-cross-rotate {
	transform: rotate(90deg);
	transform-origin: 50% 50%;
}
</style>