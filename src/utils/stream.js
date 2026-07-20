function processSSE(message, onMessage) {
  const lines = message.split("\n");
  for (const line of lines) {
    if (line.startsWith("data: ")) {
      const data = line.slice(6);
      if (data === "[DONE]") return true;
      try {
        const parsed = JSON.parse(data);
        onMessage?.(parsed);
      } catch {
        onMessage?.({ type: "text_chunk", content: data });
      }
    }
  }
  return false;
}

export function streamChat(arg1, arg2, arg3) {
  if (typeof arg1 === "string") {
    return _streamChatLegacy(arg1, arg2, arg3);
  }
  return _streamChatNew(arg1);
}

async function _streamChatNew(options) {
  const {
    message,
    image_path,
    session_id,
    onThinking,
    onToolStart,
    onToolEnd,
    onTextChunk,
    onDone,
    onError,
    signal,
  } = options;
  const token = localStorage.getItem("rsod_token");
  const response = await fetch("/api/chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message, image_path, session_id }),
    signal,
  });
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("rsod_token");
      localStorage.removeItem("user_info");
      window.location.href = "/login";
      return;
    }
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  await _processStream(response, {
    thinking: onThinking,
    tool_start: onToolStart,
    tool_end: onToolEnd,
    text_chunk: onTextChunk,
    done: onDone,
    error: onError,
  });
}

function _streamChatLegacy(_url, body, callbacks) {
  const { message, image_path, image_paths, video_path, session_id } =
    body || {};
  const { onMessage, onDone, onError } = callbacks || {};
  const abortController = new AbortController();
  const token = localStorage.getItem("rsod_token");
  fetch(_url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      message,
      image_path,
      image_paths,
      video_path,
      session_id,
    }),
    signal: abortController.signal,
  })
    .then(async (response) => {
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("rsod_token");
          localStorage.removeItem("user_info");
          window.location.href = "/login";
          return;
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      await _processStream(response, {
        _onMessage: onMessage,
      });
      onDone?.();
    })
    .catch((err) => {
      if (err.name !== "AbortError") {
        onError?.(err);
      }
    });
  return () => abortController.abort();
}

async function _processStream(response, handlers) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") return;
      try {
        const event = JSON.parse(data);
        if (handlers._onMessage) {
          handlers._onMessage(event);
          continue;
        }
        const handler = handlers[event.type];
        handler?.(event);
      } catch (_e) {}
    }
  }
}

export const TOOL_NAME_MAP = {
  detect_single_image: "Single Image Detection",
  detect_batch_images: "Batch Image Detection",
  detect_zip_images_file: "ZIP Package Detection",
  detect_video_file: "Video Detection",
  search_knowledge: "Knowledge Base Search",
  query_detection_stats: "Statistics Query",
  query_detection_history: "History Query",
  query_user_list: "User List Query",
};
