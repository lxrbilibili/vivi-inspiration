# 海外社媒灵感库网页 · 更新说明

网页文件在 `site/` 文件夹里。双击 `site/index.html`，用浏览器打开就能看，不需要联网，也没有上传到任何网站。

## 文件说明

| 文件 | 作用 |
|---|---|
| `index.html` | 网页入口 |
| `data.js` | **所有条目的数据都在这里**，新增或修改条目只改这个文件 |
| `app.js` / `style.css` | 网页的显示逻辑和样式，一般不用改 |
| `media/编号/` | 每条的视频、封面帧或轮播图 |
| `UPDATE.md` | 本说明 |

`items/` 里的原始文件保持不动。网页用的是复制到 `site/media/` 的副本。

## 新增一条参考

1. **定编号。** 接着现有最大编号往下排，例如现在最大是 29，新的一条就是 `30`。编号写成两位数。

2. **放画面文件。** 在 `site/media/` 下新建文件夹 `30/`，把文件复制进去，按下面命名：
   - 视频：视频命名为 `video.mp4`；再放一张封面帧，命名为 `poster.jpg`（可以从视频里截一帧，或用已有的截帧）。
   - 轮播：按顺序命名为 `slide01.jpg`、`slide02.jpg`、`slide03.jpg`……
   - 单图或截图：命名为 `image.jpg` 或 `image.png`。
   
   如果视频在浏览器里放不出来，多半是编码问题。可以用下面的命令转成通用的 H.264：
   `ffmpeg -i 原视频.mp4 -c:v libx264 -pix_fmt yuv420p -c:a aac media/30/video.mp4`

3. **在 `data.js` 里加一条。** 打开 `data.js`，找到 `entries` 列表最后一条（29）的结尾 `}`，在它后面加一个英文逗号，然后粘贴下面的模板并填写。注意：字段名和文字外面用英文双引号；文字里如果有英文双引号，要写成 `\"`；换行写成 `\n`。没有的内容填 `null`（不加引号）。

```js
    {
      "id": "30",
      "title": "品牌名 + 简短标题",
      "account": "账号显示名",
      "handle": "账号用户名",
      "date": "2026-12-23",
      "dateNote": null,
      "categories": ["产品构图与背景", "视频"],
      "type": "video",
      "url": "https://www.instagram.com/reel/xxxx/",
      "media": {
        "type": "video",
        "video": "media/30/video.mp4",
        "poster": "media/30/poster.jpg",
        "images": []
      },
      "caption": "原帖 caption 原文",
      "captionNote": null,
      "visual": "画面说明（中文）",
      "use": "Sherry 说的用途",
      "caution": "注意事项",
      "extra": null,
      "transcript": null
    }
```

   不同形式的 `media` 写法：
   - 视频：`"type": "video"`，外层 `"type"` 也写 `"video"`。
   - 轮播：外层 `"type"` 和 `media` 里的 `"type"` 都写 `"carousel"`，`media` 写成
     `"media": { "type": "carousel", "video": null, "poster": null, "images": ["media/30/slide01.jpg", "media/30/slide02.jpg"] }`
   - 单图或截图：两处 `"type"` 都写 `"image"`，`media` 写成
     `"media": { "type": "image", "video": null, "poster": null, "images": ["media/30/image.png"] }`

   其他字段：
   - `categories`：从这七个主题分类里选，第一个是主分类：`圣诞与节日`、`图片`、`产品构图与背景`、`产品动态与卡点`、`饮品与冲泡`、`口播与生活场景`、`人物与身体画面`。确实同时属于两类时可以写两个，例如 `["图片", "圣诞与节日"]`。
   - **视频总分类（2026-12-24 新增）：** 只要这条的 `type` 是 `"video"`，就在 `categories` 的**最后**再加一个 `"视频"`，例如 `["产品动态与卡点", "视频"]`。`视频` 不要放在第一个，主分类仍然写主题分类。轮播和单图不加 `视频`。
   - **图片总分类（2026-12-24）：** 原来的 `轮播结构` 已改名为 `图片`。只要这条的 `type` 是 `"carousel"` 或 `"image"`，`categories` 里就要有 `"图片"`。如果它已经是主分类，保持在第一个；否则加在最后，不要盖掉原来的主题分类。视频不加 `图片`。
   - `date`：发布日期，格式 `YYYY-MM-DD`。查不到就填 `null`，网页会显示「发布日期未知」，可以在 `dateNote` 里写原因。**不要猜日期。**
   - `caption`：原帖 caption，保留原文语言。没有就填 `null`，网页会显示「无 caption」。**不要编 caption。**
   - `url`：原帖链接。Sherry 直接发的截图没有链接，填 `null`。
   - `transcript`：有口播或讲解原文时写成 `{ "label": "口播原文", "text": "……" }`，否则填 `null`。
   - 如果要新增一个分类，先把它加到文件开头的 `"categories"` 列表里，再在条目里使用。

4. **检查。** 重新打开（或刷新）`index.html`，确认新条目出现在卡片墙上，封面、视频或轮播能显示，发布日期、caption 和分类正确。如果页面空白，多半是 `data.js` 里少了逗号、引号或括号，检查刚加的那一段。
   在网址后面加 `#30` 可以直接打开第 30 条。

5. **同步 README。** 建议同时在上一级的 `README.md` 里补上这一条的记录，保持两边一致。

6. **重新打包（可选）。** 需要发给别人时，把 `site/` 文件夹重新压缩成 zip。
