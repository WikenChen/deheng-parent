<template>
    <ui-scroll-page @refresh="refresh" @lower="nextPage">
        <view style="padding: 0 30rpx">
            <template v-if="listData.length > 0">
                <record-item v-for="(item, index) in listData" :item="item" :key="index" />
            </template>
            <ui-empty v-if="listData.length == 0" />
        </view>
    </ui-scroll-page>
</template>

<script>
import * as chatApi from '@/plugins/api/chatService.js';
// import uiPageMixin from '@/plugins/mixins/ui-page-mixin.js';
import { commonMixin } from '@/plugins/mixin.js';
import recordItem from './components/record-item.vue';

export default {
    props: {
        config: Object
    },

    components: {
        recordItem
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
            }
        },

        // 获取数据
        async getList() {
            // return { data: { code: 1, data: { count: 2, rows: [{ pay_time: 0 }, { pay_time: 1 }] } } };
            // if (!this.config.appId) return;
            return chatApi.getGiftList({
                ...this.searchData,
                ...this.userParams
            });
            // this.formatData(data.data);
        }
    }
};
</script>