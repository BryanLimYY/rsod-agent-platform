import request from "@/utils/request";

export function getCameraListApi() {
  return request.get("/perception/cameras");
}

export function saveThresholdApi(data) {
  return request.post("/perception/threshold", data);
}

export function getDetectionLogsApi(params) {
  return request.get("/perception/logs", { params });
}

export function exportLogsApi(params) {
  return request.get("/perception/logs/export", {
    params,
    responseType: "blob",
  });
}
