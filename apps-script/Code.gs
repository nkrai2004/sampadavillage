/**
 * Sampada Village public booking enquiry + availability endpoint.
 * Deploy as Web App: Execute as Me; access: Anyone.
 * Spreadsheet is never exposed; only availability counts and enquiry acknowledgements are returned.
 */
const SPREADSHEET_ID = '1-cdYfva8XsGSXF4tBYK3O2Ze1SsR4t_CUJqsZPcueAw';
const ENQUIRIES_SHEET = 'ENQUIRIES';
const TOTAL_COTTAGES = 5;
const BLOCKING_STATUSES = ['CONFIRMED','BOOKED','TENTATIVE','HOLD','PENDING'];

function doGet(e) {
  const p = (e && e.parameter) || {};
  const callback = String(p.callback || '');
  let result;
  try {
    if (p.action !== 'availability') throw new Error('Unsupported action.');
    result = checkPublicAvailability_(p.checkIn, p.checkOut, Number(p.cottages || 1));
  } catch (err) {
    result = { ok:false, message: err.message || 'Unable to check availability.' };
  }
  const json = JSON.stringify(result);
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\.]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.action !== 'enquiry') throw new Error('Unsupported request.');
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sh = ss.getSheetByName(ENQUIRIES_SHEET);
    if (!sh) {
      sh = ss.insertSheet(ENQUIRIES_SHEET);
      sh.appendRow(['Enquiry ID','Submitted At','Name','Mobile','Email','Check-in','Check-out','Adults','Children','Cottages','Purpose','Notes','Availability at enquiry']);
      sh.setFrozenRows(1);
    }
    const required = ['name','mobile','checkIn','checkOut'];
    required.forEach(k => { if (!String(p[k] || '').trim()) throw new Error('Missing required field: ' + k); });
    const id = 'SV-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss') + '-' + Math.floor(Math.random()*900+100);
    sh.appendRow([id,new Date(),clean_(p.name),clean_(p.mobile),clean_(p.email),p.checkIn,p.checkOut,Number(p.adults||1),Number(p.children||0),Number(p.cottages||1),clean_(p.purpose),clean_(p.notes),clean_(p.availability||'Not checked')]);
    MailApp.sendEmail({to:'info@sampadavillage.com',subject:'New Sampada Village booking enquiry — '+id,htmlBody:
      '<p>New booking enquiry received.</p><p><b>Enquiry:</b> '+id+'<br><b>Name:</b> '+html_(p.name)+'<br><b>Mobile:</b> '+html_(p.mobile)+'<br><b>Email:</b> '+html_(p.email)+'<br><b>Stay:</b> '+html_(p.checkIn)+' to '+html_(p.checkOut)+'<br><b>Cottages:</b> '+html_(p.cottages)+'<br><b>Guests:</b> '+html_(p.adults)+' adults, '+html_(p.children)+' children<br><b>Purpose:</b> '+html_(p.purpose)+'<br><b>Notes:</b> '+html_(p.notes)+'<br><b>Availability:</b> '+html_(p.availability)+'</p>'});
    return ContentService.createTextOutput(JSON.stringify({ok:true,id:id})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false,message:err.message || 'Unable to save enquiry.'})).setMimeType(ContentService.MimeType.JSON);
  }
}

function checkPublicAvailability_(checkIn, checkOut, requested) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(checkIn)) || !/^\d{4}-\d{2}-\d{2}$/.test(String(checkOut))) throw new Error('Please select valid dates.');
  const start = new Date(checkIn+'T00:00:00');
  const end = new Date(checkOut+'T00:00:00');
  if (!(end > start)) throw new Error('Check-out must be after check-in.');
  if (!Number.isInteger(requested) || requested < 1 || requested > TOTAL_COTTAGES) throw new Error('Select between 1 and 5 cottages.');
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName('BOOKINGS');
  if (!sh || sh.getLastRow() < 2) return {ok:true,available:TOTAL_COTTAGES>=requested,availableCottages:TOTAL_COTTAGES,requested:requested,source:'No booking rows found'};
  const values = sh.getDataRange().getValues();
  const headers = values[0].map(v => norm_(v));
  const find = names => headers.findIndex(h => names.some(n => h === norm_(n)));
  const ci = find(['Check-in','Check In','Arrival','Arrival Date']);
  const co = find(['Check-out','Check Out','Departure','Departure Date']);
  const si = find(['Status','Booking Status']);
  const ri = find(['Cottage','Cottage ID','Room','Room ID','Cottage IDs','Rooms']);
  const qi = find(['Cottages','Cottage Count','Rooms Required','Number of Cottages','Room Count']);
  if (ci < 0 || co < 0 || si < 0 || (ri < 0 && qi < 0)) throw new Error('Booking sheet headers need mapping. Please contact Sampada Village.');
  const occupied = new Set();
  let countOnly = 0;
  values.slice(1).forEach(row => {
    const status = String(row[si] || '').trim().toUpperCase();
    if (!BLOCKING_STATUSES.includes(status)) return;
    const a = dateOnly_(row[ci]), b = dateOnly_(row[co]);
    if (!a || !b || !(a < end && b > start)) return;
    if (ri >= 0 && row[ri]) String(row[ri]).split(/[,;|]/).map(s=>s.trim()).filter(Boolean).forEach(id=>occupied.add(id.toUpperCase()));
    else if (qi >= 0) countOnly += Math.max(1,Number(row[qi]||1));
  });
  const available = Math.max(0,TOTAL_COTTAGES-occupied.size-countOnly);
  return {ok:true,available:available>=requested,availableCottages:available,requested:requested};
}
function dateOnly_(v) {
  if (!v) return null;
  if (v instanceof Date) return new Date(v.getFullYear(),v.getMonth(),v.getDate());
  const s=String(v).trim(); const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));
  const d=new Date(s); return isNaN(d)?null:new Date(d.getFullYear(),d.getMonth(),d.getDate());
}
function norm_(v){return String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');}
function clean_(v){return String(v||'').trim().slice(0,2000);}
function html_(v){return clean_(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
