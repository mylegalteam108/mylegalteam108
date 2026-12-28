document.querySelectorAll('.enquiry').forEach(form => form.addEventListener('submit', async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form)), btn = form.querySelector('button');
  if (d.website) return;
  delete d.website;
  let msg = form.querySelector('[role=alert]');
  if (!msg) { msg = document.createElement('p'); msg.setAttribute('role', 'alert'); form.append(msg); }
  btn.disabled = true; msg.textContent = 'Sending…';
  try {
    const { error } = await supabase.createClient(SUPABASE_URL, SUPABASE_KEY).from('enquiries').insert(d);
    if (error) throw error;
    location.href = 'thank-you.html';
  } catch {
    btn.disabled = false; msg.textContent = 'Your enquiry was not sent. Please try again or call the office.';
  }
}));
