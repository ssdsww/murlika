/* Галерея: клик по фото открывает лайтбокс */
const gallery = document.getElementById('gallery');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');

gallery.addEventListener('click', (e) => {
  const img = e.target.closest('img');
  if (!img) return;

  lightboxImg.src = img.dataset.full || img.src;
  lightbox.classList.add('visible');
});

function closeLightbox() {
  lightbox.classList.remove('visible');
}

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});