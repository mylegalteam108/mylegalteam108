const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY), $ = id => document.getElementById(id);
let rows = [];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const when = v => new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
const shown = () => rows.filter(r => (!$('s').value || r.status === $('s').value) &&
  `${r.name} ${r.phone} ${r.email} ${r.service} ${r.message}`.toLowerCase().includes($('q').value.toLowerCase()));

function draw() {
  const list = shown();
  $('title').textContent = `Enquiries (${list.length})`;
  $('list').innerHTML = list.map(r => `<article data-id="${esc(r.id)}"><h3>${esc(r.name)}</h3>
  <p><a href="tel:+91${esc(r.phone)}">${esc(r.phone)}</a> ${esc(r.email)}<br>${esc(r.service)}<br><small>${esc(when(r.created_at))}, from ${esc(r.source)}</small></p><p>${esc(r.message)}</p>
  <div class="form"><label>Status<select>${['New','Contacted','In progress','Closed'].map(s => `<option${s === r.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
  <label>Notes<textarea>${esc(r.notes)}</textarea></label><button class="btn" data-a="save">Save changes</button><button class="btn ghost" data-a="delete">Delete</button></div></article>`).join('')
  || '<p>No enquiries match. New form entries appear here.</p>';
}
async function load() {
  const { data: { session } } = await db.auth.getSession();
  $('login').hidden = !!session; $('panel').hidden = !session;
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
  if (!error) { e.target.reset(); load(); }
};
$('out').onclick = async () => { await db.auth.signOut(); rows = []; $('list').innerHTML = ''; load(); };
$('refresh').onclick = load;
$('q').oninput = $('s').onchange = draw;
$('list').onclick = async e => {
  const a = e.target.dataset.a; if (!a) return;
  const card = e.target.closest('article'), id = card.dataset.id, table = db.from('enquiries');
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
