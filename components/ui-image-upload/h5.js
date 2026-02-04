
import { pathToBase64, base64ToPath } from '@/plugins/image-tools.js';
import Cropper from '@/components/ui-cropper/ui-cropper.vue';
export default {
	components: { Cropper },
	methods: {
		onOpen(tempPath) {
			this.$refs.cropper.onOpen(tempPath);
		},
		onCropperChange(imageData) {
			this.base64URL = imageData; // base64
			this.imageURL = imageData;
			this.onChange();
		}
	}
}