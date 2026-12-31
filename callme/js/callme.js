(function () {
  "use strict";

  const config = window.CALLME_CONFIG;
  const $ = (selector) => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const STORAGE_KEY = "callme_form";
  const isWeChat = /micromessenger/i.test(navigator.userAgent);
  let codeDataUrl = "";
  let toastTimer = 0;

  /** 参数为 hidden/none 时隐藏对应区块，其余一律显示 */
  const isShown = (key) => {
    const value = params.get(key);
    return value !== "hidden" && value !== "none";
  };

  const today = () => {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    return `${now.getFullYear()}年${pad(now.getMonth() + 1)}月${pad(now.getDate())}日`;
  };

  const todayValue = () => {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  };

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

  /** 把 date 控件的 2026-12-31 显示成 2026年12月31日；旧二维码里的中文时间原样保留 */
  const formatDateText = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    return match ? `${match[1]}年${match[2]}月${match[3]}日` : value || "";
  };

  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  function loadSaved() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (error) {
      return {};
    }
  }

  // ==================== 展示页 ====================

  function renderView() {
    document.title = config.brand;
    $("#brand-mark").textContent = config.brand.slice(0, 1).toUpperCase();
    $("#brand-name").textContent = config.brand;
    $("#brand-slogan").textContent = config.slogan;
    $("#contact-badge").textContent = config.badge;
    $("#contact-title").textContent = params.get("title") || config.defaultTitle;
    $("#contact-content").textContent = params.get("content") || config.defaultContent;
    const timeText = formatDateText(params.get("time")) || config.defaultTime || today();
    $("#contact-time").textContent = [timeText, params.get("author")].filter(Boolean).join(" ");
    $("#show-code").textContent = config.labels.generate;
    $("#modal-title").textContent = config.labels.modalTitle;
    $("#modal-sub").textContent = config.labels.modalSub;
    $("#qr-empty-text").textContent = config.labels.qrEmpty;
    $("#code-tip").textContent = config.labels.qrTip;
    $("#download").textContent = config.labels.download;
    $("#footer").textContent = config.footer;

    const contact = $("#contact");
    const telField = config.fields.find((field) => field.key === "tel") || {};
    contact.innerHTML = `<div class="dial-row">
      <input id="dial-phone" type="tel" inputmode="tel" maxlength="${telField.maxlength || 11}" placeholder="${escapeHtml(telField.placeholder || "")}" aria-label="${escapeHtml(telField.label || "手机号")}" />
      <button type="button" id="dial-btn" class="btn btn-primary">${escapeHtml(config.labels.dial)}</button>
    </div>`;
    const dialInput = $("#dial-phone");
    const dial = () => {
      const value = dialInput.value.trim();
      if (!value) return toast(telField.message || "请输入手机号");
      if (telField.pattern && !new RegExp(telField.pattern).test(value)) {
        return toast(telField.patternMessage || "手机号格式不正确");
      }
      location.href = `tel:${value}`;
    };
    $("#dial-btn").addEventListener("click", dial);
    dialInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") dial();
    });

    $("#list-wrap").innerHTML = `<h2>${escapeHtml(config.labels.featuresTitle)}</h2><ul>${config.description
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("")}</ul>`;

    const wechat = config.wechat || {};
    const wechatImg = $("#wechat-img");
    if (wechat.image) {
      wechatImg.src = wechat.image;
      wechatImg.alt = wechat.alt || wechat.title || "";
      $("#wechat-title").textContent = wechat.title || "";
    }

    $("#notice").hidden = !isShown("showNotice");
    $("#list-wrap").hidden = !isShown("showList");
    $("#footer").hidden = !isShown("showFooter");
    $("#show-code").hidden = !isShown("gen");
    $("#wechat-card").hidden = !wechat.image || !isShown("showWechat");
  }

  // ==================== 表单 ====================

  const toDateValue = (value) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return value;
    const match = /^(\d{4})年(\d{1,2})月(\d{1,2})日/.exec(value || "");
    if (!match) return "";
    const pad = (part) => String(part).padStart(2, "0");
    return `${match[1]}-${pad(match[2])}-${pad(match[3])}`;
  };

  function renderControl(field, value) {
    const attrs = [
      `id="${field.key}"`,
      `name="${field.key}"`,
      field.maxlength ? `maxlength="${field.maxlength}"` : "",
      `placeholder="${escapeHtml(field.placeholder || "")}"`
    ]
      .filter(Boolean)
      .join(" ");

    if (field.type === "date") {
      const dateValue = toDateValue(value);
      const placeholder = escapeHtml(field.placeholder || "请选择日期");
      return `<div class="date-control">
        <span class="date-display" data-date-display="${field.key}" data-placeholder="${placeholder}">${escapeHtml(dateValue || placeholder)}</span>
        <svg class="date-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        <input type="date" id="${field.key}" name="${field.key}" value="${escapeHtml(dateValue)}" />
      </div>`;
    }
    if (field.type === "textarea") {
      return `<textarea ${attrs} rows="${field.rows || 3}">${escapeHtml(value || "")}</textarea>`;
    }
    if (field.type === "select") {
      const options = (field.options || [])
        .map((option) => {
          const optionValue = typeof option === "string" ? option : option.value;
          const optionLabel = typeof option === "string" ? option : option.label;
          return `<option value="${escapeHtml(optionValue)}"${optionValue === value ? " selected" : ""}>${escapeHtml(optionLabel)}</option>`;
        })
        .join("");
      return `<select ${attrs}>${options}</select>`;
    }
    return `<input type="${field.type || "text"}" ${attrs} value="${escapeHtml(value || "")}" />`;
  }

  function renderForm() {
    const saved = loadSaved();
    const form = $("#callme-form");
    form.innerHTML =
      config.fields
        .map(
          (field) => `<div class="field">
            <label class="field-label" for="${field.key}">${escapeHtml(field.label)}</label>
            ${renderControl(field, saved[field.key])}
            <span class="field-error" data-error="${field.key}"></span>
          </div>`
        )
        .join("") +
      `<div class="form-actions">
        <button type="submit" class="btn btn-primary">${escapeHtml(config.labels.submit)}</button>
        <button type="button" class="btn btn-ghost" id="reset">${escapeHtml(config.labels.reset)}</button>
        <button type="button" class="btn btn-ghost" id="example">${escapeHtml(config.labels.example)}</button>
      </div>`;
    form.querySelectorAll("input, textarea, select").forEach((control) => {
      control.addEventListener("input", () => setFieldError(control.id, ""));
    });
    form.querySelectorAll('input[type="date"]').forEach((control) => {
      const sync = () => {
        const display = form.querySelector(`[data-date-display="${control.id}"]`);
        if (display) display.textContent = control.value || display.dataset.placeholder || "";
      };
      control.addEventListener("input", sync);
      control.addEventListener("change", sync);
    });
  }

  function setFieldError(key, message) {
    const control = document.getElementById(key);
    const error = document.querySelector(`[data-error="${key}"]`);
    if (control) {
      control.classList.toggle("is-invalid", !!message);
      const dateControl = control.closest(".date-control");
      if (dateControl) dateControl.classList.toggle("is-invalid", !!message);
    }
    if (error) error.textContent = message || "";
  }

  function readValues() {
    const values = {};
    config.fields.forEach((field) => {
      const control = document.getElementById(field.key);
      values[field.key] = control ? control.value.trim() : "";
    });
    return values;
  }

  function validate(values) {
    let firstInvalid = null;
    let firstError = "";
    config.fields.forEach((field) => {
      const value = values[field.key] || "";
      let message = "";
      if (field.required && !value) {
        message = field.message || `请填写${field.label}`;
      } else if (value && field.pattern && !new RegExp(field.pattern).test(value)) {
        message = field.patternMessage || `${field.label}格式不正确`;
      }
      setFieldError(field.key, message);
      if (message && !firstInvalid) {
        firstInvalid = field.key;
        firstError = message;
      }
    });
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      toast(firstError);
      return false;
    }
    return true;
  }

  // ==================== 二维码 ====================

  function buildQrText(values) {
    const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(values));
    const previewUrl = new URL("./preview.html", location.href).href;
    return `${previewUrl}#${compressed}`;
  }

  function generateQr(values) {
    const holder = document.createElement("div");
    try {
      new QRCode(holder, {
        text: buildQrText(values),
        width: 400,
        height: 400,
        colorDark: "#111827",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
    } catch (error) {
      toast("内容过长，请精简后再试");
      return false;
    }

    const source = holder.querySelector("canvas");
    if (!source) {
      toast("生成失败");
      return false;
    }

    const { width, padding, captionHeight, captionSize } = config.qr;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = width + captionHeight;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, padding, padding, width - padding * 2, width - padding * 2);
    ctx.fillStyle = "#111827";
    ctx.font = `600 ${captionSize}px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(values.codeName || config.defaultCaption, width / 2, width + captionHeight / 2);

    codeDataUrl = canvas.toDataURL("image/png");
    const img = $("#code-img");
    img.src = codeDataUrl;
    img.hidden = false;
    $("#qr-empty").hidden = true;
    $("#code-tip").hidden = !isWeChat;
    $("#download").hidden = isWeChat;
    return true;
  }

  function clearPreview() {
    codeDataUrl = "";
    const img = $("#code-img");
    img.hidden = true;
    img.removeAttribute("src");
    $("#qr-empty").hidden = false;
    $("#code-tip").hidden = true;
    $("#download").hidden = true;
  }

  // ==================== 事件 ====================

  const form = $("#callme-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = readValues();
    if (!validate(values)) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    if (generateQr(values)) toast("二维码已生成");
  });

  form.addEventListener("click", (event) => {
    if (event.target.id === "reset") {
      localStorage.removeItem(STORAGE_KEY);
      renderForm();
      clearPreview();
      return;
    }
    if (event.target.id === "example") {
      const example = config.example || {};
      config.fields.forEach((field) => {
        const control = document.getElementById(field.key);
        if (!control) return;
        const value = example[field.key] ?? (field.type === "date" ? todayValue() : "");
        control.value = value;
        control.dispatchEvent(new Event("input", { bubbles: true }));
        setFieldError(field.key, "");
      });
    }
  });

  const layer = $("#code-layer");
  const openModal = () => {
    renderForm();
    layer.classList.add("is-open");
  };
  const closeModal = () => layer.classList.remove("is-open");

  $("#show-code").addEventListener("click", openModal);
  $("#close-layer").addEventListener("click", closeModal);
  layer.addEventListener("click", (event) => {
    if (event.target === layer) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  $("#download").addEventListener("click", () => {
    if (!codeDataUrl) return;
    const link = document.createElement("a");
    link.href = codeDataUrl;
    link.download = `Code_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  renderView();
  renderForm();
  clearPreview();
})();
