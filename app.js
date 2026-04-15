const naranjoItems = [
  { id: 1, q: 'มีรายงานสรุปที่เชื่อถือได้ว่าปฏิกิริยานี้เกิดจากยานี้มาก่อนหรือไม่', options: [{ l: 'Yes', v: 1 }, { l: 'No', v: 0 }, { l: 'Do not know', v: 0 }] },
  { id: 2, q: 'อาการไม่พึงประสงค์เกิดขึ้นหลังให้ยาที่สงสัยหรือไม่', options: [{ l: 'Yes', v: 2 }, { l: 'No', v: -1 }, { l: 'Do not know', v: 0 }] },
  { id: 3, q: 'อาการดีขึ้นเมื่อหยุดยา หรือให้ antagonist หรือไม่', options: [{ l: 'Yes', v: 1 }, { l: 'No', v: 0 }, { l: 'Do not know', v: 0 }] },
  { id: 4, q: 'อาการกลับมาอีกเมื่อให้ยาซ้ำหรือไม่', options: [{ l: 'Yes', v: 2 }, { l: 'No', v: -1 }, { l: 'Do not know', v: 0 }] },
  { id: 5, q: 'มีสาเหตุอื่นที่อาจอธิบายอาการนี้ได้หรือไม่', options: [{ l: 'Yes', v: -1 }, { l: 'No', v: 2 }, { l: 'Do not know', v: 0 }] },
  { id: 6, q: 'อาการเกิดขึ้นอีกเมื่อให้ placebo หรือไม่', options: [{ l: 'Yes', v: -1 }, { l: 'No', v: 1 }, { l: 'Do not know', v: 0 }] },
  { id: 7, q: 'ตรวจพบระดับยาในเลือดที่เป็นพิษหรือไม่', options: [{ l: 'Yes', v: 1 }, { l: 'No', v: 0 }, { l: 'Do not know', v: 0 }] },
  { id: 8, q: 'ความรุนแรงสัมพันธ์กับการเพิ่ม/ลดขนาดยาหรือไม่', options: [{ l: 'Yes', v: 1 }, { l: 'No', v: 0 }, { l: 'Do not know', v: 0 }] },
  { id: 9, q: 'ผู้ป่วยเคยมีปฏิกิริยานี้จากยานี้หรือยาคล้ายกันมาก่อนหรือไม่', options: [{ l: 'Yes', v: 1 }, { l: 'No', v: 0 }, { l: 'Do not know', v: 0 }] },
  { id: 10, q: 'มีหลักฐาน objective ยืนยัน ADR หรือไม่', options: [{ l: 'Yes', v: 1 }, { l: 'No', v: 0 }, { l: 'Do not know', v: 0 }] },
];

const els = {
  drugBody: document.querySelector('#drugTable tbody'),
  adrBody: document.querySelector('#adrTable tbody'),
  drugTpl: document.querySelector('#drugRowTemplate'),
  adrTpl: document.querySelector('#adrRowTemplate'),
  addDrugRow: document.querySelector('#addDrugRow'),
  addAdrRow: document.querySelector('#addAdrRow'),
  btnSave: document.querySelector('#btnSave'),
  btnLoad: document.querySelector('#btnLoad'),
  fileInput: document.querySelector('#fileInput'),
  btnReset: document.querySelector('#btnReset'),
  btnPdf: document.querySelector('#btnPdf'),
  naranjoQuestions: document.querySelector('#naranjoQuestions'),
  naranjoScore: document.querySelector('#naranjoScore'),
  naranjoResult: document.querySelector('#naranjoResult'),
  timelineMeta: document.querySelector('#timelineMeta'),
  timelineBody: document.querySelector('#timelineBody'),
  assessmentPreview: document.querySelector('#assessmentPreview'),
  planPreview: document.querySelector('#planPreview'),
};

const formIds = [
  'patientHn','patientName','patientAge','patientSex','patientWard','patientVisitDate','patientDx','patientAllergy',
  'assessment','plan','preparedBy'
];

function addRow(type, data = {}) {
  const tpl = type === 'drug' ? els.drugTpl : els.adrTpl;
  const body = type === 'drug' ? els.drugBody : els.adrBody;
  const node = tpl.content.firstElementChild.cloneNode(true);
  [...node.querySelectorAll('[data-field]')].forEach((input) => {
    const key = input.dataset.field;
    if (input.type === 'checkbox') input.checked = Boolean(data[key]);
    else input.value = data[key] ?? '';
    input.addEventListener('input', renderTimeline);
    input.addEventListener('change', renderTimeline);
  });
  node.querySelector('.remove-row').addEventListener('click', () => {
    node.remove();
    renumber(body);
    renderTimeline();
  });
  body.appendChild(node);
  renumber(body);
}

