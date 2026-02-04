<template>
    <!-- 流程申请 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" :title="titleName">
        <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab"></ui-new-tab>
        <view class="lcsq-modules" v-if="activeName == 0">
            <view class="uni-bg-white">
                <view class="uni-bg-list" v-for="(child, child_index) in groupList" :index="child_index" :key="child_index">
                    <view class="carousel-box" @tap="handleJump(child)">
                        <view class="icon-box">
                            <i class="fa" :class="child.icon" :style="{ 'color': child.icon_color }"></i>
                        </view>
                        <p>{{ child.name }}</p>
                    </view>
                </view>
            </view>
        </view>
        <Mine v-if="activeName == 1" />
    </ui-page>
</template>

<script>
import * as processApi from '@/plugins/api/process.js';
// import uiPageMixin from '@/plugins/mixins/ui-page-mixin.js'
import { commonMixin } from '@/plugins/mixin.js';
import Mine from './mine.vue'

export default {
    components: { Mine },
    mixins: [commonMixin],
    data() {
        return {
            tabs: [
                {
                    name: '流程申请',
                    active: 0
                },
                {
                    name: '我的申请',
                    active: 1
                }
            ],
            activeName: 0,
            groupList: [],
            titleName: ''
        }
    },
    computed: {

    },
    onLoad(option) {
        if (!option.activeName) {
            this.activeName = 0
            this.titleName = '流程申请'
        } else {
            this.activeName = 1
            this.titleName = '我的申请'
        }
        this.getGroup()
    },


    methods: {
        // 获取 流程申请模块 数据
        async getGroup() {
            const { data } = await processApi.getgroup({ user_type: 2, locked: 0 })
            data.data.map(i => {
                i.lists.map(j => {
                    this.groupList.push(j)
                })
            })
        },
        // 模块跳转
        handleJump(item) {
            uni.navigateTo({
                url: this.$path.processApply + '?id=' + item.id + '&titleName=' + item.name
            });
        },
        onTab(index) {
            this.activeName = index
            if (this.activeName == 0) {
                this.titleName = '流程申请'
            } else {
                this.titleName = '我的申请'
            }
        },
    }
}
</script>

<style lang="scss" scoped>
.uni-bg-white {
    display: flex;
    flex-wrap: wrap;
    background-color: white;

    .uni-bg-list {
        width: 25%;
    }

    .uni-group_name {
        padding-left: 10px;
        height: 30px;
        line-height: 30px;
        background-color: #ddd;
    }
}
</style>
