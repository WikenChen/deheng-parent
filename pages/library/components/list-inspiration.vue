<template>
    <view class="app-card mb20 ph20 pt20">
        <view class="app-card-user" style="margin-bottom: 50rpx;" v-if="type != 0">
            <view class="app-card-user__left">
                <image class="app-card__avatar" mode="aspectFit" :src="userAvatar" />
                <view class="app-card-user__name">
                    {{ item.student_name || '--' }}
                    <view class="app-card-user__class">{{ item.grade_name }}{{ item.class_name }}</view>
                </view>
            </view>
            <view class="app-card-user__right" v-if="type == 2">
                <view class="app-card-praise">
                    <uni-icons :color="item.has_praise ? '#3395FF' : '#333333'" :type="item.has_praise ? 'hand-up-filled' : 'hand-up'" size="20" @click="onPraise(item.id)"></uni-icons>
                </view>
                点赞
            </view>
        </view>
        <view @click="onJump">
            <view class="app-card-top">
                <text class="app-card-top__title">{{ item.name }}</text>
            </view>
            <view class="app-card-middle">
                <view class="app-card-middle__text">作者：{{ item.author }}</view>
                <view class="app-card-middle__text">出版社：{{ item.publisher }}</view>
            </view>
            <view class="app-card-content">
                <rich-text :nodes="content"></rich-text>
            </view>
        </view>
        <upload-file :fileList="item.attachments" :isView="true" />
        <view class="app-card-bottom pb20" v-if="type != 2">
            <view class="app-card-bottom__left">
                {{ item.create_time }}
            </view>
            <view class="app-card-bottom__right">
                <view class="app-card-bottom__item">
                    <uni-icons type="chat" size="20"></uni-icons>
                    {{ item.comment_count }}
                </view>
                <view class="app-card-bottom__item">
                    <uni-icons :color="item.has_praise ? '#3395FF' : '#333333'" :type="item.has_praise ? 'hand-up-filled' : 'hand-up'" size="20" @click="onPraise(item.id)">
                    </uni-icons>
                    {{ item.praise_count }}
                </view>
            </view>
        </view>
    </view>
</template>

<script>
import defaultAvatar from '@/static/images/default_head.png';
import * as api from '@/plugins/api/library.js';
export default {
    props: {
        item: {
            type: Object,
            default: () => {
                return {}
            }
        },
        type: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            defaultAvatar: defaultAvatar
        }
    },
    created() {

    },
    watch: {

    },
    computed: {
        content() {
            if (this.item.content) {
                return this.item.content.replaceAll("\n", "<br />");
            } else {
                return "";
            }
        },
        userAvatar() {
            if (this.item.student_photo && this.item.student_photo.length > 0) {
                return this.item.student_photo[0].file_path
            } else {
                return this.defaultAvatar
            }
        }
    },
    methods: {
        onJump() {
            const pages = getCurrentPages()
            let currPath = pages[pages.length - 1].$page.fullPath
            let arr = currPath.split('?')
            if (arr[0] === this.$path.inspirationDetail) return
            uni.navigateTo({
                url: `${this.$path.inspirationDetail}?id=${this.item.id}`
            })
        },
        async onPraise(id) {
            var {
                data
            } = await api.setPraise({
                item_id: id,
                item_type: 1
            });
            uni.showToast({
                title: data.message,
                duration: 1500,
                icon: 'none'
            });
            if (data.code == 1) {
                this.$emit("onChange");
            }
        }
    }
}
</script>

<style lang="scss"></style>
