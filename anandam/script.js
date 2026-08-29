const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

document.querySelectorAll('.nav a').forEach(a => {
  a.addEventListener('click', () => nav.classList.remove('open'));
});

document.getElementById('year').textContent = new Date().getFullYear();

function submitForm(event) {
  event.preventDefault();
  const form = event.target;
  const note = document.getElementById('formNote');
  const data = Object.fromEntries(new FormData(form).entries());

  // Static GitHub Pages version: replace this handler with your CRM/form endpoint.
  note.textContent = `Thank you${data.name ? ", " + data.name : ""}. Your enquiry has been recorded on this demo form.`;
  form.reset();
}
