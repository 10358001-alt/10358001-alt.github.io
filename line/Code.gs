// LINE BOT Webhook for Google Apps Script

var LINE_REPLY_URL = 'https://api.line.me/v2/bot/message/reply';
var LINE_CHANNEL_ACCESS_TOKEN = 'p9yAItuNnAIGsM8yJlpvKub0jq3lQTME6VY0mwMCfLXC8oKXE33F/bWVLcbFnM+dQTTh6IGmo1XWGEo5WDS0v/HdACcAJoHctfJBiAImcxd5d0ejAtBpET+NOFQerm/B9wgOXRLjui2tVpiAJst/JgdB04t89/1O/w1cDnyilFU=';
var LINE_CHANNEL_SECRET = '請填入 LINE Channel secret';

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, message: 'LINE webhook is running' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var rawBody = e && e.postData ? e.postData.contents : '';

    if (!rawBody) {
      return webhookResponse(false, 'Empty request body');
    }

    if (!validLineSignature(rawBody, e)) {
      return webhookResponse(false, 'Invalid LINE signature');
    }

    var body = JSON.parse(rawBody);

    (body.events || []).forEach(function(event) {
      if (event.type !== 'message') {
        return;
      }

      var receivedText = getReceivedText(event.message);
      replyToLine(event.replyToken, '機器人讀到：' + receivedText);
    });

    return webhookResponse(true, 'Webhook processed');
  } catch (error) {
    console.error(error);
    return webhookResponse(false, error.message || String(error));
  }
}

function getReceivedText(message) {
  if (!message) {
    return '未知資料';
  }

  if (message.type === 'text') {
    return message.text || '';
  }

  if (message.type === 'image') {
    return '圖片';
  }

  if (message.type === 'video') {
    return '影片';
  }

  if (message.type === 'audio') {
    return '音訊';
  }

  if (message.type === 'file') {
    return '檔案：' + (message.fileName || '');
  }

  if (message.type === 'location') {
    return '位置：' + (message.title || '') + ' ' + (message.address || '');
  }

  if (message.type === 'sticker') {
    return '貼圖';
  }

  return '不支援的訊息類型（' + message.type + '）';
}

function replyToLine(replyToken, text) {
  if (!LINE_CHANNEL_ACCESS_TOKEN || LINE_CHANNEL_ACCESS_TOKEN.indexOf('請填入') === 0) {
    throw new Error('Please set LINE_CHANNEL_ACCESS_TOKEN in Code.gs');
  }

  var response = UrlFetchApp.fetch(LINE_REPLY_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + LINE_CHANNEL_ACCESS_TOKEN
    },
    payload: JSON.stringify({
      replyToken: replyToken,
      messages: [{ type: 'text', text: text }]
    }),
    muteHttpExceptions: true
  });

  if (response.getResponseCode() >= 300) {
    throw new Error('LINE reply failed: ' + response.getContentText());
  }
}

function validLineSignature(rawBody, e) {
  if (!LINE_CHANNEL_SECRET || LINE_CHANNEL_SECRET.indexOf('請填入') === 0) {
    return true;
  }

  var signature = e && e.parameter && e.parameter['x-line-signature'];
  if (!signature) {
    var headers = e && e.headers ? e.headers : {};
    signature = headers['x-line-signature'] || headers['X-Line-Signature'];
  }

  if (!signature) {
    return false;
  }

  var digest = Utilities.computeHmacSignature(
    Utilities.MacAlgorithm.HMAC_SHA_256,
    LINE_CHANNEL_SECRET,
    rawBody,
    Utilities.Charset.UTF_8
  );

  return Utilities.base64Encode(digest) === signature;
}

function webhookResponse(success, message) {
  return ContentService
    .createTextOutput(JSON.stringify({ success: success, message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}
