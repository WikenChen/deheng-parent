<template>
    <!-- 图书借阅 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="智慧阅读">
        <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab"></ui-new-tab>
        <view class="p20">
            <scroll-view v-if="tableData.length" :style="{ height: 'calc(100vh - ' + (absenceTabHeight + 56) + 'px)' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                <view class="list-page-container">
                    <list-inspiration v-for="(item, index) in tableData" :item="item" :key="index" :type="activeName === 'my' ? 0 : 1" @onChange="onSearch" />
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
            <library-footer slot="footer"></library-footer>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js';
import listInspiration from './components/list-inspiration.vue';
import LibraryFooter from './components/library-footer.vue';
import request from '@/plugins/http.js';
import utils from '@/plugins/utils.js';

export default {
    components: { listInspiration, LibraryFooter },
    mixins: [commonMixin],
    data() {
        return {
            tabs: [
                {
                    name: '我的心得',
                    active: 'my'
                },
                {
                    name: '他人分享',
                    active: 'share'
                }
            ],
            activeName: 'my',
            absenceTabHeight: 0
            // postUrl: `/parent/library/inspiration/${this.activeName}/pager`,
        }
    },
    computed: {
        postUrl() {
            return `/parent/library/inspiration/${this.activeName}/pager`
        }
    },
    mounted() {
        utils.getLabelData.call(this, '.absence-tab').then(res => { //ui-new-tab 高度
            this.absenceTabHeight = Math.ceil(res.height)
        })
    },

    onLoad(query) {
        this.tableData = []
        this.getData()
    },

    methods: {
        onTab(index) {
            this.tableData = []
            this.searchData.page = 1
            this.getData()
        },
    }
}
</script>
