(function () {
  "use strict";

  const config = window.CALLME_CONFIG;
  const $ = (selector) => document.querySelector(selector);

  const today = () => {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  };

  function readData() {
    const raw = location.hash.replace(/^#/, "");
    if (raw) {
      try {
        const text = LZString.decompressFromEncodedURIComponent(raw);
        if (text) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            const data = {};
            config.fields.forEach((field, index) => {
              data[field.key] = parsed[index] || "";
            });
            return data;
          }
          return parsed;
        }
      } catch (error) {
        /* 解析失败时继续尝试 query 参数 */
      }
    }
    const params = new URLSearchParams(location.search);
    if (params.has("title") || params.has("content") || params.has("tel")) {
      return Object.fromEntries(params.entries());
    }
    return null;
  }

  function render() {
    document.title = config.brand;
    document.querySelector("#brand-name").textContent = config.brand;
    document.querySelector("#create-own").textContent = config.labels.createOwn;

    const data = readData();
    const invalid = !data || !(data.title || data.content || data.tel);
    if (invalid) {
      $("#contact-badge").textContent = config.badge;
      $("#contact-title").textContent = config.labels.previewInvalidTitle;
      $("#contact-content").textContent = config.labels.previewInvalidText;
      $("#contact-time").hidden = true;
      return;
    }

    $("#contact-badge").textContent = data.codeName || config.badge;
    $("#contact-title").textContent = data.title || config.defaultTitle;
    $("#contact-content").textContent = data.content || config.defaultContent;

    const phoneLine = data.tel ? `手机号：${data.tel}` : "";
    $("#contact-phone").textContent = phoneLine;
    $("#contact-phone").hidden = !phoneLine;

    const timeLine = [data.author, today()].filter(Boolean).join("\n");
    $("#contact-time").textContent = timeLine;
    $("#contact-time").hidden = !timeLine;

    const callButton = $("#preview-call");
    if (data.tel) {
      callButton.href = `tel:${data.tel}`;
      callButton.textContent = config.labels.call;
      callButton.hidden = false;
    }
  }

  render();
})();
