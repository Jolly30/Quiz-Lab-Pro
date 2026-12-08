/**
 * Quiz Lab Pro — Google Apps Script Web App
 *
 * Setup:
 * 1. Open https://script.new/
 * 2. Paste this entire file into Code.gs and save.
 * 3. (Optional) To enable auto-grading answer keys for Fill-in-the-Blank & Matching grids:
 *    - Project Settings -> Show "appsscript.json" manifest file in editor.
 *    - Add "https://www.googleapis.com/auth/forms.body" (plus "https://www.googleapis.com/auth/forms",
 *      "https://www.googleapis.com/auth/drive", "https://www.googleapis.com/auth/script.external_request")
 *      to "oauthScopes" in appsscript.json, then re-authorize.
 * 4. (Optional) Project Settings -> Script Properties -> Add WEBHOOK_SECRET.
 * 5. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web app URL and set it as GOOGLE_FORMS_WEBHOOK_URL in Vercel / .env.
 * 7. (Optional) Triggers -> Add Trigger -> cleanupExpiredForms -> Time-driven -> Day timer.
 */

var EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours
var STORAGE_KEY = 'QUIZ_LAB_PRO_CREATED_FORMS';

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents || '{}');
    var props = PropertiesService.getScriptProperties();
    var expectedSecret = props.getProperty('WEBHOOK_SECRET');

    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized' });
    }

    // Clean up expired forms (> 24h) on each run
    cleanupExpiredForms_();

    var title = payload.title || 'Quiz Lab Pro Export';
    var questions = Array.isArray(payload.questions) ? payload.questions : [];
    if (questions.length === 0) {
      return jsonResponse({ success: false, error: 'No questions provided.' });
    }

    var form = FormApp.create(title);
    form.setIsQuiz(true);
    form.setDescription('Exported from Quiz Lab Pro. Make a copy to save to your own Google Drive (temporary link expires in 24 hours).');

    var itemIndex = 0;
    var pendingGradings = [];

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var type = (q.type || 'mcq').toLowerCase();

      if (type === 'header') {
        if (q.text) {
          form.addSectionHeaderItem().setTitle(q.text);
          itemIndex++;
        }
        continue;
      }

      if (type === 'matching') {
        var colA = Array.isArray(q.colA) ? q.colA : [];
        var colB = Array.isArray(q.colB) ? q.colB : [];
        var rowAnswers = Array.isArray(q.rowAnswers) ? q.rowAnswers : [];
        var uniqueRows = [];
        var uniqueRowAnswers = [];
        var seenRows = {};
        for (var r = 0; r < colA.length; r++) {
          var rowText = String(colA[r] || '').trim();
          if (rowText && !seenRows[rowText]) {
            seenRows[rowText] = true;
            uniqueRows.push(rowText);
            uniqueRowAnswers.push(String(rowAnswers[r] || '').trim());
          }
        }
        var uniqueCols = [];
        var seenCols = {};
        for (var c = 0; c < colB.length; c++) {
          var colText = String(colB[c] || '').trim();
          if (colText && !seenCols[colText]) {
            seenCols[colText] = true;
            uniqueCols.push(colText);
          }
        }
        if (uniqueRows.length > 0 && uniqueCols.length > 0) {
          var grid = form.addGridItem();
          grid.setTitle(q.question || 'Match the following');
          grid.setRows(uniqueRows);
          grid.setColumns(uniqueCols);
          pendingGradings.push({
            index: itemIndex,
            type: 'matching',
            rowAnswers: uniqueRowAnswers
          });
          itemIndex++;
        }
        continue;
      }

      if (type === 'fib') {
        var textItem = form.addTextItem();
        textItem.setTitle(q.question || 'Fill in the blank');
        textItem.setPoints(1);
        if (q.answerText) {
          textItem.setGeneralFeedback(
            FormApp.createFeedback().setText('Answer key: ' + q.answerText).build()
          );
          pendingGradings.push({
            index: itemIndex,
            type: 'fib',
            answerText: String(q.answerText)
          });
        }
        itemIndex++;
        continue;
      }

      // Default: MCQ or True/False
      var options = Array.isArray(q.options) && q.options.length > 0 ? q.options : ['Option 1'];
      var correctIdx = typeof q.correctAnswerIndex === 'number' ? q.correctAnswerIndex : 0;
      if (correctIdx < 0 || correctIdx >= options.length) correctIdx = 0;

      var mcItem = form.addMultipleChoiceItem();
      mcItem.setTitle(q.question || 'Question');
      mcItem.setPoints(1);

      var choices = [];
      for (var j = 0; j < options.length; j++) {
        choices.push(mcItem.createChoice(String(options[j]), j === correctIdx));
      }
      mcItem.setChoices(choices);
      itemIndex++;
    }

    var formId = form.getId();
    var gradingStatus = { applied: true };
    if (pendingGradings.length > 0) {
      gradingStatus = applyRestApiGrading_(formId, pendingGradings);
    }
    var file = DriveApp.getFileById(formId);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    trackCreatedForm_(formId);

    return jsonResponse({
      success: true,
      formId: formId,
      copyUrl: 'https://docs.google.com/forms/d/' + formId + '/copy',
      gradingStatus: gradingStatus
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message || String(err) });
  }
}

