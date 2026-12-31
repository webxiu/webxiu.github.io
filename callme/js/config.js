/**
 * Call Me 配置：文案、表单字段、二维码地址都在这里维护
 */
window.CALLME_CONFIG = {
  brand: "Call Me",
  slogan: "扫码即可联系我",
  badge: "电子名片",
  defaultTitle: "欢迎使用 Call Me",
  defaultContent: "扫码即可查看联系信息，一键拨打电话。",
  defaultCaption: "请扫码联系",
  defaultTime: "",
  footer: "© Call Me · By @Hailen",
  wechat: {
    title: "联系作者",
    image: "./images/wechat.jpg",
    alt: "联系作者"
  },
  description: [
    "扫码一键拨打电话，使用简单方便",
    "自定义显示标题、内容、时间及二维码名称",
    "可作为个人电子名片与提醒信息展示",
    "可打印张贴在车辆、门窗、公告栏等场景",
    "内容仅写入二维码，不收集个人信息"
  ],
  qr: {
    width: 400,
    padding: 20,
    captionHeight: 72,
    captionSize: 22
  },
  labels: {
    generate: "生成二维码",
    modalTitle: "生成我的二维码",
    modalSub: "填写信息，生成专属二维码",
    submit: "提交生成",
    reset: "清空",
    example: "示例",
    download: "下载二维码",
    call: "直接呼叫",
    dial: "拨号",
    createOwn: "去生成我的二维码",
    qrTip: "长按二维码保存",
    qrEmpty: "填写信息后生成二维码",
    featuresTitle: "它能做什么",
    previewInvalidTitle: "二维码内容无法解析",
    previewInvalidText: "请重新生成二维码后再试"
  },
  example: {
    tel: "18888888888",
    title: "临时停车",
    content: "您好，车辆临时停放，如有不便请直接呼叫联系，我会第一时间处理。感谢理解！",
    author: "车主",
    codeName: "扫码挪车"
  },
  fields: [
    {
      key: "tel",
      label: "手机号",
      type: "tel",
      placeholder: "请输入手机号",
      maxlength: 11,
      required: true,
      message: "请输入手机号",
      pattern: "^1[3-9]\\d{9}$",
      patternMessage: "手机号格式不正确"
    },
    {
      key: "title",
      label: "标题",
      type: "text",
      placeholder: "标题（18 字以内）",
      maxlength: 18,
      required: true,
      message: "请填写标题"
    },
    {
      key: "content",
      label: "内容",
      type: "textarea",
      placeholder: "内容（120 字以内）",
      maxlength: 120,
      rows: 3,
      required: true,
      message: "请填写内容"
    },
    {
      key: "time",
      label: "时间",
      type: "date",
      placeholder: "请选择日期",
      required: true,
      message: "请选择时间"
    },
    {
      key: "author",
      label: "署名",
      type: "text",
      placeholder: "如：张三(选填)",
      maxlength: 18,
      required: false
    },
    {
      key: "codeName",
      label: "底部名称",
      type: "text",
      placeholder: "二维码底部显示的名称",
      maxlength: 18,
      required: true,
      message: "请填写底部名称"
    }
  ]
};