function renumber(body) {
  [...body.querySelectorAll('tr')].forEach((tr, i) => {
    tr.querySelector('.row-no').textContent = i + 1;
  });
}

function renderNaranjo() {
  els.naranjoQuestions.innerHTML = '';
  naranjoItems.forEach(item => {
    const box = document.createElement('div');
    box.className = 'naranjo-item';
    box.innerHTML = `<p>${item.id}. ${item.q}</p>`;
    const row = document.createElement('div');
    row.className = 'choice-row';

    item.options.forEach(opt => {
      const label = document.createElement('label');
      label.className = 'choice-pill';
      label.innerHTML = `<input type="radio" name="naranjo_${item.id}" value="${opt.v}"> ${opt.l} (${opt.v > 0 ? '+' + opt.v : opt.v})`;
      label.querySelector('input').addEventListener('change', calculateNaranjo);
      row.appendChild(label);
    });
    box.appendChild(row);
    els.naranjoQuestions.appendChild(box);
  });
}

function calculateNaranjo() {
  let score = 0;
  naranjoItems.forEach(item => {
    const chosen = document.querySelector(`input[name="naranjo_${item.id}"]:checked`);
    score += chosen ? Number(chosen.value) : 0;
  });
  els.naranjoScore.textContent = score;
  let result = 'Doubtful';
  if (score >= 9) result = 'Definite';
  else if (score >= 5) result = 'Probable';
  else if (score >= 1) result = 'Possible';
  els.naranjoResult.textContent = result;
  renderTimeline();
}

function getRows(body) {
  return [...body.querySelectorAll('tr')].map(tr => {
    const obj = {};
    [...tr.querySelectorAll('[data-field]')].forEach(input => {
      obj[input.dataset.field] = input.type === 'checkbox' ? input.checked : input.value;
    });
    return obj;
  });
}

function getData() {
  const patient = Object.fromEntries(formIds.map(id => [id, document.getElementById(id).value]));
  const naranjo = {};
  naranjoItems.forEach(item => {
    const chosen = document.querySelector(`input[name="naranjo_${item.id}"]:checked`);
    naranjo[item.id] = chosen ? Number(chosen.value) : null;
  });
  return {
    patient,
    drugs: getRows(els.drugBody),
    adrs: getRows(els.adrBody),
    naranjo,
    naranjoScore: Number(els.naranjoScore.textContent || 0),
    naranjoResult: els.naranjoResult.textContent,
    exportedAt: new Date().toISOString()
  };
}

