// LINE BOT Webhook for Google Apps Script

var LINE_REPLY_URL = 'p/XnVZNPnnZpE02cXbzndndHdFrGQlL55UGPMyVK+A7Bm73bRpqxa+c0N3agaBy0QTTh6IGmo1XWGEo5WDS0v/HdACcAJoHctfJBiAImcxelm8rpFjwqBUetsILG/eD+hyOuAkojtlZA5iFD9mokGQdB04t89/1O/w1cDnyilFU=';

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

    // Optional but recommended: set LINE_CHANNEL_SECRET in Script Properties.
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
  var accessToken = PropertiesService.getScriptProperties()
    .getProperty('LINE_CHANNEL_ACCESS_TOKEN');

  if (!accessToken) {
    throw new Error('Please set LINE_CHANNEL_ACCESS_TOKEN in Script Properties');
  }

  var response = UrlFetchApp.fetch(LINE_REPLY_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + accessToken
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
  var properties = PropertiesService.getScriptProperties();
  var channelSecret = properties.getProperty('LINE_CHANNEL_SECRET');

  // Signature check is disabled until LINE_CHANNEL_SECRET is configured.
  if (!channelSecret) {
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
    channelSecret,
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
