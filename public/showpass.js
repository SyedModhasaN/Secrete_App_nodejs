
document.addEventListener("DOMContentLoaded", function() {
  const show = document.getElementById('showPassword');
  const pw = document.getElementById('password');
  if (!show || !pw) return; // nothing to do
  show.addEventListener('change', function() {
    pw.type = this.checked ? 'text' : 'password';
  });
});

