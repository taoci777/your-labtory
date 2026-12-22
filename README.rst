Your Labtory
============

A pixel-art research workspace for exploring how a mentor can review
evidence and redirect a research team. The interface is in Chinese.

像素实验室
----------

在同一张研究地图里整理文献、比较实验路线、追溯论文证据。
六个模拟课题展示了不同的研究流程。无需账号、模型密钥或构建工具。

本地运行
--------

在仓库根目录运行以下命令，然后打开 http://127.0.0.1:8764/ 。

.. code-block:: console

   python3 -m http.server 8764 --bind 127.0.0.1

建议从「推理错误归因」开始。点击分组方案，选择「提出异议」，查看哪些实验需要重新验证。
预览新方案后可以取消或确认。确认会保留历史版本，独立抽检继续推进。

研究地图上方可切换三个环节。

* **文献调研**　记录来源、筛选依据和研究假设。
* **研究验证**　查看节点证据、核算汇总数字、审阅方案。切换到「小模型推理优化」可以尝试分支与合并。
* **论文写作**　将节点快照引入草稿，回查来源并记录审阅意见。

数据与限制
----------

研究数据、进度和研究员回复均为模拟。页面不会实际训练模型或调用外部服务。
笔记和决策保存在当前浏览器的 localStorage，未加密。导出的节点文件可能包含手动录入的内容，请在分享前检查。

开发与测试
----------

页面使用原生 HTML、CSS 和 JavaScript。像素素材已随仓库提供。
如需重新生成素材，可安装 Pillow 后运行 ``python3 sprites.py`` 。

使用 Node.js 运行交互测试。

.. code-block:: console

   npm install --no-save --package-lock=false jsdom@26
   node test.cjs

License
-------

MIT. See LICENSE.
