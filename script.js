const sections = [...document.querySelectorAll(".scene")];
const dots = [...document.querySelectorAll(".progress-dot")];
let audioContext;

function playChime() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  audioContext ||= new AudioContext();
  const notes = [261.63, 329.63, 392, 523.25];
  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    const start = audioContext.currentTime + index * 0.12;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
    oscillator.start(start);
    oscillator.stop(start + 0.75);
  });
}

function goTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  sections.forEach((section) => section.classList.toggle("is-active", section === target));
  dots.forEach((dot) => dot.classList.toggle("is-active", dot.dataset.target === id));
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-target]").forEach((dot) => {
  dot.addEventListener("click", () => goTo(dot.dataset.target));
});

document.querySelectorAll(".memory-card").forEach((card) => {
  const toggleCard = () => {
    const willOpen = !card.classList.contains("is-open");
    document.querySelectorAll(".memory-card").forEach((item) => {
      item.classList.remove("is-open");
      item.setAttribute("aria-expanded", "false");
    });
    if (willOpen) {
      card.classList.add("is-open");
      card.setAttribute("aria-expanded", "true");
    }
  };

  card.addEventListener("click", toggleCard);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleCard();
    }
  });
});

document.getElementById("open-surprise").addEventListener("click", () => {
  playChime();
  burst(window.innerWidth / 2, window.innerHeight * 0.45, 220);
  setTimeout(() => goTo("wish"), 650);
});

document.getElementById("to-twists").addEventListener("click", () => goTo("twists"));
document.getElementById("to-letter").addEventListener("click", () => goTo("letter"));
document.getElementById("to-finale").addEventListener("click", () => {
  burst(window.innerWidth / 2, window.innerHeight / 2, 180);
  goTo("finale");
});
document.getElementById("celebrate").addEventListener("click", () => {
  playChime();
  burst(window.innerWidth / 2, window.innerHeight * 0.55, 300);
  resetCandles();
  goTo("wish");
});

function playBlowSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  audioContext ||= new AudioContext();

  const duration = 0.28;
  const frameCount = audioContext.sampleRate * duration;
  const buffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frameCount);
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = 850;
  gain.gain.setValueAtTime(0.38, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.start();
}

function addAirGust(flame) {
  const rect = flame.getBoundingClientRect();
  const gust = document.createElement("div");
  gust.className = "air-gust";
  gust.style.left = `${rect.left + rect.width / 2}px`;
  gust.style.top = `${rect.top + rect.height / 2}px`;
  document.body.appendChild(gust);
  setTimeout(() => gust.remove(), 750);
}

const flames = [...document.querySelectorAll(".flame")];
const cake = document.querySelector(".cake");
const cakeMessage = document.querySelector(".cake-message");

function resetCandles() {
  cake.classList.remove("wish-all-out");
  cakeMessage.classList.remove("is-visible");
  cakeMessage.textContent = "";
  flames.forEach((flame, index) => {
    setTimeout(() => {
      flame.classList.remove("is-out");
      flame.classList.add("is-relighting");
      flame.setAttribute("aria-label", "Blow out all candles");
      setTimeout(() => flame.classList.remove("is-relighting"), 700);
    }, index * 220);
  });
}

flames.forEach((flame) => {
  flame.addEventListener("click", () => {
    if (flames.every((item) => item.classList.contains("is-out"))) return;

    playBlowSound();

    flames.forEach((item) => {
      addAirGust(item);
      item.classList.add("is-out");
      item.setAttribute("aria-label", "Candle blown out");
    });

    cake.classList.add("wish-all-out");
    cakeMessage.textContent = "A wish made. The magic begins...";
    cakeMessage.classList.add("is-visible");
  });
});

const canvas = document.getElementById("confetti");
const context = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * scale;
  canvas.height = window.innerHeight * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
}

function burst(x, y, count = 120) {
  const colors = ["#ff9bb8", "#ffd98a", "#ffffff", "#ef5a91", "#c9a7ff"];
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 10;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      gravity: 0.08 + Math.random() * 0.08,
      size: 4 + Math.random() * 7,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 180 + Math.random() * 80
    });
  }
}

function animate() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter((particle) => particle.life > 0);

  particles.forEach((particle) => {
    particle.vy += particle.gravity;
    particle.vx *= 0.995;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.rotation += particle.spin;
    particle.life -= 1;

    context.save();
    context.translate(particle.x, particle.y);
    context.rotate(particle.rotation);
    context.globalAlpha = Math.min(1, particle.life / 40);
    context.fillStyle = particle.color;
    context.fillRect(-particle.size / 2, -particle.size / 3, particle.size, particle.size * 0.65);
    context.restore();
  });

  requestAnimationFrame(animate);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
animate();
