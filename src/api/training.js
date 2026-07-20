import request from "@/utils/request";

/**
 * Start new YOLO model training task
 * @param {Object} data training config
 */
export function startTrainApi(data) {
  return request({
    url: "/api/training/start",
    method: "POST",
    data,
  });
}

/**
 * Get all training tasks list
 */
export function getTrainingTaskListApi() {
  return request({
    url: "/api/training/tasks",
    method: "GET",
  });
}

/**
 * Stop running training task
 * @param {Number} taskId training task id
 */
export function stopTrainApi(taskId) {
  return request({
    url: `/api/training/stop/${taskId}`,
    method: "POST",
  });
}

/**
 * Get full training metrics for chart drawing
 * @param {Number} taskId training task id
 */
export function getTrainMetricsApi(taskId) {
  return request({
    url: `/api/training/metrics/${taskId}`,
    method: "GET",
  });
}

/**
 * Export finished train model to new version
 * @param {Number} taskId training task id
 * @param {Object} params version, description, set_default
 */
export function exportModelApi(taskId, params) {
  return request({
    url: `/api/training/export/${taskId}`,
    method: "POST",
    params,
  });
}

/**
 * Get all model versions for target scene
 * @param {Number} sceneId filter scene id
 */
export function getModelListApi(sceneId) {
  return request({
    url: "/api/training/models",
    method: "GET",
    params: { scene_id: sceneId },
  });
}

/**
 * Set model as default for scene
 * @param {Number} modelId target model id
 */
export function setDefaultModelApi(modelId) {
  return request({
    url: `/api/training/models/${modelId}/default`,
    method: "PUT",
  });
}

/**
 * Get real-time training task status (latest metric + progress)
 * @param {Number} taskId training task id
 */
export function getTrainStatusApi(taskId) {
  return request({
    url: `/api/training/status/${taskId}`,
    method: "GET",
  });
}

export function validateModelApi(taskId, data) {
  return request({
    url: `/api/training/validate/${taskId}`,
    method: "POST",
    data,
  });
}

export function predictTestImageApi(formData) {
  return request({
    url: "/api/training/predict",
    method: "POST",
    data: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });
}
