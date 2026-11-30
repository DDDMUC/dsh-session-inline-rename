# dsh-session-inline-rename

会话标题就地改名 —— 点顶栏那条标题，原地变成输入框。

## 用法

| 位置 | 手势 | 为什么
| --- | --- | --- |
| 顶栏标题（面包屑） | **单击** | 产品里点击它什么都不做，所以一击即改 |

进去之后：标题原地变成输入框（已全选），直接打字；`Enter` 或点别处保存，`Esc` 取消；内容没改或清空则不提交。

## 侧边栏为什么不参与

侧边栏会话行的单击是「打开这个会话」，双击是产品自己的重命名对话框 —— 那个手势归产品，
抢过来只会让「点一下开会话」变慢。所以本插件只改**顶栏标题**这一处。

## 它是怎么做的

- **客户端**：捕获阶段的 `click` 监听。命中 `[class*="_crumbCurrent"]` 后，
  在标题位置浮起一个盒子：**盒子带边框与内距，但用负偏移把它们抵掉**，
  所以文字一个像素都不动，进入/离开编辑只看到边框与阴影出现或消失。
  盒子尺寸取自标题的实测行盒。输入框自己什么都不画
  （`border:0; padding:0; background:transparent; font:inherit`）。
  编辑期间标题设成 `visibility: hidden`，关闭时原样还原；只改可逆的样式与
  文本，不替换任何 slot，也不动 React 的节点结构；模块带单例标记，重复激活
  不会叠出两个输入框。
- **宿主**：`POST /dsh-session-rename/rename { sessionId, title }`，仅限
  loopback + 同源请求；内部调用产品自带的 `sessionController.rename`，所以
  标题事件、侧边栏/顶栏投影都和「…」菜单里的重命名完全一致。

## 说明

- 选择器依赖 CSS Module 的**局部类名后缀**（`_crumbCurrent` / `_sessionRow`），
  不依赖每次构建都会变的哈希前缀；产品大改结构时可能需要跟着调一次。
- 没有 host half 时，点标题仍会打开输入框，但保存会提示「改名接口没有响应」。

## 从 `dsh-session-rename-dblclick` 改名

旧名字里的 `dblclick` 已经和功能不符（侧边栏那条双击路径已移除），所以换成了
  `dsh-session-inline-rename`。旧包已标记 deprecated，请改用本包。
