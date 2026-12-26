(() => {
  if (!('IntersectionObserver' in window)) return
  const count = document.querySelector('#loss-value')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const paused = () => reduced.matches || document.body.classList.contains('motion-paused')
  function animateValue() {
    const start = performance.now()
    function tick(now) {
      const t = paused() ? 1 : Math.min(1, (now - start) / 1050)
      count.textContent = Math.floor(50 * (1 - (1 - t) ** 3))
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver(entries => {
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (paused()) continue
      target.classList.add('enter')
      if (target === count) animateValue()
    }
  }, {threshold: .15})
  document.querySelectorAll('#loss-value, .obstacles details, .junction, .partner, #solution-title').forEach(el => observer.observe(el))
})()
