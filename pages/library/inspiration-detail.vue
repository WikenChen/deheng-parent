<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="心得详情">
        <view class="p20">
            <list-inspiration :item="item" :type="2" @onChange="getDetail" />
            <view v-if="item.comment_lists.length > 0">
                <view class="app-title app-title--line">教师点评</view>
                <list-comment :item="row" v-for="(row, index) in item.comment_lists" :key="index"></list-comment>
            </view>
            <view v-if="item.praise_lists.length > 0">
                <view class="app-title app-title--line">点赞记录</view>
                <list-praise :item="row" v-for="(row, index) in item.praise_lists" :key="index"></list-praise>
            </view>
        </view>
        <view class="app-footer" slot="footer" v-if="item.has_praise != 1">
            <view class="app-footer-item app-footer-item--primary" @click="onSubmit">给他点赞</view>
        </view>
    </ui-page>
</template>

<script>
import * as api from '@/plugins/api/library.js';
import listComment from './components/list-comment.vue';
import listInspiration from './components/list-inspiration.vue';
import listPraise from './components/list-praise.vue';
export default {
    components: {
        listInspiration,
        listPraise,
        listComment
    },
    data() {
        return {
            item: {
                comment_lists: [],
                praise_lists: [],
                attachments: []
            },
            id: 0
        }
    },
    onLoad(query) {
        if (!query.id) {
            uni.navigateBack()
            return;
        }
        this.id = query.id;
        this.getDetail()
    },
    methods: {
        getDetail() {
            api.getInspirationDetail({
                id: this.id,
                is_comment: 1,
                is_praise: 1
            }).then(res => {
                if (Object.keys(res.data.data).length > 0) {
                    this.item = res.data.data;
                }
            })
        },
        onPreview(src) {
            uni.previewImage({
                urls: [src]
            });
        },
        async onSubmit() {
            const {
                data
            } = await api.setPraise({
                item_id: this.id,
                item_type: 1
            });
            if (data.code == 1) {
                this.getDetail()
            }
        }
    },
}
</script>

<style></style>
