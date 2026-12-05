/**
 * Quiz Lab Pro — Google Apps Script Web App
 *
 * Setup:
 * 1. Open https://script.new/
 * 2. Paste this entire file into Code.gs and save.
 * 3. (Optional) Project Settings -> Script Properties -> Add WEBHOOK_SECRET.
 * 4. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web app URL and set it as GOOGLE_FORMS_WEBHOOK_URL in Vercel / .env.
 * 6. (Optional) Triggers -> Add Trigger -> cleanupExpiredForms -> Time-driven -> Day timer.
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

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var type = (q.type || 'mcq').toLowerCase();

      if (type === 'header') {
        if (q.text) {
          form.addSectionHeaderItem().setTitle(q.text);
        }
        continue;
      }

      if (type === 'matching') {
        var colA = Array.isArray(q.colA) ? q.colA : [];
        var colB = Array.isArray(q.colB) ? q.colB : [];
        if (colA.length > 0 && colB.length > 0) {
          var grid = form.addGridItem();
          grid.setTitle(q.question || 'Match the following');
          grid.setRows(colA);
          grid.setColumns(colB);
        }
        continue;
      }

      if (type === 'fib') {
        var textItem = form.addTextItem();
        textItem.setTitle(q.question || 'Fill in the blank');
        textItem.setPoints(1);
        if (q.answerText) {
          textItem.setHelpText('Answer key: ' + q.answerText);
        }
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
    }

    var formId = form.getId();
    var file = DriveApp.getFileById(formId);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    trackCreatedForm_(formId);

    return jsonResponse({
      success: true,
      formId: formId,
      copyUrl: 'https://docs.google.com/forms/d/' + formId + '/copy'
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message || String(err) });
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
