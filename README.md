# dsh-session-reminder

Two counters in the DeepSeek Harness left sidebar, so you can tell at a glance what is still running and what finished while you were somewhere else. A conversation counts once, however many subagents carry it out, and the same two counts ride on every Workspace row.

| Badge | Position on the bell | Meaning |
|---|---|---|
| 🔵 Blue circle | top-right | Complete sessions currently running (including one waiting for approval, an answer, or plan review) |
| 🟩 Green rounded square | bottom-right | Complete sessions that finished and are still unread |

A zero count hides its badge; counts above 9 show `9+`. When nothing is running but finished sessions are waiting, the green badge moves to the top-right so it is not hidden under an empty slot.

Clicking the bell opens the reminder page: a blue `▶ N 个进行中` / `▶ N running` group and a green `✓ N 个已完成待查看` / `✓ N finished, unread` group, each row with its status dot, relative finish time and a click target that opens that session.

Each row is a complete session: its title, folder and finish time come from the conversation that started it, and a running row adds how many subagents are working (`3 个子智能体`). Opening the row opens that root conversation.

**Workspace rows.** The same two counts are painted beside the folder name of every Workspace in the browsing region, so a project with work running or an unread finish is visible before you open a conversation.

## What counts

- **Running** — the conversation is running, parked on a pending interaction (approval, question, plan review), or one of its subagents still is. A conversation whose root paused while a child works stays running.
- **Finished, unread** — the conversation's own completion-unread fact, the same one behind the green "done" dot on its Session row. The conversation you are currently viewing does not count, so answering in a session that finishes under you never leaves a stale reminder.
- **One reminder per conversation** — subagent Sessions are implementation detail: the plugin follows their parent links to the root conversation and folds them into it, the way the sidebar tree reports them under their parent's row. A child's own unread state is deliberately ignored, because a child stops after every delegation and trusting it would leave the conversation unread for good.
- **Clearing** — opening a finished conversation marks it read and its reminder goes away with it. A conversation that awaits your answer stays until you respond.

## Install

From GitHub (no build step, no dependencies):

```sh
dsh plugin --profile web add github:cccccccccccccy/dsh-session-reminder
```

Then restart `dsh web`. The plugin is a bundle, and bundles are mounted at boot, so a page refresh on an already-running host is not enough.

Once published to npm, the shorter form is:

```sh
dsh plugin --profile web add dsh-session-reminder
```

Uninstall:

```sh
dsh plugin --profile web remove dsh-session-reminder
```

and restart.

## Privacy

The plugin reads only the Session catalog, per-Session status and Workspace list the host already provides to its own sidebar. It makes no network requests, writes no files, and collects nothing. All of its code is in `index.js` (a no-op host half) and `client.js` (the sidebar UI), both plain readable JavaScript.

## Compatibility

Tested against DSH Web `0.2.1-rc.2`; `engines.dsh` declares `>=0.2.1-rc.1 <0.3.0`. The client half uses the host's client-slot API (`sidebar.panellist`, `main`, `sidebar.footer.action`), the global `useSessions` / `useSessionStatus` / `useWorkspaces` hooks and the locale service. The Workspace half decorates the rendered row element, because the browsing region ships no row seat, so a host release that renames those slots, hooks or row markup would need a matching update here.

## 中文说明

左侧栏铃铛上的两枚徽标：**蓝色圆形**是正在进行中的「完整会话」数（含等待审批 / 等待回答 / 计划待审），**绿色圆角方形**是已完成但还没打开查看的会话数。数量为 0 时徽标隐藏，超过 9 显示 `9+`；只剩已完成会话时，绿色徽标会移到右上角。

一个会话只算一次：即使它把工作拆给多个子智能体执行，也只在提醒里占一行、只加一个数。行的标题、目录、时间取自根会话，进行中时行尾会注明有几个子智能体在工作（如「3 个子智能体」），点开进入根会话。已完成状态只认根会话自己的「未读」事实，所以打开会话提醒就消失，不会被更早结束的子会话卡住；等待你回应的会话会一直留着。

同样的两枚数字也画在浏览区每个工作区文件夹行后面，一眼看出哪个目录有活在跑、有未读的收尾。

点铃铛打开提醒页，按「进行中」和「已完成，待查看」分组列出会话，点任意一行直接打开该会话。你正停留在某个会话里时它结束，不算未读提醒。

安装（GitHub 直装，无需构建）：

```sh
dsh plugin --profile web add github:cccccccccccccy/dsh-session-reminder
```

装完需要**重启 `dsh web`**（bundle 在启动时挂载，刷新页面不够）。卸载用 `dsh plugin --profile web remove dsh-session-reminder`，同样要重启。

插件只读取宿主已经提供给侧栏的会话目录、会话状态与工作区列表，不联网、不写文件、不上报任何数据。兼容性：在 DSH Web `0.2.1-rc.2` 上验证；宿主若改动上述槽位、钩子或工作区行结构，需要同步调整。

## License

MIT
