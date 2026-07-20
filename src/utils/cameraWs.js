class CameraWs {
  constructor(options) {
    this.ws = null;
    this.isConnected = false;
    this.mode = options.mode || "cpu";
    this.conf = options.conf || 0.25;
    this.iou = options.iou || 0.45;
    this.sceneId = options.sceneId;
    this.onResult = options.onResult || (() => {});
    this.onConfigOk = options.onConfigOk || (() => {});
    this.onError = options.onError || (() => {});
    this.onClose = options.onClose || (() => {});
  }
  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.warn("[CameraWs] Active connection already exists");
      return;
    }
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/api/detection/camera`;
    this.ws = new WebSocket(wsUrl);
    this.ws.onopen = () => {
      this.isConnected = true;
      console.log("[CameraWs] Connection established");
      this.ws.send(
        JSON.stringify({
          type: "config",
          mode: this.mode,
          conf: this.conf,
          iou: this.iou,
          scene_id: this.sceneId,
        }),
      );
    };
    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this._handleMessage(data);
      } catch (err) {
        console.error("[CameraWs] Message parse error:", err);
      }
    };
    this.ws.onclose = () => {
      this.isConnected = false;
      console.log("[CameraWs] Connection closed");
      this.onClose();
    };
    this.ws.onerror = (err) => {
      console.error("[CameraWs] Connection error:", err);
      this.onError("WebSocket connection failed, check backend service");
    };
  }
  sendFrame(base64Data) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn("[CameraWs] No active connection");
      return false;
    }
    if (!base64Data) return false;
    this.ws.send(
      JSON.stringify({
        type: "frame",
        data: base64Data,
      }),
    );
    return true;
  }
  close() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: "close" }));
      this.ws.close();
    }
    this.ws = null;
    this.isConnected = false;
  }
  updateConfig(config) {
    this.mode = config.mode || this.mode;
    this.conf = config.conf || this.conf;
    this.iou = config.iou || this.iou;
    this.sceneId = config.sceneId;
  }
  _handleMessage(data) {
    switch (data.type) {
      case "result":
        this.onResult({
          annotatedFrame: data.annotated_frame,
          detections: data.detections || [],
          objectCount: data.object_count || 0,
          inferenceTime: data.inference_time || 0,
          fps: data.fps || 0,
          frameCount: data.frame_count || 0,
        });
        break;
      case "config_ok":
        console.log("[CameraWs] Config confirmed:", data.message);
        this.onConfigOk(data);
        break;
      case "error":
        console.error("[CameraWs] Server error:", data.message);
        this.onError(data.message);
        break;
      default:
        console.warn("[CameraWs] Unknown message type:", data.type);
    }
  }
}
export function createCameraWs(options) {
  return new CameraWs(options);
}
