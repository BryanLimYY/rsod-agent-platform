<template>
  <div class="detection-result-card">
    <div class="card-header">
      <el-icon><DataAnalysis /></el-icon>
      <span>Detection Result</span>
      <el-tag size="small" type="success">
        {{ result.total_objects ?? 0 }} objects
      </el-tag>
    </div>

    <div class="card-body">
      <div
        class="result-image"
        v-if="annotatedImageSrc && !isBatch && result.type !== 'video'"
      >
        <img
          :src="annotatedImageSrc"
          alt="Annotated Image"
          @click="openFullPreview"
        />
      </div>

      <div class="result-images-grid" v-if="isBatch && batchImages.length > 0">
        <div
          v-for="img in batchImages"
          :key="img.name"
          class="grid-img"
          @click="previewImg(img)"
        >
          <img :src="img.src" alt="" />
          <span class="img-name">{{ img.name }}</span>
        </div>
      </div>

      <div v-if="result.type === 'video'" class="video-result">
        <div class="video-info">
          <el-tag type="info">Duration: {{ result.duration_seconds }}s</el-tag>
          <el-tag type="info">FPS: {{ result.fps }}</el-tag>
          <el-tag type="info"
            >Sampled frames: {{ result.processed_frames }}</el-tag
          >
          <el-tag type="success">Objects: {{ result.total_objects }}</el-tag>
        </div>

        <div v-if="result.annotated_video_url" class="video-player">
          <video
            :src="result.annotated_video_url"
            controls
            preload="metadata"
          ></video>
        </div>

        <div
          v-else-if="result.key_frames && result.key_frames.length > 0"
          class="frames-fallback"
        >
          <p class="fallback-hint">
            Annotated video generating or upload failed, key frames preview
            below:
          </p>
          <div class="frames-container">
            <div
              v-for="(frame, index) in result.key_frames"
              :key="index"
              class="frame-card"
              @click="openVideoFramePreview(frame)"
            >
              <img
                v-if="frame.annotated_image_base64"
                :src="'data:image/jpeg;base64,' + frame.annotated_image_base64"
                alt="Frame {{ frame.frame_index }}"
              />
              <div class="frame-info">
                <span>{{ frame.timestamp }}s</span>
                <span>{{ frame.object_count }} objects</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-block">
        <div class="stat-row">
          <span class="label">Inference Time:</span>
          <span class="val">
            {{ result.inference_time || result.total_inference_time || 0 }} ms
          </span>
        </div>
        <div class="stat-row">
          <span class="label">Total Objects:</span>
          <span class="val">{{ result.total_objects ?? 0 }}</span>
        </div>
        <div class="stat-row" v-if="isBatch">
          <span class="label">Image Count:</span>
          <span class="val">{{
            result.total_images ?? batchImages.length
          }}</span>
        </div>
        <template v-if="result.type === 'video'">
          <div class="stat-row">
            <span class="label">Video Length:</span>
            <span class="val">{{ result.duration_seconds }} s</span>
          </div>
          <div class="stat-row">
            <span class="label">Sampled Frames:</span>
            <span class="val">{{ result.processed_frames }}</span>
          </div>
        </template>

        <el-table
          v-if="classList.length > 0"
          :data="classList"
          size="small"
          style="margin-top: 12px"
        >
          <el-table-column prop="className" label="Object Class" />
          <el-table-column prop="count" label="Count" width="80" />
        </el-table>
      </div>
    </div>

    <el-dialog v-model="showFull" width="80%" title="Full Preview">
      <img
        v-if="previewSrc"
        :src="previewSrc"
        style="width: 100%"
        alt="Full annotated frame"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { DataAnalysis } from "@element-plus/icons-vue";
import { computed, ref } from "vue";

const props = defineProps({
  result: {
    type: Object,
    required: true,
  },
});

const showFull = ref(false);
const previewSrc = ref("");

const isBatch = computed(() => {
  return (
    Array.isArray(props.result.annotated_images) &&
    props.result.annotated_images.length > 0
  );
});

const annotatedImageSrc = computed(() => {
  if (props.result.annotated_image_url) return props.result.annotated_image_url;
  if (props.result.annotated_image_base64)
    return `data:image/jpeg;base64,${props.result.annotated_image_base64}`;
  return null;
});

const batchImages = computed(() => {
  if (!isBatch.value) return [];
  return props.result.annotated_images.map((item) => ({
    name: item.image_path,
    src: `data:image/jpeg;base64,${item.annotated_image_base64}`,
  }));
});

const classList = computed(() => {
  const counts = props.result.class_counts || {};
  return Object.entries(counts).map(([className, count]) => ({
    className,
    count,
  }));
});

function openFullPreview() {
  previewSrc.value = annotatedImageSrc.value;
  showFull.value = true;
}

function previewImg(img) {
  previewSrc.value = img.src;
  showFull.value = true;
}

function openVideoFramePreview(frame) {
  previewSrc.value = `data:image/jpeg;base64,${frame.annotated_image_base64}`;
  showFull.value = true;
}
</script>

<style lang="scss" scoped>
.detection-result-card {
  margin-top: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-bottom: 1px solid #e0e0e0;
  font-weight: 600;
}

.card-body {
  display: flex;
  gap: 16px;
  padding: 12px;
  flex-wrap: wrap;
}

.result-image {
  flex: 1;
  min-width: 260px;
  min-height: 100px;
  img {
    width: 100%;
    max-height: 300px;
    object-fit: contain;
    border-radius: 4px;
    cursor: pointer;
    transition: opacity 0.2s;
    &:hover {
      opacity: 0.8;
    }
  }
}

.result-images-grid {
  flex: 1;
  min-width: 260px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;

  .grid-img {
    text-align: center;
    cursor: pointer;
    img {
      width: 100%;
      height: 100px;
      object-fit: cover;
      border-radius: 4px;
      border: 1px solid #e0e0e0;
      transition: opacity 0.2s;
      &:hover {
        opacity: 0.8;
      }
    }
    .img-name {
      font-size: 11px;
      color: #909399;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-top: 4px;
    }
  }
}

.video-result {
  flex: 1;
  min-width: 260px;
}
.video-info {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.video-player {
  video {
    width: 100%;
    max-height: 360px;
    border-radius: 8px;
    background: #000;
  }
}
.fallback-hint {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}
.frames-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}
.frame-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: opacity 0.2s;
  &:hover {
    opacity: 0.8;
  }
  img {
    width: 100%;
    height: 120px;
    object-fit: cover;
  }
}
.frame-info {
  display: flex;
  justify-content: space-between;
  padding: 6px 8px;
  font-size: 12px;
  color: #666;
  background: #fafafa;
}

.stats-block {
  flex: 0 0 200px;
  min-width: 180px;
  .stat-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 13px;
    .label {
      color: #909399;
    }
    .val {
      font-weight: 600;
      color: #303133;
    }
  }
}
</style>
