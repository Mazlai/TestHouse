// Poussière en pixels qui flotte dans le salon
particlesJS('particles-js', {
  particles: {
    number: { value: 40, density: { enable: true, value_area: 900 } },
    color: { value: ['#ffffff', '#ffcc00', '#fbeecb'] },
    shape: { type: 'edge' },
    opacity: { value: 0.5, random: true },
    size: { value: 4, random: true },
    line_linked: { enable: false },
    move: { enable: true, speed: 0.8, direction: 'top', random: true, out_mode: 'out' },
  },
  interactivity: {
    detect_on: 'window',
    events: {
      onhover: { enable: true, mode: 'repulse' },
      onclick: { enable: false },
      resize: true,
    },
    modes: { repulse: { distance: 90, duration: 0.4 } },
  },
  retina_detect: true,
});
