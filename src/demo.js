// Book-a-demo form: inline validation + success state (Webflow: native Form block handles submit)
const form = document.querySelector('[data-demo-form]');
const success = document.querySelector('[data-demo-success]');
const plan = new URLSearchParams(location.search).get('plan');
if (plan) form.querySelector('#f-arr').value = plan;

const messages = {
  name: 'Please add your name.',
  email: 'Please use a work email, like dana@halyard.com.',
  company: 'Which company is this for?',
  arr: 'Pick the closest range. It only decides which finance lead you get.',
};
function check(field) {
  const ok = field.checkValidity();
  field.setAttribute('aria-invalid', String(!ok));
  const err = document.getElementById(`e-${field.id.slice(2)}`);
  if (err) err.textContent = ok ? '' : messages[field.name];
  return ok;
}
form.querySelectorAll('[required]').forEach((f) => f.addEventListener('blur', () => f.value && check(f)));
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
