const CORRECTIONS_SETUP = {
  correctionsSheet: 'Correções',
  accessSheet: 'Acessos',
  membersSpreadsheetId: '1YySQhciy-krA4LcK8IRlvLNR3TGomNuk3fzGM_ehJaw',
  membersSheet: 'Listagem de Membros',
  correctionsHeaders: [
    'ID', 'Data de envio', 'Nick', 'Número de ordem', 'Tipo', 'Local da correção',
    'Síntese', 'Trecho atual', 'Trecho corrigido', 'Status', 'Analisado por',
    'Data da análise', 'Observação da análise',
  ],
  accessHeaders: ['Token', 'Nick', 'Cargo', 'Ativo'],
};

function onOpen() {
  createCorrectionsMenu_();
}

function createCorrectionsMenu_() {
  SpreadsheetApp.getUi()
    .createMenu('CFO')
    .addItem('Gerar token de acesso', 'generateAccessToken')
    .addSeparator()
    .addItem('Configurar planilha', 'setupCorrectionsSpreadsheet')
    .addToUi();
}

function setupCorrectionsSpreadsheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const correctionsSheet = getOrCreateSetupSheet_(spreadsheet, CORRECTIONS_SETUP.correctionsSheet);
  const accessSheet = getOrCreateSetupSheet_(spreadsheet, CORRECTIONS_SETUP.accessSheet);

  removeLegacyAccessNameColumn_(accessSheet);
  formatSetupSheet_(correctionsSheet, CORRECTIONS_SETUP.correctionsHeaders, [180, 150, 130, 110, 120, 260, 320, 420, 420, 110, 150, 150, 300]);
  formatSetupSheet_(accessSheet, CORRECTIONS_SETUP.accessHeaders, [260, 180, 140, 90]);
  applyCorrectionsValidations_(correctionsSheet);
  applyAccessValidations_(accessSheet);
  const accessRecords = compactAccessRows_(accessSheet);

  if (accessRecords.length === 0) {
    const userInterface = SpreadsheetApp.getUi();
    const nickPrompt = userInterface.prompt(
      'Configurar acesso inicial',
      'Informe o nick do administrador:',
      userInterface.ButtonSet.OK_CANCEL,
    );
    const initialNick = nickPrompt.getSelectedButton() === userInterface.Button.OK
      ? nickPrompt.getResponseText().trim()
      : '';
    const initialToken = createAccessToken_(initialNick || 'CFO', accessSheet);
    accessSheet.getRange(2, 1, 1, 4).setValues([[initialToken, initialNick, '', true]]);
    applyAccessCargoFormulas_(accessSheet, 1);
    accessSheet.getRange(2, 1).setNote('Token inicial de acesso à área de análise.');
    createCorrectionsMenu_();
    SpreadsheetApp.getUi().alert(`Estrutura criada. Token inicial: ${initialToken}`);
    return;
  }

  fillMissingAccessNicks_(accessSheet);
  applyAccessCargoFormulas_(accessSheet, accessRecords.length);
  createCorrectionsMenu_();
  SpreadsheetApp.getUi().alert('As abas "Correções" e "Acessos" estão prontas para uso.');
}

function getOrCreateSetupSheet_(spreadsheet, sheetName) {
  return spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
}

function removeLegacyAccessNameColumn_(sheet) {
  if (sheet.getLastColumn() >= 2 && sheet.getRange(1, 2).getDisplayValue() === 'Nome') {
    sheet.deleteColumn(2);
  }
}

function fillMissingAccessNicks_(sheet) {
  const userInterface = SpreadsheetApp.getUi();
  const accessRows = getAccessRows_(sheet).map((accessRecord) => accessRecord.slice(0, 2));
  if (accessRows.length === 0) return;

  accessRows.forEach((accessRow, rowIndex) => {
    const token = String(accessRow[0]).trim();
    const nick = String(accessRow[1]).trim();
    if (!token || nick) return;

    const tokenPrefix = token.includes('-') ? token.split('-')[0] : '';
    const nickPrompt = userInterface.prompt(
      'Completar acesso existente',
      `Informe o nick do acesso na linha ${rowIndex + 2}:`,
      userInterface.ButtonSet.OK_CANCEL,
    );
    if (nickPrompt.getSelectedButton() !== userInterface.Button.OK) return;
    const informedNick = nickPrompt.getResponseText().trim() || tokenPrefix;
    if (informedNick) sheet.getRange(rowIndex + 2, 2).setValue(informedNick);
  });
}

function getAccessRows_(sheet) {
  const availableRows = Math.max(sheet.getMaxRows() - 1, 1);
  return sheet.getRange(2, 1, availableRows, CORRECTIONS_SETUP.accessHeaders.length)
    .getValues()
    .filter((accessRow) => String(accessRow[0]).trim());
}

