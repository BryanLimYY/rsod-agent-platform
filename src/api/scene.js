import request from "@/utils/request";

/**
 * Get all scene list (replaces old camera list API)
 */
export function getSceneListApi() {
  return request({
    url: "/api/scenes",
    method: "GET",
  });
}

/**
 * Create new detection scene
 * @param {Object} data scene config
 */
export function createSceneApi(data) {
  return request({
    url: "/api/scenes",
    method: "POST",
    data,
  });
}

/**
 * Edit existing scene
 * @param {Number} sceneId target scene id
 * @param {Object} data updated scene data
 */
export function updateSceneApi(sceneId, data) {
  return request({
    url: `/api/scenes/${sceneId}`,
    method: "PUT",
    data,
  });
}

/**
 * Soft delete scene by id
 * @param {Number} sceneId target scene id
 */
export function deleteSceneApi(sceneId) {
  return request({
    url: `/api/scenes/${sceneId}`,
    method: "DELETE",
  });
}
