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

    var formId = form.getId();
    var gradingStatus = createViaRestApi_(formId, questions);
    if (!gradingStatus.applied && gradingStatus.chunkIndex === 0) {
      // Automatic fallback to FormApp if Forms REST API is not enabled yet
      createViaFormApp_(form, questions);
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

function createViaRestApi_(formId, questions) {
  try {
    var token = ScriptApp.getOAuthToken();
    var requests = [];
    var itemIndex = 0;

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var type = (q.type || 'mcq').toLowerCase();

      if (type === 'header') {
        var headerText = String(q.text || '').trim();
        if (headerText) {
          requests.push({
            createItem: {
              item: {
                title: headerText,
                textItem: {}
              },
              location: { index: itemIndex++ }
            }
          });
        }
        continue;
      }

      if (type === 'matching') {
        var colA = Array.isArray(q.colA) ? q.colA : [];
        var colB = Array.isArray(q.colB) ? q.colB : [];
        var rowAnswers = Array.isArray(q.rowAnswers) ? q.rowAnswers : [];
        var seenRows = {};
        var seenCols = {};
        var uniqueCols = [];
        for (var c = 0; c < colB.length; c++) {
          var colText = String(colB[c] || '').trim();
          if (colText && !seenCols[colText]) {
            seenCols[colText] = true;
            uniqueCols.push({ value: colText });
          }
        }
        var rowQuestions = [];
        for (var r = 0; r < colA.length; r++) {
          var rowText = String(colA[r] || '').trim();
          if (rowText && !seenRows[rowText]) {
            seenRows[rowText] = true;
            var ansText = String(rowAnswers[r] || '').trim();
            var rowObj = { rowQuestion: { title: rowText } };
            if (ansText && seenCols[ansText]) {
              rowObj.grading = {
                pointValue: 1,
                correctAnswers: { answers: [{ value: ansText }] }
              };
            }
            rowQuestions.push(rowObj);
          }
        }
        if (rowQuestions.length > 0 && uniqueCols.length > 0) {
          requests.push({
            createItem: {
              item: {
                title: String(q.question || '').trim() || 'Match the following',
                questionGroupItem: {
                  questions: rowQuestions,
                  grid: {
                    columns: {
                      type: 'RADIO',
                      options: uniqueCols
                    }
                  }
                }
              },
              location: { index: itemIndex++ }
            }
          });
        }
        continue;
      }

      if (type === 'fib') {
        var fibTitle = String(q.question || '').trim() || 'Fill in the blank';
        var fibAns = String(q.answerText || '').trim();
        var fibQuestion = {
          textQuestion: { paragraph: false }
        };
        if (fibAns) {
          fibQuestion.grading = {
            pointValue: 1,
            correctAnswers: { answers: [{ value: fibAns }] },
            generalFeedback: { text: 'Answer key: ' + fibAns }
          };
        } else {
          fibQuestion.grading = { pointValue: 1 };
        }
        requests.push({
          createItem: {
            item: {
              title: fibTitle,
              questionItem: { question: fibQuestion }
            },
            location: { index: itemIndex++ }
          }
        });
        continue;
      }

      // Default: MCQ or True/False
      var rawOptions = Array.isArray(q.options) && q.options.length > 0 ? q.options : ['Option 1'];
      var rawCorrectIdx = typeof q.correctAnswerIndex === 'number' ? q.correctAnswerIndex : 0;
      if (rawCorrectIdx < 0 || rawCorrectIdx >= rawOptions.length) rawCorrectIdx = 0;

      var seenOpts = {};
      var uniqueOpts = [];
      var correctVal = '';
      for (var j = 0; j < rawOptions.length; j++) {
        var optText = String(rawOptions[j] || '').trim();
        if (!optText) continue;
        if (!seenOpts[optText]) {
          seenOpts[optText] = true;
          uniqueOpts.push({ value: optText });
        }
        if (j === rawCorrectIdx) {
          correctVal = optText;
        }
      }
      if (uniqueOpts.length === 0) {
        uniqueOpts.push({ value: 'Option 1' });
      }
      if (!correctVal) {
        correctVal = uniqueOpts[0].value;
      }

      requests.push({
        createItem: {
          item: {
            title: String(q.question || '').trim() || 'Question',
            questionItem: {
              question: {
                choiceQuestion: {
                  type: 'RADIO',
                  options: uniqueOpts
                },
                grading: {
                  pointValue: 1,
                  correctAnswers: { answers: [{ value: correctVal }] }
                }
              }
            }
          },
          location: { index: itemIndex++ }
        }
      });
    }

    var CHUNK_SIZE = 100;
    var batchUrl = 'https://forms.googleapis.com/v1/forms/' + formId + ':batchUpdate';
    for (var start = 0; start < requests.length; start += CHUNK_SIZE) {
      var chunkIndex = Math.floor(start / CHUNK_SIZE);
      var chunk = requests.slice(start, start + CHUNK_SIZE);
      var res = UrlFetchApp.fetch(batchUrl, {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + token },
        payload: JSON.stringify({ requests: chunk }),
        muteHttpExceptions: true
      });
      if (res.getResponseCode() !== 200) {
        return {
          applied: false,
          mode: 'rest',
          chunkIndex: chunkIndex,
          code: res.getResponseCode(),
          body: res.getContentText()
        };
      }
    }

    return { applied: true, mode: 'rest', count: itemIndex };
  } catch (e) {
    return { applied: false, mode: 'rest', chunkIndex: 0, error: String(e) };
  }
}

function createViaFormApp_(form, questions) {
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
      var uniqueRows = [];
      var seenRows = {};
      for (var r = 0; r < colA.length; r++) {
        var rowText = String(colA[r] || '').trim();
        if (rowText && !seenRows[rowText]) {
          seenRows[rowText] = true;
          uniqueRows.push(rowText);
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
      }
      continue;
    }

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
