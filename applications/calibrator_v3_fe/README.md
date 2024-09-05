# calibration_fe

## 注意事项

在开发的过程中，你应该进行如下配置：

- _src/main_dev.js_ 中的 `axios.defaults.baseURL` 设置为你的后端服务器地址。注意对应的后端服务器 api 必须要允许跨域访问。

在发布过程中，如果你使用 c++ 静态服务器托管本项目静态文件，你应该进行如下配置：

- _vue.config.js_ 中的 `publicPath` 设置为你的后端静态资源文件地址, 默认为 `/fe/`.
- _src/main_prod.js_ 中的 `axios.defaults.baseURL` 设置为你的后端相对地址, 默认为 `/api/v1/`。后端允不允许跨域都无所谓，因为资源请求不会跨域。
- 修改最大响应时间，默认响应时间为 5s，在某些性能弱的电脑上处理时间可能过长，会出现 network error 这一错误。这时可以在[request.js](./src/network/request.js)修改最大响应时间:

```js
// python 服务器
export const pserverCfg = {
  baseURL: '/cali/api/s1/v1',
  timeout: 5000,
}
```

## Project setup

```
npm install
```

安装时 basic-three 的权限问题，需要配置代理
```
npm install basic-three --registry=https://oubaituo1-npm.pkg.coding.net/common/basic-three/
```
如果遇到权限问题，需要配置凭证

### Compiles and hot-reloads for development

```
npm run dev
```

### Compiles and minifies for production

```
npm run build
```

### Lints and fixes files

```
npm run format
```
