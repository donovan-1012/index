# 三幕回声 THREE ECHOES

一个关于王菲、华晨宇与 Pink Floyd 的静态网页，用三幕回声记录那些离开以后仍留在耳朵里的声音。

## 功能

- 三幕式首页：王菲 Faye Wong、华晨宇 Hua Chenyu、平克·弗洛伊德 Pink Floyd
- 人物肖像与专辑封面展示
- 响应式布局，适配桌面与移动端
- 纯静态实现，无需构建工具
- 支持 GitHub Pages 直接部署

## 如何本地打开

1. 下载或克隆本项目到本地。
2. 进入项目文件夹。
3. 用浏览器直接打开 `index.html`。

也可以启动本地静态服务器：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000/index.html`。

## 部署

将项目推送到 GitHub 仓库，在 Settings → Pages 中选择对应分支根目录即可，入口文件为 `index.html`。