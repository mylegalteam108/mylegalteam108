const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY), $ = id => document.getElementById(id);
let rows = [];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const when = v => new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
const shown = () => rows.filter(r => (!$('s').value || r.status === $('s').value) &&
  `${r.name} ${r.phone} ${r.email} ${r.service} ${r.message}`.toLowerCase().includes($('q').value.toLowerCase()));

function draw() {
  const list = shown();
  $('title').textContent = `Enquiries (${list.length})`;
  $('list').innerHTML = list.map(r => `<tr data-id="${esc(r.id)}"><td>${esc(when(r.created_at))}<br><small>${esc(r.source)}</small></td><td>${esc(r.name)}</td>
  <td><a href="tel:+91${esc(r.phone)}">${esc(r.phone)}</a><br>${esc(r.email)}</td><td>${esc(r.service)}</td><td class="msg">${esc(r.message)}</td>
  <td><select aria-label="Status">${['New','Contacted','In progress','Closed'].map(s => `<option${s === r.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td>
  <td><textarea aria-label="Notes" rows="2">${esc(r.notes)}</textarea></td><td><button class="btn" data-a="save">Save</button> <button class="btn ghost" data-a="delete">Delete</button></td></tr>`).join('')
  || '<tr><td colspan="8">No enquiries match. New form entries appear here.</td></tr>';
}
async function load() {
  const { data: { session } } = await db.auth.getSession();
  $('login').hidden = !!session; $('panel').hidden = $('out').hidden = $('bar').hidden = !session;
  if (!session) return;
  const { data, error } = await db.from('enquiries').select('*').order('created_at', { ascending: false });
  rows = data || [];
  $('note').textContent = error ? 'Could not load enquiries: ' + error.message : '';
  draw();
}
$('login').onsubmit = async e => {
  e.preventDefault();
  const { error } = await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));
  $('err').textContent = error ? error.message : '';
  if (!error) { e.target.reset(); $('pw').type = 'password'; load(); }
};
$('showpw').onchange = e => { $('pw').type = e.target.checked ? 'text' : 'password'; };
$('out').onclick = async () => { await db.auth.signOut(); rows = []; $('list').innerHTML = ''; load(); };
$('refresh').onclick = load;
$('q').oninput = $('s').onchange = draw;
$('list').onclick = async e => {
  const a = e.target.dataset.a; if (!a) return;
  const card = e.target.closest('tr'), id = card.dataset.id, table = db.from('enquiries');
  if (a === 'delete' && !confirm('Delete this enquiry permanently?')) return;
  const q = a === 'delete' ? table.delete() : table.update({ status: card.querySelector('select').value, notes: card.querySelector('textarea').value });
  const { error } = await q.eq('id', id);
  if (error) return $('note').textContent = 'Not saved: ' + error.message;
  await load(); $('note').textContent = a === 'delete' ? 'Deleted.' : 'Changes saved.';
};
$('csv').onclick = () => {
  const keys = ['created_at','name','phone','email','service','message','source','status','notes'];
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const csv = [keys.join(','), ...shown().map(r => keys.map(k => cell(r[k])).join(','))].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); link.download = 'enquiries.csv'; link.click();
};
load();
