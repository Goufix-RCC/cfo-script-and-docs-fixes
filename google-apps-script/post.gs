const CORRECTIONS_POST = {
  correctionsSheet: 'Correções',
  allowedTypes: ['Script de aula', 'Script de avaliação', 'Documento'],
  allowedStatuses: ['Aprovado', 'Reprovado'],
  limits: { nick: 40, location: 180, summary: 600, currentText: 5000, correctedText: 5000, note: 600 },
};

function doPost(event) {
  try {
    const payload = JSON.parse(event && event.postData && event.postData.contents || '{}');
    if (payload.action === 'create') return createCorrection_(payload.correction || {});
    if (payload.action === 'review') return reviewCorrection_(payload);
    return correctionsJson_({ success: false, error: 'Ação não reconhecida.' });
  } catch (error) {
    console.error(error);
    return correctionsJson_({ success: false, error: error.message || 'Não foi possível processar a solicitação.' });
  }
}

function createCorrection_(input) {
  const correction = {
    nick: cleanCorrectionValue_(input.nick, 'Nick', true),
    type: cleanCorrectionValue_(input.type, 'Tipo', true),
    location: cleanCorrectionValue_(input.location, 'Local da correção', true),
    summary: cleanCorrectionValue_(input.summary, 'Síntese', true),
    currentText: cleanCorrectionValue_(input.currentText, 'Trecho atual', true),
    correctedText: cleanCorrectionValue_(input.correctedText, 'Trecho corrigido', true),
  };
  if (!CORRECTIONS_POST.allowedTypes.includes(correction.type)) throw new Error('Tipo de correção inválido.');
  Object.keys(CORRECTIONS_POST.limits).forEach((field) => {
    if (correction[field] && correction[field].length > CORRECTIONS_POST.limits[field]) {
      throw new Error(`O campo ${field} ultrapassa o limite permitido.`);
    }
  });

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CORRECTIONS_POST.correctionsSheet);
  if (!sheet) throw new Error('A aba de correções não foi configurada.');
  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    const id = Utilities.getUuid();
    const orderNumber = getNextCorrectionOrderNumber_(sheet);
    sheet.appendRow([
      id, new Date(), safeSheetText_(correction.nick), orderNumber, correction.type,
      safeSheetText_(correction.location), safeSheetText_(correction.summary), safeSheetText_(correction.currentText),
      safeSheetText_(correction.correctedText), 'Pendente', '', '', '',
    ]);
    sheet.getRange(sheet.getLastRow(), 4).setNumberFormat('000');
    return correctionsJson_({ success: true, id });
  } finally {
    lock.releaseLock();
  }
}

function getNextCorrectionOrderNumber_(sheet) {
  if (sheet.getLastRow() < 2) return 1;
  const lastOrderValue = sheet.getRange(sheet.getLastRow(), 4).getValue();
  const lastOrderNumber = Number(lastOrderValue);
  return lastOrderValue !== '' && Number.isFinite(lastOrderNumber)
    ? lastOrderNumber + 1
    : sheet.getLastRow() - 1;
}

function reviewCorrection_(payload) {
  const token = String(payload.token || '').trim();
  const user = findCorrectionsUser_(token);
  if (!user) return correctionsJson_({ success: false, error: 'Token inválido ou inativo.' });
  const reviewerNick = cleanCorrectionValue_(payload.reviewerNick, 'Nick do analista', true);
  const id = String(payload.id || '').trim();
  const status = String(payload.status || '').trim();
  const note = cleanCorrectionValue_(payload.note, 'Observação', false);
  if (!id || !CORRECTIONS_POST.allowedStatuses.includes(status)) throw new Error('Decisão inválida.');
  if (status === 'Reprovado' && !note) throw new Error('Informe o motivo da reprovação.');
  if (note.length > CORRECTIONS_POST.limits.note) throw new Error('A observação ultrapassa o limite permitido.');

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CORRECTIONS_POST.correctionsSheet);
  if (!sheet || sheet.getLastRow() < 2) throw new Error('Correção não encontrada.');
  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    const ids = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getDisplayValues();
    const index = ids.findIndex((row) => row[0] === id);
    if (index === -1) throw new Error('Correção não encontrada.');
    const rowNumber = index + 2;
    if (sheet.getRange(rowNumber, 10).getDisplayValue() !== 'Pendente') {
      throw new Error('Esta sugestão já foi analisada.');
    }
    sheet.getRange(rowNumber, 10, 1, 4).setValues([[
      status, safeSheetText_(reviewerNick), new Date(), safeSheetText_(note),
    ]]);
    return correctionsJson_({ success: true });
  } finally {
    lock.releaseLock();
  }
}

function cleanCorrectionValue_(value, label, required) {
  const cleaned = String(value || '').trim();
  if (required && !cleaned) throw new Error(`Preencha o campo ${label}.`);
  return cleaned;
}

function safeSheetText_(value) {
  const text = String(value || '');
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}
