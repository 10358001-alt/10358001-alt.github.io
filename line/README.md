# LINE BOT GAS 範例

1. 在 GAS 專案的「專案設定」>「指令碼內容」新增：
   - `LINE_CHANNEL_ACCESS_TOKEN`：LINE Messaging API Channel access token
   - `LINE_CHANNEL_SECRET`：LINE Channel secret（建議設定）
2. 部署為「網頁應用程式」，存取權限選「任何人」。
3. 複製部署後的網址，填入 LINE Developers 的「Webhook URL」，並啟用「使用 Webhook」。
4. 使用 LINE 傳送文字後，機器人會回覆例如：`機器人讀到：你好`。

將此資料夾中的 `Code.gs` 和 `appsscript.json` 加入同一個 GAS 專案即可使用。