function compactAccessRows_(sheet) {
  const accessRecords = getAccessRows_(sheet);
  const availableRows = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, 1, availableRows, CORRECTIONS_SETUP.accessHeaders.length).clearContent();
  if (accessRecords.length > 0) {
    sheet.getRange(2, 1, accessRecords.length, CORRECTIONS_SETUP.accessHeaders.length).setValues(accessRecords);
  }
  return accessRecords;
}

function formatSetupSheet_(sheet, headers, widths) {
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange
    .setValues([headers])
    .setBackground('#0b3d2c')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  widths.forEach((width, index) => sheet.setColumnWidth(index + 1, width));
  sheet.setFrozenRows(1);
  sheet.setHiddenGridlines(true);
  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, sheet.getMaxRows(), headers.length).createFilter();
  }
}

function applyCorrectionsValidations_(sheet) {
  const availableRows = Math.max(sheet.getMaxRows() - 1, 1);
  const typeValidation = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Script de aula', 'Script de avaliação', 'Documento'], true)
    .setAllowInvalid(false)
    .build();
  const statusValidation = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Pendente', 'Aprovado', 'Reprovado'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 2, availableRows, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  sheet.getRange(2, 4, availableRows, 1).setNumberFormat('000');
  sheet.getRange(2, 5, availableRows, 1).setDataValidation(typeValidation);
  sheet.getRange(2, 10, availableRows, 1).setDataValidation(statusValidation);
  sheet.getRange(2, 12, availableRows, 1).setNumberFormat('dd/mm/yyyy hh:mm');
}

function applyAccessValidations_(sheet) {
  const availableRows = Math.max(sheet.getMaxRows() - 1, 1);
  const activeValidation = SpreadsheetApp.newDataValidation().requireCheckbox().setAllowInvalid(false).build();
  sheet.getRange(2, 4, availableRows, 1).setDataValidation(activeValidation);
}

function applyAccessCargoFormulas_(sheet, recordCount) {
  const availableRows = Math.max(sheet.getMaxRows() - 1, 1);
  sheet.getRange(2, 3, availableRows, 1).clearContent();
  if (recordCount === 0) return;

  const formulas = Array.from({ length: recordCount }, (_, recordIndex) => {
    const rowNumber = recordIndex + 2;
    return [createAccessCargoFormula_(rowNumber)];
  });
  sheet.getRange(2, 3, recordCount, 1).setFormulas(formulas);
}

function createAccessCargoFormula_(rowNumber) {
  const spreadsheetId = CORRECTIONS_SETUP.membersSpreadsheetId;
  const membersSheet = CORRECTIONS_SETUP.membersSheet;
  return `=INDEX(IMPORTRANGE("${spreadsheetId}";"'${membersSheet}'!E:E");MATCH(B${rowNumber};IMPORTRANGE("${spreadsheetId}";"'${membersSheet}'!F:F");0))`;
}

function generateAccessToken() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(CORRECTIONS_SETUP.accessSheet);
  if (!sheet) throw new Error('Execute setupCorrectionsSpreadsheet primeiro.');
  const accessRecords = compactAccessRows_(sheet);
  const userInterface = SpreadsheetApp.getUi();
  const nickPrompt = userInterface.prompt(
    'Gerar token de acesso',
    'Informe o nick do analista:',
    userInterface.ButtonSet.OK_CANCEL,
  );
  if (nickPrompt.getSelectedButton() !== userInterface.Button.OK) return;
  const nick = nickPrompt.getResponseText().trim();
  if (!nick) {
    userInterface.alert('Informe um nick para gerar o token.');
    return;
  }
  const token = createAccessToken_(nick, sheet);
  const nextRow = accessRecords.length + 2;
  const targetRange = sheet.getRange(nextRow, 1, 1, CORRECTIONS_SETUP.accessHeaders.length);
  targetRange.setValues([[token, nick, '', true]]);
  applyAccessCargoFormulas_(sheet, accessRecords.length + 1);
  SpreadsheetApp.flush();

  if (sheet.getRange(nextRow, 1).getDisplayValue() !== token) {
    throw new Error('O token foi gerado, mas não pôde ser salvo na aba Acessos.');
  }

  spreadsheet.setActiveSheet(sheet);
  sheet.setActiveRange(targetRange);
  userInterface.alert(`Novo token salvo na linha ${nextRow}: ${token}`);
}

function createAccessToken_(nick, sheet) {
  const tokenPrefix = String(nick).trim().replace(/\s+/g, '_').replace(/[^A-Za-z0-9._-]/g, '') || 'CFO';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const existingTokens = getAccessRows_(sheet).map((accessRow) => String(accessRow[0]));
  let token;

  do {
    const randomSuffix = Array.from({ length: 8 }, () => (
      characters.charAt(Math.floor(Math.random() * characters.length))
    )).join('');
    token = `${tokenPrefix}-${randomSuffix}`;
  } while (existingTokens.includes(token));

  return token;
}
