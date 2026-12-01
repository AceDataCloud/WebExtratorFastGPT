# Ace Data Cloud 网页提取 FastGPT 插件

![WebExtrator](logo.png)

将一个公开网页的标题、描述、来源和正文 Markdown 提供给工作流。 [接口文档](https://docs.acedata.cloud/openapi/webextrator.json)

安装后配置可调用 `/webextrator/extract` 的应用密钥。填写公开网址并确认计费，然后运行节点一次。输出正文最多 20,000 字符，超出时会返回截断标记。下游应把网页正文作为来源数据处理。

[应用密钥](https://platform.acedata.cloud/console/applications) · [隐私](PRIVACY.md) · [Apache 2.0 许可证](LICENSE)
