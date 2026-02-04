<template>
	<!-- 选择弹窗 -->
	<view>
		<!-- <view v-if="showInput" @tap="onOpen">
			<view class="select-dialog-value" v-if="selectionLabels || selectionValues">{{ selectionLabels }}</view>
			<view class="select-dialog-placeholder" v-else>{{ placeholder }}</view>
		</view> -->
		<view @tap.stop="onOpen" :class="{ disabled }">
			<slot></slot>
		</view>
		<uni-popup ref="popup" type="bottom">
			<view :class="['select-dialog']">
				<view class="select-dialog-header">{{ title }}</view>
				<view class="select-dialog-content">
					<!-- <view class="select-dialog-content-title">{{title}}{{ rangeTitle }}</view> -->
					<view class="select-dialog-list" v-if="range.length">
						<view
							v-for="(item, index) in range"
							:key="index"
							@tap="onSelect(item, index)"
							:style="{ minWidth }"
							:class="['select-dialog-item', { active: isActive(item) }]">
							<view class="select-dialog-item-btn">{{ item.label }}</view>
						</view>
					</view>
					<view class="select-dialog-nodata" v-else>
						暂无数据
					</view>
				</view>
				<view class="select-dialog-footer">
					<view class="select-dialog-footer-l" @tap.stop="onClose">取消</view>
					<view class="select-dialog-footer-r" @tap.stop="onSubmit">确定</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
export default {
	props: {
		value: {
			type: [String, Number, Array],
			default: ''
		},

		// showInput: {
		// 	type: Boolean,
		// 	default: true
		// },

		// placeholder: {
		// 	type: String,
		// 	default: '请选择'
		// },

		disabled: {
			type: Boolean
		},

		minWidth: {
			type: String,
			default: '25%'
		},

		title: {
			type: String,
			default: '请选择'
		},

		multiple: {
			type: Boolean,
			default: false
		},

		range: {
			type: Array,
			default: () => ([])
		}
	},

	data() {
		return {
			selections: '',
			selectionValues: '',
			selectionLabels: ''
		}
	},

	watch: {
		value(to) {
			this.initValue(to);
		},

		range(to) {
			this.setSelections(to);
		}
	},

	created() {
		this.initValue(this.range);
	},

	methods: {
		initValue(value) {
			this.selectionValues = value;
			this.setSelections();
		},

		setSelections() {
			if (this.multiple) {
				let selections = this.selectionValues ? this.selectionValues.map(value => {
					let item = this.range.find(elm => elm.value == value);
					return item;
				}).filter(elm => !!elm) : [];
				this.selections = selections;
				this.selectionLabels = this.selections.map(elm => elm.label);
				this.selectionValues = this.selections.map(elm => elm.value);
			} else {
				let selections = this.range.find(v => v.value === this.selectionValues);
				this.selections = selections || {};
				this.selectionLabels = this.selections.label;
				this.selectionValues = this.selections.value;
			}
		},

		// 选中操作
		onSelect(item, index) {
			if (this.multiple) {
				// 多选
				let selectIndex = this.selectionValues.findIndex(v => v == item.value);
				if (selectIndex > -1) {
					this.selectionValues.splice(selectIndex, 1);
				} else {
					this.selectionValues.push(item.value);
				}
			} else {
				// 单选
				this.selectionValues = item.value;
			}
			this.setSelections();
		},

		isActive(item) {
			let index = -1;
			if (this.multiple) {
				let index = this.selectionValues.find(v => v === item.value);
				return index > -1;
			} else {
				return item.value === this.selectionValues;
			}
		},

		onOpen() {
			if (this.disabled) return;
			this.$refs.popup.open();
		},

		onClose() {
			this.$refs.popup.close();
		},

		onSubmit() {
			this.$emit('input', this.selectionValues);
			this.$emit('on-change', this.selectionValues, this.selectionLabels, this.selections);
			this.onClose();
		},
	}
}
</script>

<style lang="scss" scoped>
.disabled {
	::v-deep * {
		color: #ccc !important;
	}
}

.select-dialog {
	width: 100%;
	background-color: white;
	padding-bottom: constant(safe-area-inset-bottom);
	padding-bottom: env(safe-area-inset-bottom);

	&-value,
	&-placeholder {
		border: 1rpx solid #f0f0f0;
		border-radius: 10rpx;
		width: 100%;
		height: 58rpx;
		line-height: 58rpx;
		padding: 0 20rpx;
		background: white;
		color: #333;
	}

	&-placeholder {
		color: #888;
	}

	&-nodata {
		line-height: 300rpx;
		text-align: center;
		font-size: 24rpx;
		color: #aaa;
	}

	&-header {
		width: 100%;
		text-align: center;
		color: #333;
		font-size: 28rpx;
		line-height: 80rpx;
	}

	&-content {
		min-height: 400rpx;
		max-height: 800rpx;
		overflow-y: auto;
		padding: 20rpx 0;

		&-title {
			font-size: 28rpx;
			color: #000;
			padding: 0 20rpx;
			margin-bottom: 10rpx;
		}
	}

	&-list {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		box-sizing: border-box;
	}

	&-item {
		box-sizing: border-box;
		padding: 10rpx 20rpx;
		mix-width: 25%;
		max-width: 50%;

		&-btn {
			box-sizing: border-box;
			border-radius: 60rpx;
			text-align: center;
			background-color: #f0f0f0;
			color: #555;
			font-size: 24rpx;
			padding: 4rpx 20rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		&.active {
			.select-dialog-item-btn {
				background-color: #2A96F9;
				color: white;
			}
		}
	}

	&-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 24rpx;
		text-align: center;

		&-l {
			flex: 1;
			line-height: 80rpx;
			color: #555;
			background-color: #f0f0f0;
		}

		&-r {
			flex: 1;
			color: white;
			line-height: 80rpx;
			background-color: #287FF9;
		}
	}
}
</style>
