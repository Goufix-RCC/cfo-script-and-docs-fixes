const CORRECTIONS_GET = {
  correctionsSheet: 'Correções',
  accessSheet: 'Acessos',
};

function doGet(event) {
  try {
    const token = String(event && event.parameter && event.parameter.token || '').trim();
    const status = String(event && event.parameter && event.parameter.status || 'Pendente').trim();
    const user = findCorrectionsUser_(token);
    if (!user) return correctionsJson_({ success: false, error: 'Token inválido ou inativo.' });

    const corrections = readCorrections_(status);
    const pendingCount = readCorrections_('Pendente').length;
    return correctionsJson_({ success: true, user, corrections, pendingCount });
  } catch (error) {
    console.error(error);
    return correctionsJson_({ success: false, error: 'Não foi possível consultar as correções.' });
  }
}

function findCorrectionsUser_(token) {
  if (!token) return null;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CORRECTIONS_GET.accessSheet);
  if (!sheet || sheet.getLastRow() < 2) return null;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).getValues();
  const row = rows.find((accessRow) => String(accessRow[0]).trim() === token && accessRow[3] === true);
  return row ? {
    nick: String(row[1] || ''),
    role: String(row[2] || 'Analista'),
  } : null;
}

function readCorrections_(status) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CORRECTIONS_GET.correctionsSheet);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 13).getValues();
  return rows
    .filter((row) => status === 'Todos' || String(row[9]) === status)
    .map((row) => ({
      id: String(row[0]),
      createdAt: formatCorrectionsDate_(row[1]),
      nick: String(row[2]),
      orderNumber: row[3] === '' ? '' : String(row[3]).padStart(3, '0'),
      type: String(row[4]),
      location: String(row[5]),
      summary: String(row[6]),
      currentText: String(row[7]),
      correctedText: String(row[8]),
      status: String(row[9]),
      reviewedBy: String(row[10]),
      reviewedAt: formatCorrectionsDate_(row[11]),
      reviewNote: String(row[12]),
    }))
    .reverse();
}

function formatCorrectionsDate_(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
}

function correctionsJson_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
