(function() {
  var params = new URLSearchParams(window.location.search);
  var room = params.get("room");

  var sendBtn = document.getElementById("sendBtn");
  var msgInput = document.getElementById("msg");
  var messagesEl = document.getElementById("messages");

  function setInputEnabled(on) {
    sendBtn.disabled = !on;
    msgInput.disabled = !on;
  }

  if (!room) {
    var err = document.createElement("p");
    err.className = "chat-error";
    err.textContent =
      "ルーム名がありません。トップページからチャンネル名を入力して入室してください。";
    messagesEl.appendChild(err);
    setInputEnabled(false);
    return;
  }

  var proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  var wsURL =
    proto +
    "//" +
    window.location.host +
    "/room?room=" +
    encodeURIComponent(room);

  var socket = new WebSocket(wsURL);

  socket.onopen = function() {
    console.log("WebSocket connected");
    setInputEnabled(true);
  };

  function appendIncoming(raw) {
    var parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch (ignore) {}

    var container = document.createElement("div");
    container.className = "message-container";

    if (
      parsed &&
      typeof parsed.name === "string" &&
      typeof parsed.message === "string"
    ) {
      var userEl = document.createElement("div");
      userEl.className = "username";
      userEl.textContent = parsed.name;

      var bubble = document.createElement("div");
      bubble.className = "message";
      bubble.textContent = parsed.message;

      container.appendChild(userEl);
      container.appendChild(bubble);
    } else {
      var plain = document.createElement("div");
      plain.className = "message";
      plain.textContent = raw;
      container.appendChild(plain);
    }

    messagesEl.appendChild(container);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  socket.onmessage = function(e) {
    appendIncoming(e.data);
  };

  socket.onclose = function() {
    console.log("WebSocket disconnected");
    setInputEnabled(false);
  };

  socket.onerror = function() {
    console.error("WebSocket error");
  };

  setInputEnabled(false);

  function send() {
    if (socket.readyState !== WebSocket.OPEN) return;
    var msg = msgInput.value.trim();
    if (msg === "") return;
    socket.send(msg);
    msgInput.value = "";
  }

  sendBtn.addEventListener("click", send);

  msgInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      send();
    }
  });
})();
