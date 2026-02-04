<template>
    <ui-scroll-page @refresh="refresh" @lower="nextPage">
        <view style="padding: 0 30rpx">
            <template v-if="listData.length > 0">
                <recharge-item v-for="(item, index) in listData" :item="item" :key="index" />
            </template>
            <ui-empty v-if="listData.length == 0" />
        </view>
    </ui-scroll-page>
</template>

<script>
import * as chatApi from '@/plugins/api/chatService.js';
// import listMixin from '@/plugins/mixins/list-mixin.js';
// import uiPageMixin from '@/plugins/mixins/ui-page-mixin.js';
import rechargeItem from './components/recharge-item.vue';
import { commonMixin } from '@/plugins/mixin.js'

export default {
    props: {
        config: Object
    },

    components: {

        rechargeItem
    },

    mixins: [commonMixin],

    data() {
        return {
            mergeKey: 'order_id',
            userParams: {}
        };
    },

    computed: {
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },

    created() {
        this.setUserParams();
        this.refresh();
    },

    methods: {
        setUserParams() {
            this.userParams = {
                user_type: '2',
                user_id: this.studentInfo.student_id,
                user_name: this.studentInfo.student_name,
                order_type: '0',
            }
        },

        // 获取数据
        async getList() {
            // if (!this.config.appId) return;
            return chatApi.getOrderList({
                pay_status: 1,
                ...this.searchData,
                ...this.userParams
            });
            // this.formatData(data.data);
        }
    }
};
</script>
