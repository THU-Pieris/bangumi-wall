# Bangumi Wall | Bangumi 封面墙

## 使用方法

```
https://thu-pieris.github.io/bangumi-wall/#username=<username>&subject=<subject>&collection=<collection>&aspect=<aspect>&rows=<rows>&padding=<padding>
```

## 参数说明

```
username: 用户名
subject: all | anime | book | music | game | real
collection: all | wish | collect | doing | on_hold | dropped（doing 也可写作 do）
aspect: 2/3 | 1 | 或者任意数字，默认 2/3
rows: 显示的行数，任意整数，如果不添加将自动计算
padding: 每张图片之间的间距，任意整数，单位 px，如果不添加将使用默认值，默认 6
```

`subject` 和 `collection` 可以用英文逗号填多个值，例如 `subject=anime,game&collection=doing,collect`。多个值时会分别请求每种组合，合并后按收藏更新时间取最近的 100 条。

## 示例

### 动画收藏

```
https://thu-pieris.github.io/bangumi-wall/#username=sai&subject=anime&collection=all
```

### 游戏收藏

```
https://thu-pieris.github.io/bangumi-wall/#username=sai&subject=game&collection=all
```

### 在看和看过的动画、游戏

```
https://thu-pieris.github.io/bangumi-wall/#username=sai&subject=anime,game&collection=doing,collect
```

### 音乐收藏

```
https://thu-pieris.github.io/bangumi-wall/#username=sai&subject=music&collection=all&aspect=1&rows=4&padding=0
```

## 数据来源与 NSFW 过滤

收藏数据来自 Bangumi 新一代接口 `next.bgm.tv/p1`，每次取最近更新的 100 条。该接口在匿名访问时不返回 NSFW 条目，所以封面墙不会显示它们。

这个接口不允许跨域，静态页面无法直接请求，需要经过一层代理：

- 本地开发：`pnpm dev` 时由 Vite 开发服务器代理，无需额外配置。
- 线上部署：使用 `worker/` 里的 Cloudflare Worker。

注意：`p1` 是 Bangumi 官方自用的私有接口，字段可能变动。

## 部署代理

```
cd worker
npx wrangler login
npx wrangler deploy
```

部署后会得到一个 `https://bangumi-wall-proxy.<子域名>.workers.dev` 地址，构建前端时通过环境变量 `VITE_API_BASE` 传入（不带结尾斜杠）：

- 本地构建：复制 `.env.example` 为 `.env.production.local` 并填入地址（只影响生产构建，`pnpm dev` 仍走 Vite 代理），再执行 `pnpm build`。
- GitHub Actions：在仓库 Settings → Secrets and variables → Actions → Variables 里添加 `VITE_API_BASE`。
