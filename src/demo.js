// Book-a-demo form: inline validation + success state (Webflow: native Form block handles submit)
const form = document.querySelector('[data-demo-form]');
const success = document.querySelector('[data-demo-success]');
const plan = new URLSearchParams(location.search).get('plan');
const params = new URLSearchParams(location.search), topic = params.get('topic');
const PLAN = { starter: 'Starter', growth: 'Growth', scale: 'Scale' };
if (PLAN[plan]) form.querySelector('#f-arr').value = plan;
// say what the visitor came for: a plan from /pricing/, or the SOC 2 report from /security/
const note = form.querySelector('#form-note');
if (PLAN[plan]) note.insertAdjacentHTML('beforebegin', `<p class="form_context" style="grid-column:1 / -1">Asking about <b>${PLAN[plan]}</b>. We'll bring pricing for your size, in writing.</p>`);
else if (topic === 'soc2') note.insertAdjacentHTML('beforebegin', '<p class="form_context" style="grid-column:1 / -1">Asking for the <b>SOC 2 Type II report</b>. We send it under NDA, the same day.</p>');

const messages = {
  name: 'Please add your name.',
  email: 'Please use a work email, like dana@halyard.com.',
  company: 'Which company is this for?',
  arr: 'Pick the closest range. It only decides which finance lead you get.',
};
// a work address, as the message says: common free-mail domains are turned away
const FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|proton|protonmail|gmx|mail|yandex|zoho)\./i;
function check(field) {
  if (field.name === 'email') field.setCustomValidity(FREE.test(field.value) ? messages.email : '');
  const ok = field.checkValidity();
  field.setAttribute('aria-invalid', String(!ok));
  const err = document.getElementById(`e-${field.id.slice(2)}`);
  if (err) err.textContent = ok ? '' : messages[field.name];
  return ok;
}
// errors appear on blur and clear while you type, so the button never moves under the pointer mid-click
form.querySelectorAll('[required]').forEach((f) => {
  f.addEventListener('blur', () => f.value && check(f));
  f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f));
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('[required]')];
  const bad = fields.filter((f) => !check(f));
  if (bad.length) { bad[0].focus(); return; }
  document.querySelector('[data-demo-email]').textContent = form.email.value;
  form.hidden = true;
  success.classList.add('is-visible');
  success.focus();
});
