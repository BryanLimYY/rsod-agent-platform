import request from "@/utils/request";

/**
 * Single image upload detection (Monitor page upload function)
 * @param {FormData} formData file, conf, scene_id
 */
export function singleDetectApi(formData) {
  return request({
    url: "/api/detection/single",
    method: "POST",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

/**
 * Get paginated detection history logs (Logs page table)
 * @param {Object} params page, page_size, status, type, scene_id
 */
export function getDetectionHistoryApi(params) {
  return request({
    url: "/api/detection/history",
    method: "GET",
    params,
  });
}

/**
 * Get full details of one detection task
 * @param {Number} taskId target task id
 */
export function getDetectionDetailApi(taskId) {
  return request({
    url: `/api/detection/detail/${taskId}`,
    method: "GET",
  });
}

/**
 * Get statistics dashboard data (Stats page chart & stat cards)
 * @param {Object} params days filter
 */
export function getDetectionStatsApi(params) {
  return request({
    url: "/api/detection/statistics",
    method: "GET",
    params,
  });
}

/**
 * Delete single detection history task
 * @param {Number} taskId target task id
 */
export function deleteDetectionTaskApi(taskId) {
  return request({
    url: `/api/detection/task/${taskId}`,
    method: "DELETE",
  });
}

/**
 * Offline mock export function, backend official export API not provided yet
 */
export function exportLogsApi(params) {
  return request.get("/api/detection/logs/export", {
    params,
    responseType: "blob",
  });
}

export function detectSingle(formData) {
  return request.post("/detection/single", formData, { timeout: 60000 });
}

export function detectBatch(formData) {
  return request.post("/detection/batch", formData, { timeout: 120000 });
}

export function detectZip(formData) {
  return request.post("/detection/zip", formData, { timeout: 180000 });
}

export function getDetectionStatus(taskId) {
  return request.get(`/detection/status/${taskId}`);
}

export function detectVideo(formData) {
  return request.post("/detection/video", formData, {
    timeout: 120000,
  });
}

export function getVideoStatus(taskId) {
  return request.get(`/detection/video/status/${taskId}`);
}
