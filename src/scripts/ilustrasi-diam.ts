// Menjeda gerak ilustrasi yang berada di luar layar (atribut data-diam; CSS menghentikan animasinya).
const amati = new IntersectionObserver((entri) => {
  for (const e of entri) e.target.toggleAttribute('data-diam', !e.isIntersecting);
});
for (const svg of document.querySelectorAll('svg.ilus')) amati.observe(svg);
