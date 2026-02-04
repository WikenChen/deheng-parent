<template>
	<div class="cropper-wrapper" v-if="isOpen">
		<div class="cropper-header" ref="previceRef"></div>
		<div class="cropper-content">
			<img ref="imgRef" :src="imgUrl" :style="{
				width: width + 'px',
				height: height + 'px',
			}" />
		</div>
		<div class="cropper-footer">
			<div class="cropper-btn" @click="onClose">取消</div>
			<div class="cropper-btn cropper-btn--primary" @click="getImageData">确认</div>
		</div>
	</div>
</template>

<script>
import './cropper.css';
import * as Cropper from './cropper.js';
export default {
	props: {
		// 返回文件类型：1 base64  2 file  3 bolb
		type: {
			type: String,
			default: '1'
		},
		width: {
			type: Number,
			default: 320
		},
		height: {
			type: Number,
			default: 480
		}
	},
	data() {
		return {
			imgUrl: '',
			isOpen: false,
			cropper: null,
		};
	},

	methods: {
		onOpen(url) {
			this.imgUrl = url;
			this.isOpen = true;
			this.$nextTick(() => {
				this.initCropper();
			});
		},

		onClose() {
			this.isOpen = false;
		},

		initCropper() {
			this.cropper = new Cropper(this.$refs.imgRef, {
				viewMode: 1,
				aspectRatio: this.width / this.height,
				dragMode: 'move',
				modal: false,
				scalable: false,
				zoomable: true,
				movable: true,
				cropBoxMovable: false,
				cropBoxResizable: false
			});
		},

		getImageData() {
			const imageData = this.cropper.getCanvasData();
			const canvasData = this.cropper.getCroppedCanvas({
				...imageData,
				imageSmoothingQuality: 'high'
			});
			const base64Url = canvasData.toDataURL();
			const file = this.dataURLtoFile(base64Url, 'filename');
			this.pressImg({
				file,
				targetSize: 200 * 1024,
				succ: (res) => {
					switch (this.type) {
						case 2:
							res = this.dataURLtoFile(res, 'filename');
							break;
						case 3:
							res = this.base64ToBlob(res);
							break;
						case 1:
						default:
							break;
					}
					this.$emit('on-change', res);
					this.onClose();
				}
			});
		},


		/**
		 * canvas压缩图片
		 * @param {参数obj} param 
		 * @param {文件二进制流} param.file 必传
		 * @param {目标压缩大小} param.targetSize 不传初始赋值-1
		 * @param {输出图片名称} param.fileName 不传初始赋值image
		 * @param {回调函数} param.succ 必传
		 */
		pressImg(param) {
			//如果没有回调函数就不执行
			if (param && param.succ) {
				//如果file没定义返回null
				if (param.file == undefined) return param.succ(null);
				//给参数附初始值
				param.targetSize = param.hasOwnProperty("targetSize") ? param.targetSize : -1;
				param.width = param.hasOwnProperty("width") ? param.width : -1;
				param.fileName = param.hasOwnProperty("fileName") ? param.fileName : "image";
				// param.quality = param.hasOwnProperty("quality") ? param.quality : 0.92;
				var _this = this;
				// 得到文件类型
				var fileType = param.file.type;
				//如果当前size比目标size小，直接输出
				var size = param.file.size;
				// 读取file文件,得到的结果为base64位
				this.fileToBaseURL(param.file, (base64) => {
					var quality = 0.94;
					// var quality = param.targetSize / size;
					// if (quality > 1) quality = 1;
					if (base64) {
						var image = new Image();
						image.src = base64;
						image.onload = () => {
							// 获得长宽比例
							// console.log(scale);
							//创建一个canvas
							var canvas = document.createElement('canvas');
							//获取上下文
							var context = canvas.getContext('2d');
							//获取压缩后的图片宽度,如果width为-1，默认原图宽度
							canvas.width = this.width;
							//获取压缩后的图片高度,如果width为-1，默认原图高度
							canvas.height = this.height;
							//把图片绘制到canvas上面
							context.drawImage(image, 0, 0, this.width, this.height);
							//压缩图片，获取到新的base64Url
							var newImageData = canvas.toDataURL(fileType, quality);
							param.succ(newImageData);
						}
					}
				});
			}
		},

		// base64转blob
		base64ToBlob(urlData, type) {
			let arr = urlData.split(',');
			let mime = arr[0].match(/:(.*?);/)[1] || type;
			// 去掉url的头，并转化为byte
			let bytes = window.atob(arr[1]);
			// 处理异常,将ascii码小于0的转换为大于0
			let ab = new ArrayBuffer(bytes.length);
			// 生成视图（直接针对内存）：8位无符号整数，长度1个字节
			let ia = new Uint8Array(ab);
			for (let i = 0; i < bytes.length; i++) {
				ia[i] = bytes.charCodeAt(i);
			}
			let file = new Blob([ab], {
				type: mime
			});
			let url = null;
			if (window.createObjectURL !== undefined) { // basic
				url = window.createObjectURL(file);
			} else if (window.URL !== undefined) { // mozilla(firefox)
				url = window.URL.createObjectURL(file);
			} else if (window.webkitURL !== undefined) { // webkit or chrome
				url = window.webkitURL.createObjectURL(file);
			}
			return { file, url };
		},

		/**
		 * @param {二进制文件流} file 
		 * @param {回调函数，返回base64} fn 
		 */
		fileToBaseURL(file, fn) {
			// 创建读取文件对象
			var fileReader = new FileReader();
			//如果file没定义返回null
			if (file == undefined) return fn(null);
			// 读取file文件,得到的结果为base64位
			fileReader.readAsDataURL(file);
			fileReader.onload = function () {
				// 把读取到的base64
				var imgBase64Data = this.result;
				fn(imgBase64Data);
			}
		},

		dataURLtoFile(dataurl, filename) { //将base64转换为文件
			var arr = dataurl.split(','),
				mime = arr[0].match(/:(.*?);/)[1],
				bstr = atob(arr[1]),
				n = bstr.length,
				u8arr = new Uint8Array(n);
			while (n--) {
				u8arr[n] = bstr.charCodeAt(n);
			}
			return new File([u8arr], filename, {
				type: mime
			});
		},
	}
}
</script>

<style lang="scss" scoped>
.cropper-wrapper {
	width: 100%;
	height: 100%;
	position: fixed;
	top: 0;
	border: 0;
	left: 0;
	right: 0;
	z-index: 1000;
	touch-action: none;
	background-color: rgba($color: #000000, $alpha: 1);

	.cropper-header {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100rpx;
		z-index: 1000;
	}

	.cropper-footer {
		position: absolute;
		bottom: 0;
		left: 0;
		width: 100%;
		display: flex;
		align-items: center;
	}

	.cropper-btn {
		line-height: 100rpx;
		flex: 1;
		text-align: center;
		background-color: white;
		color: #333;
		font-size: 28rpx;
		opacity: .95;

		&--primary {
			background-color: $app-color-primary;
			color: white;
		}
	}

	.cropper-content {
		height: 100%;
	}

	::v-deep .cropper-bg {
		background: transparent;
	}

	::v-deep .cropper-point.point-se {
		width: 5px;
		height: 5px;
	}
}
</style>