function setData(data) {
  formIds.forEach(id => document.getElementById(id).value = data.patient?.[id] ?? '');
  els.drugBody.innerHTML = '';
  els.adrBody.innerHTML = '';
  (data.drugs || []).forEach(r => addRow('drug', r));
  (data.adrs || []).forEach(r => addRow('adr', r));
  naranjoItems.forEach(item => {
    const v = data.naranjo?.[item.id];
    if (v === null || v === undefined) return;
    const input = document.querySelector(`input[name="naranjo_${item.id}"][value="${v}"]`);
    if (input) input.checked = true;
  });
  calculateNaranjo();
  renderTimeline();
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(dateStr, timeStr) {
  const dateText = formatDate(dateStr);
  return timeStr ? `${dateText} ${timeStr}` : dateText;
}

function setPreviewText(el, text) {
  const value = (text || '').trim();
  el.textContent = value || '-';
  el.classList.toggle('empty-note', !value);
}

function buildDrugEvent(drug, type) {
  const suspected = Boolean(drug.suspected);
  const isStart = type === 'start';
  const date = isStart ? drug.start : drug.stop;
  const colorClass = suspected ? 'suspected' : 'concomitant';
  const tagText = suspected
    ? (isStart ? 'Suspected drug start' : 'Suspected drug stop')
    : (isStart ? 'Concomitant drug start' : 'Concomitant drug stop');

  const details = [];
  if (drug.dose) details.push(`<div>Dose/Route/Freq: ${escapeHtml(drug.dose)}</div>`);
  if (drug.indication) details.push(`<div>Indication: ${escapeHtml(drug.indication)}</div>`);

  return {
    date,
    sortKey: `${date || ''}-${isStart ? '1' : '2'}-${(drug.name || '').toLowerCase()}`,
    colorClass,
    html: `
      <span class="timeline-tag">${tagText}</span>
      <strong>${escapeHtml(drug.name || '-')}</strong>
      ${details.join('')}
    `
  };
}

function buildAdrEvent(adr) {
  const details = [];
  if (adr.severity) details.push(`<div>Severity: ${escapeHtml(adr.severity)}</div>`);
  if (adr.action) details.push(`<div>Action: ${escapeHtml(adr.action)}</div>`);
  if (adr.outcome) details.push(`<div>Outcome: ${escapeHtml(adr.outcome)}</div>`);

  return {
    date: adr.date,
    time: adr.time || '',
    sortKey: `${adr.date || ''}-${adr.time || '99:99'}-3-${(adr.event || '').toLowerCase()}`,
    colorClass: 'adr',
    html: `
      <span class="timeline-tag">ADR / Clinical event</span>
      <strong>${escapeHtml(adr.event || '-')}</strong>
      ${details.join('')}
      ${adr.time ? `<div>Time: ${escapeHtml(adr.time)}</div>` : ''}
    `
  };
}

function renderTimeline() {
  const data = getData();
  const p = data.patient;
  const meta = [
    { label: 'HN', value: p.patientHn || '-' },
    { label: 'ผู้ป่วย', value: p.patientName || '-' },
    { label: 'Ward / Clinic', value: p.patientWard || '-' },
    { label: 'Visit date', value: formatDate(p.patientVisitDate) },
    { label: 'Age / Sex', value: [p.patientAge || '-', p.patientSex || '-'].join(' / ') },
    { label: 'Diagnosis', value: p.patientDx || '-' },
    { label: 'Allergy history', value: p.patientAllergy || '-' },
    { label: 'Naranjo', value: `${data.naranjoScore} (${data.naranjoResult})` }
  ];

  els.timelineMeta.innerHTML = meta.map(item => `
    <div class="meta-box">
      <div class="label">${escapeHtml(item.label)}</div>
      <strong>${escapeHtml(item.value)}</strong>
    </div>
  `).join('');

  setPreviewText(els.assessmentPreview, p.assessment);
  setPreviewText(els.planPreview, p.plan);

  const events = [];
  data.drugs.forEach(drug => {
    if (!drug.name && !drug.start && !drug.stop) return;
    if (drug.start) events.push(buildDrugEvent(drug, 'start'));
    if (drug.stop) events.push(buildDrugEvent(drug, 'stop'));
  });

  data.adrs.forEach(adr => {
    if (!adr.date && !adr.event) return;
    events.push(buildAdrEvent(adr));
  });

  events.sort((a, b) => a.sortKey.localeCompare(b.sortKey));

  if (!events.length) {
    els.timelineBody.innerHTML = '<div class="meta-box">ยังไม่มีข้อมูล timeline</div>';
    return;
  }

  els.timelineBody.innerHTML = events.map(ev => `
    <div class="timeline-row">
      <div class="timeline-date">${escapeHtml(formatDateTime(ev.date, ev.time))}</div>
      <div class="timeline-content ${ev.colorClass}">${ev.html}</div>
    </div>
  `).join('');
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function saveJson() {
  const blob = new Blob([JSON.stringify(getData(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
  a.href = URL.createObjectURL(blob);
  a.download = `adr-timeline-${stamp}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function loadJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      setData(data);
    } catch {
      alert('ไฟล์ไม่ถูกต้อง');
    }
  };
  reader.readAsText(file);
}

async function exportPdf() {
  renderTimeline();
  const target = document.querySelector('.print-sheet');
  const canvas = await html2canvas(target, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
    windowWidth: target.scrollWidth,
    windowHeight: target.scrollHeight,
  });

  const imgData = canvas.toDataURL('image/png');
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 8;
  const usableWidth = pageWidth - (margin * 2);
  const usableHeight = pageHeight - (margin * 2);
  const imgHeight = (canvas.height * usableWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = margin;
  pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight, undefined, 'FAST');
  heightLeft -= usableHeight;

  while (heightLeft > 0) {
    position = margin - (imgHeight - heightLeft);
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight, undefined, 'FAST');
    heightLeft -= usableHeight;
  }

  pdf.save('adr-timeline-a4.pdf');
}

function resetForm() {
  if (!confirm('ยืนยันการล้างข้อมูลทั้งหมด?')) return;
  formIds.forEach(id => document.getElementById(id).value = '');
  els.drugBody.innerHTML = '';
  els.adrBody.innerHTML = '';
  document.querySelectorAll('input[type="radio"]').forEach(el => { el.checked = false; });
  calculateNaranjo();
  addRow('drug');
  addRow('adr');
  renderTimeline();
}

function init() {
  renderNaranjo();
  addRow('drug');
  addRow('adr');
  formIds.forEach(id => document.getElementById(id).addEventListener('input', renderTimeline));
  els.addDrugRow.addEventListener('click', () => { addRow('drug'); renderTimeline(); });
  els.addAdrRow.addEventListener('click', () => { addRow('adr'); renderTimeline(); });
  els.btnSave.addEventListener('click', saveJson);
  els.btnLoad.addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', (e) => e.target.files[0] && loadJson(e.target.files[0]));
  els.btnPdf.addEventListener('click', exportPdf);
  els.btnReset.addEventListener('click', resetForm);
  renderTimeline();
}

init();
