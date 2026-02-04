<template>
	<view class="parent-setting-page">
		<ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="家长设置">
			<view>
				<template v-for="(item, index) in tableData" :key="index">
					<ParentSettingItem :item="item" @on-delete="onDelete" />
				</template>
				<ui-empty v-if="tableData.length == 0" />
			</view>
			<view class="tip-text" v-if="studentConfigMode.parent_charge_mode == '1'">
				最多可绑定{{ studentConfigMode.parent_limit_num }}位家长,如需切换家长,请先删除原有的家长后添加</view>
			<view slot="footer" class="app-footer" style="margin-bottom: 40rpx;">
				<view class="app-footer-item app-footer-item--primary" @tap="onDialogOpen" :class="{ disabled: studentConfigMode.parent_charge_mode == '1' && tableData.length >= studentConfigMode.parent_limit_num }">添加家长</view>
			</view>
		</ui-page>
		<ParentSettingDialog ref="dialog" @on-confirm="onSuccess" />
	</view>
</template>

<script>
// import listMixin from '@/plugins/mixins/list-mixin.js';
import * as guardianApi from '@/plugins/api/guardian.js';
import ParentSettingItem from './components/parent-sestting-item.vue';
import ParentSettingDialog from './components/parent-setting-dialog.vue';
import * as featureSubscriptionApi from '@/plugins/api/featureSubscription.js';

export default {

	components: {
		ParentSettingItem,
		ParentSettingDialog
	},

	computed: {
		userInfo() {
			return this.$store.getters.userInfo;
		},

		studentInfo() {
			return this.$store.getters.studentInfo;
		}

	},
	data() {
		return {
			studentConfigMode: {
				parent_charge_free: '',
				parent_charge_mode: '',
				parent_limit_num: '',
			},
			tableData: []
		};
	},

	onLoad(params) {
		// 添加家长时，自动打开弹窗
		if (params.showModal) {
			this.$nextTick(() => {
				this.$refs.dialog.onOpen()
			})
		}
		this.getData()
		this.getCurrentStudentConfigMode()
	},

	methods: {
		// 是否需要收费
		async isPaymentRequired(params) {
			const res = await featureSubscriptionApi.isPaymentRequired(params)
			return res.data.data.need_pay

		},
		async onSuccess(data) {
			const params = data.data
			// 家长是否需要订阅
			let flag = await this.isPaymentRequired({
				student_id: this.studentInfo.student_id,
				parent_uid: params.parent_uid,
				module_code: "modules-chat-service",
			})
			if (flag) {
				uni.navigateTo({
					url: `/pages/feature-center/feature-subscription?parent_name=${this.studentInfo.parent_name}&parent_uid=${params.parent_uid}`
				});
			}
			this.getData()
		},
		// 获取当前学生配置模式
		async getCurrentStudentConfigMode() {
			const res = await featureSubscriptionApi.getCurrentStudentConfigMode({
				student_id: this.studentInfo.student_id
			})
			this.studentConfigMode = res.data.data
		},
		async getData() {
			const {
				data
			} = await guardianApi.getGuardianList();
			this.tableData = data.data;
		},

		onDelete(params) {
			uni.showModal({
				title: '提示',
				content: '确认删除吗？',
				cancelText: '取消',
				confirmText: '确定',
				success: res => {
					if (res.confirm) {
						this.onDeleteConfirm(params);
					}
				}
			});
		},

		async onDeleteConfirm(params) {
			try {
				const {
					data
				} = await guardianApi.deleteGuardian({
					id: params.id
				});
				uni.showToast({
					title: '删除成功',
					icon: 'none'
				});
				this.getData();
			} catch (e) {
				uni.showToast({
					title: e.message,
					icon: 'none'
				});
			}
		},

		onDialogOpen() {
			if (this.studentConfigMode.parent_charge_mode == '1' && this.tableData.length >= this.studentConfigMode.parent_limit_num) {
				uni.showToast({
					title: '家长人数到达上限',
					icon: 'none',
				});
			} else {
				this.$refs.dialog.onOpen();
			}
		}

	},

}
</script>

<style lang="scss" scoped>
.parent-setting-page {
	.tip-text {
		font-size: 24rpx;
		font-family: Source Han Sans CN;
		font-weight: 400;
		color: #A0A4A9;
		line-height: 36rpx;
		margin: 20rpx 30rpx;
	}
}
</style>