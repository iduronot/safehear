// Sidebar toggle (mobile)
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
}
document.addEventListener('click', (e) => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) &&
      !e.target.closest('.topbar-toggle')) {
    sidebar.classList.remove('open');
  }
});

// Auto-hide alert
document.querySelectorAll('.alert').forEach(el => {
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .5s'; setTimeout(()=>el.remove(),500); }, 4000);
});
