# 六族争霸

竖屏策略网页游戏：建城、练兵、占地、守王座。六个种族：人族、虫族、魔族、精灵族、妖族、机械族。

- `public/index.html`：成品，单个文件，双击就能玩
- `src/`：源码。改完运行 `python3 src/build.py` 重新生成成品
- `src/tools/bal.js`：六族自动对打，检查平衡（`node src/tools/bal.js 130 0`）
- `wrangler.jsonc`：Cloudflare 部署设置，推到 `main` 就部署 `public/`
