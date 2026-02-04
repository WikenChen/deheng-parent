<template>
    <view :class="['wrapper', { 'wrapper--show': show }]" @click.stop="close" v-if="show">
        <video id="videoElm" ref="videoElm" class="video-elm" autoplay :src="url" controls :poster="poster" @click.stop show-center-play-btn enable-progress-gesture http-cache="true" orientation="portrait" direction="θ" page-gesture show-progress />
    </view>
</template>

<script>
export default {
    data() {
        return {
            show: false,
            url: '',
            poster: '',
            videoContext: {}
        }
    },
    mounted() {
        this.$nextTick(() => {
            this.videoContext = uni.createVideoContext('videoElm', this);
            this.videoContext.requestFullScreen()
        });
    },
    methods: {
        open(data) {
            this.show = true;
            if (this.url === data.url) {
                this.videoContext.play();
                return;
            }
            this.url = data.url
            this.poster = data.poster;
            this.videoContext.play();
        },
        close() {
            this.videoContext.stop();
            this.show = false;
        }
    }
}
</script>

<style lang="scss" scoped>
.wrapper {
    position: fixed;
    z-index: 10000;
    top: 100%;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba($color: #000000, $alpha: 0.8);
    transition: all linear 0.1s;
    display: flex;
    align-items: center;

    .video-elm {
        width: 100%;
        height: 500rpx;
        flex-shrink: 0;
        position: absolute;

    }

    &--show {
        top: 0;

        .video-elm {
            // display: block;
        }
    }
}
</style>
