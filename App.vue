<script>
export default {
	onLaunch({ query }) {
		if (query.appid) {
			uni.setStorageSync('wxAppId', query.appid);
		}
		if (query.student_id) {
			this.$store.commit('setStudentId', query.student_id)
		}
	},
	onShow() {
		this.$store.dispatch('checkLogin');
	}
}
</script>

<style lang="scss">
page {
	background: #f7f7f7;
	font-size: 26rpx;
}

@import '@/static/fontawesome/font-awesome.css';
</style>