function applyRestApiGrading_(formId, pendingGradings) {
  try {
    var token = ScriptApp.getOAuthToken();
    var baseUrl = 'https://forms.googleapis.com/v1/forms/' + formId;
    var getRes = UrlFetchApp.fetch(baseUrl, {
      method: 'get',
      headers: { Authorization: 'Bearer ' + token },
      muteHttpExceptions: true
    });
    if (getRes.getResponseCode() !== 200) {
      return { applied: false, step: 'get', code: getRes.getResponseCode(), body: getRes.getContentText() };
    }

    var formObj = JSON.parse(getRes.getContentText() || '{}');
    var items = Array.isArray(formObj.items) ? formObj.items : [];
    var requests = [];

    for (var i = 0; i < pendingGradings.length; i++) {
      var entry = pendingGradings[i];
      var item = items[entry.index];
      if (!item || !item.itemId) continue;

      if (entry.type === 'fib' && entry.answerText && item.questionItem) {
        requests.push({
          updateItem: {
            item: {
              itemId: item.itemId,
              questionItem: {
                question: {
                  grading: {
                    pointValue: 1,
                    correctAnswers: {
                      answers: [{ value: entry.answerText }]
                    }
                  }
                }
              }
            },
            location: { index: entry.index },
            updateMask: 'questionItem.question.grading'
          }
        });
      } else if (entry.type === 'matching' && item.questionGroupItem && Array.isArray(item.questionGroupItem.questions)) {
        var existingRows = item.questionGroupItem.questions;
        var updatedRows = [];
        for (var r = 0; r < existingRows.length; r++) {
          var rowObj = existingRows[r];
          var ans = entry.rowAnswers[r];
          var updatedRow = {
            rowQuestion: rowObj.rowQuestion
          };
          if (ans) {
            updatedRow.grading = {
              pointValue: 1,
              correctAnswers: {
                answers: [{ value: ans }]
              }
            };
          }
          updatedRows.push(updatedRow);
        }
        requests.push({
          updateItem: {
            item: {
              itemId: item.itemId,
              questionGroupItem: {
                questions: updatedRows,
                grid: item.questionGroupItem.grid
              }
            },
            location: { index: entry.index },
            updateMask: 'questionGroupItem.questions'
          }
        });
      }
    }

    if (requests.length > 0) {
      var batchRes = UrlFetchApp.fetch(baseUrl + ':batchUpdate', {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + token },
        payload: JSON.stringify({ requests: requests }),
        muteHttpExceptions: true
      });
      if (batchRes.getResponseCode() !== 200) {
        return { applied: false, step: 'batchUpdate', code: batchRes.getResponseCode(), body: batchRes.getContentText() };
      }
    }
    return { applied: true };
  } catch (e) {
    return { applied: false, step: 'exception', error: String(e) };
  }
}

function cleanupExpiredForms() {
  cleanupExpiredForms_();
}

function trackCreatedForm_(formId) {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty(STORAGE_KEY);
  var list = [];
  if (raw) {
    try { list = JSON.parse(raw); } catch (e) { list = []; }
  }
  list.push({ id: formId, createdAt: Date.now() });
  props.setProperty(STORAGE_KEY, JSON.stringify(list));
}

function cleanupExpiredForms_() {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty(STORAGE_KEY);
  if (!raw) return;

  var list = [];
  try { list = JSON.parse(raw); } catch (e) { return; }

  var now = Date.now();
  var remaining = [];
  for (var i = 0; i < list.length; i++) {
    var entry = list[i];
    if (now - entry.createdAt >= EXPIRY_MS) {
      try {
        DriveApp.getFileById(entry.id).setTrashed(true);
      } catch (e) {
        // File may already be deleted
      }
    } else {
      remaining.push(entry);
    }
  }
  props.setProperty(STORAGE_KEY, JSON.stringify(remaining));
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
