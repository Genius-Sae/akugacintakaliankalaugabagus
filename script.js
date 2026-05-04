/* ============================================================
   SCRIPT.JS - Ruang Kenangan 💕
   ============================================================ */

// ============================================================
// DATA KONFIGURASI - EDIT BAGIAN INI SESUAI KEBUTUHAN
// ============================================================
const CONFIG = {
  // Nama orang spesial (tampil di halaman galeri)
  namaSpesial: "Sayang",

  // Teks cerita (halaman story) - gunakan \n untuk baris baru
  tekscerita:
    "Sejak hari pertama kita bertemu,\n" +
    "ada sesuatu yang berbeda...\n\n" +
    "Setiap senyummu membuatku lupa dunia,\n" +
    "dan setiap tawa kita menjadi melodi terindah.\n\n" +
    "Terima kasih sudah hadir,\n" +
    "dan mengisi ruang kosong di hatiku.\n\n" +
    "Ruang ini kubuat hanya untukmu... 💕",

  // Data foto album - isi dengan path foto kamu atau URL
  // photoUrl: bisa string kosong "" untuk tampilkan emoji
  albumFotos: [
    { emoji: "🌅", judul: "Momen Spesial Pertama", deskripsi: "Awal dari cerita indah kita", tanggal: "Januari 2024" },
    { emoji: "🌸", judul: "Hari yang Tak Terlupakan", deskripsi: "Kamu selalu membuatku tersenyum", tanggal: "Maret 2024" },
    { emoji: "🌙", judul: "Malam Penuh Bintang", deskripsi: "Di bawah langit yang sama, memikirkanmu", tanggal: "Juni 2024" },
    { emoji: "🎂", judul: "Hari Istimewa", deskripsi: "Setiap hari bersamamu adalah hadiah", tanggal: "Agustus 2024" },
    { emoji: "🌊", judul: "Petualangan Kita", deskripsi: "Dunia terasa lebih indah denganmu", tanggal: "Oktober 2024" },
    { emoji: "❄️", judul: "Akhir Tahun Bersama", deskripsi: "Semoga kita selalu begini", tanggal: "Desember 2024" },
  ],

  // Data lagu default (bisa ditambah via admin panel)
  // Isi audioUrl dengan link mp3 atau kosongkan
  lagus: [
    { judul: "Perfect", artis: "Ed Sheeran", audioUrl: "" },
    { judul: "A Thousand Years", artis: "Christina Perri", audioUrl: "" },
    { judul: "Can't Help Falling in Love", artis: "Elvis Presley", audioUrl: "" },
  ],

  // Data polaroid di galeri (emoji sebagai foto placeholder)
  polaroids: [
    { label: "Kita 💕", emoji: "😊" },
    { label: "Senyum 🌸", emoji: "😍" },
    { label: "Bahagia ✨", emoji: "🥰" },
    { label: "Berdua 🌙", emoji: "💑" },
    { label: "Cinta 💖", emoji: "❤️" },
    { label: "Selalu 🌟", emoji: "🌟" },
    { label: "Kamu 💗", emoji: "😘" },
    { label: "Kita 🌈", emoji: "👫" },
  ]
};

// ============================================================
// VARIABEL GLOBAL
// ============================================================
let currentPage = "entrance";
let currentSlide = 0;
let currentSongIndex = -1;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let songs = [];        // daftar lagu (dari localStorage + CONFIG)
let adminClickCount = 0;
let typingTimeout = null;
let typingDone = false;
let parallaxX = 0, parallaxY = 0;
let animFrame = null;

// ============================================================
// INIT: JALANKAN SAAT DOM SIAP
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  initStars();
  initHeartParticles();
  initNavigation();
  initEntrance();
  initAlbum();
  initPlaylist();
  initStory();
  initEnding();
  initParallax();
  updateGalleryName();
});

// ============================================================
// NAVIGASI HALAMAN
// ============================================================
function initNavigation() {
  // Tombol sidebar nav
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.page;
      if (target) navigateTo(target);
    });
  });

  // Tombol nav-pill di setiap halaman
  document.querySelectorAll("[data-page]").forEach(el => {
    el.addEventListener("click", (e) => {
      const target = e.currentTarget.dataset.page;
      if (target) navigateTo(target);
    });
  });

  // Toggle menu
  const menuBtn = document.getElementById("menuToggle");
  const sideNav = document.getElementById("sideNav");
  menuBtn.addEventListener("click", () => {
    sideNav.classList.toggle("open");
  });
  // Tutup saat klik di luar
  document.addEventListener("click", (e) => {
    if (!sideNav.contains(e.target) && e.target !== menuBtn) {
      sideNav.classList.remove("open");
    }
  });
}

function navigateTo(pageName) {
  // Sembunyikan halaman saat ini
  document.querySelector(".page.active")?.classList.remove("active");
  // Update nav btn
  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.page === pageName);
  });
  // Tampilkan halaman baru
  const target = document.getElementById("page-" + pageName);
  if (!target) return;
  target.classList.add("active");
  currentPage = pageName;

  // Aksi khusus per halaman
  if (pageName === "gallery") initGalleryPage();
  if (pageName === "story") startTyping();
}

// ============================================================
// BINTANG - CANVAS BACKGROUND
// ============================================================
function initStars() {
  const canvas = document.getElementById("starCanvas");
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  // Buat array bintang
  const stars = Array.from({ length: 200 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.8 + 0.2,
    speed: Math.random() * 0.4 + 0.1,
    alpha: Math.random(),
    deltaAlpha: (Math.random() * 0.01 + 0.003) * (Math.random() < 0.5 ? 1 : -1)
  }));

  // Efek sparkle sesekali
  const sparkles = [];
  setInterval(() => {
    sparkles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      life: 1, maxLife: 0.8 + Math.random() * 0.5,
      r: Math.random() * 3 + 1
    });
  }, 400);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar nebula / glow background
    const grad = ctx.createRadialGradient(
      canvas.width * 0.3, canvas.height * 0.4, 0,
      canvas.width * 0.3, canvas.height * 0.4, canvas.width * 0.5
    );
    grad.addColorStop(0, "rgba(106,13,173,0.12)");
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad2 = ctx.createRadialGradient(
      canvas.width * 0.75, canvas.height * 0.6, 0,
      canvas.width * 0.75, canvas.height * 0.6, canvas.width * 0.4
    );
    grad2.addColorStop(0, "rgba(255,79,163,0.08)");
    grad2.addColorStop(1, "transparent");
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Gambar bintang
    stars.forEach(s => {
      s.alpha += s.deltaAlpha;
      if (s.alpha <= 0 || s.alpha >= 1) s.deltaAlpha *= -1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${Math.abs(s.alpha)})`;
      ctx.fill();
    });

    // Gambar sparkle
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.life -= 0.02;
      if (sp.life <= 0) { sparkles.splice(i, 1); continue; }
      const alpha = sp.life / sp.maxLife;
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.globalAlpha = alpha;
      // Gambar bintang 4 titik
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(j * Math.PI / 2) * sp.r * 4, Math.sin(j * Math.PI / 2) * sp.r * 4);
        ctx.strokeStyle = "#fff8cc";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    requestAnimationFrame(draw);
  }
  draw();
}

// ============================================================
// PARTIKEL HATI MENGAMBANG
// ============================================================
function initHeartParticles() {
  const container = document.getElementById("heartParticles");
  const hearts = ["💕", "💖", "💗", "💓", "✨", "⭐", "💫"];

  function spawnHeart() {
    const el = document.createElement("div");
    el.className = "heart-particle";
    el.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    el.style.left = Math.random() * 100 + "vw";
    el.style.fontSize = (Math.random() * 14 + 10) + "px";
    el.style.animationDuration = (Math.random() * 5 + 4) + "s";
    el.style.animationDelay = (Math.random() * 2) + "s";
    container.appendChild(el);
    setTimeout(() => el.remove(), 9000);
  }

  setInterval(spawnHeart, 800);
}

// ============================================================
// HALAMAN 1: ENTRANCE
// ============================================================
function initEntrance() {
  const btnMusic = document.getElementById("btnMusic");
  const bgMusic = document.getElementById("bgMusic");

  btnMusic.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        btnMusic.textContent = "🔇 Hentikan Musik";
        showToast("🎵 Musik dimulai!");
      }).catch(() => {
        showToast("⚠️ Tambahkan file musik ke bgMusic");
      });
    } else {
      bgMusic.pause();
      btnMusic.textContent = "🎵 Putar Musik";
      showToast("🔇 Musik dihentikan");
    }
  });
}

// ============================================================
// HALAMAN 2: GALERI LOVE (CANVAS PARTIKEL + POLAROID)
// ============================================================
function updateGalleryName() {
  const nameEl = document.getElementById("galleryName");
  if (nameEl) nameEl.textContent = CONFIG.namaSpesial;
}

function initGalleryPage() {
  initLoveCanvas();
  initPolaroids();
}

function initLoveCanvas() {
  const canvas = document.getElementById("loveCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const W = Math.min(window.innerWidth * 0.8, 500);
  const H = W * 0.8;
  canvas.width = W;
  canvas.height = H;

  // Fungsi bentuk hati
  function heartX(t) { return 16 * Math.pow(Math.sin(t), 3); }
  function heartY(t) { return -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); }

  // Buat partikel di sepanjang bentuk hati
  const particles = [];
  const N = 200;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const scale = W / 38;
    const bx = heartX(t) * scale + W / 2;
    const by = heartY(t) * scale + H / 2;
    particles.push({
      x: bx + (Math.random() - 0.5) * 10,
      y: by + (Math.random() - 0.5) * 10,
      targetX: bx,
      targetY: by,
      r: Math.random() * 2.5 + 1,
      color: `hsl(${Math.random() * 60 + 300}, 100%, ${Math.random() * 30 + 60}%)`,
      speed: Math.random() * 0.05 + 0.02,
      offset: Math.random() * Math.PI * 2
    });
  }

  let t = 0;
  function animate() {
    ctx.clearRect(0, 0, W, H);
    t += 0.02;

    particles.forEach((p, i) => {
      // Gerak melayang halus
      p.x += Math.sin(t + p.offset) * 0.3;
      p.y += Math.cos(t + p.offset) * 0.3;

      // Parallax dari mouse
      p.x += (parallaxX * 0.03);
      p.y += (parallaxY * 0.03);

      // Kembalikan ke target perlahan
      p.x += (p.targetX - p.x) * 0.01;
      p.y += (p.targetY - p.y) * 0.01;

      // Efek twinkle
      const alpha = 0.5 + 0.5 * Math.sin(t * 2 + p.offset);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.8 + 0.4 * Math.sin(t + p.offset)), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    });

    animFrame = requestAnimationFrame(animate);
  }

  animate();
}

function initPolaroids() {
  const container = document.getElementById("polaroidContainer");
  container.innerHTML = "";

  const W = window.innerWidth;
  const H = window.innerHeight;

  CONFIG.polaroids.forEach((p, i) => {
    const el = document.createElement("div");
    el.className = "polaroid";

    // Posisi acak di sekitar tengah
    const angle = (i / CONFIG.polaroids.length) * Math.PI * 2;
    const radius = Math.min(W, H) * 0.28;
    const cx = W / 2 + Math.cos(angle) * radius - 45;
    const cy = H / 2 + Math.sin(angle) * radius - 55;

    el.style.left = cx + "px";
    el.style.top = cy + "px";
    el.style.setProperty("--rot", (Math.random() * 20 - 10) + "deg");
    el.style.setProperty("--delay", (i * 0.3) + "s");

    // Konten polaroid
    el.innerHTML = `
      <div style="width:100%;aspect-ratio:1;border-radius:2px;background:linear-gradient(135deg,
        hsl(${280 + i * 20},70%,30%),hsl(${320 + i * 15},70%,40%));
        display:flex;align-items:center;justify-content:center;font-size:32px;">
        ${p.emoji}
      </div>
      <div class="polaroid-label">${p.label}</div>
    `;
    container.appendChild(el);
  });
}

// ============================================================
// PARALLAX MOUSE
// ============================================================
function initParallax() {
  document.addEventListener("mousemove", (e) => {
    parallaxX = (e.clientX / window.innerWidth - 0.5) * 2;
    parallaxY = (e.clientY / window.innerHeight - 0.5) * 2;

    // Gerakkan planet di entrance
    if (currentPage === "entrance") {
      document.querySelectorAll(".planet").forEach((p, i) => {
        const depth = (i + 1) * 8;
        p.style.transform = `translateX(${parallaxX * depth}px) translateY(${parallaxY * depth}px)`;
      });
    }
  });
}

// ============================================================
// HALAMAN 3: ALBUM FOTO
// ============================================================
function initAlbum() {
  renderSlide();
  renderThumbnails();

  document.getElementById("prevSlide").addEventListener("click", () => {
    currentSlide = (currentSlide - 1 + CONFIG.albumFotos.length) % CONFIG.albumFotos.length;
    renderSlide();
    highlightThumbnail();
  });

  document.getElementById("nextSlide").addEventListener("click", () => {
    currentSlide = (currentSlide + 1) % CONFIG.albumFotos.length;
    renderSlide();
    highlightThumbnail();
  });

  // Swipe touch untuk mobile
  let touchStartX = 0;
  const albumEl = document.getElementById("albumSlide");
  albumEl.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; });
  albumEl.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (dx > 50) { document.getElementById("prevSlide").click(); }
    else if (dx < -50) { document.getElementById("nextSlide").click(); }
  });
}

function renderSlide() {
  const foto = CONFIG.albumFotos[currentSlide];
  const slide = document.getElementById("albumSlide");

  slide.style.opacity = 0;
  slide.style.transform = "scale(0.95)";

  setTimeout(() => {
    slide.innerHTML = `
      <div class="slide-photo-placeholder">${foto.emoji}</div>
      <div class="slide-title">${foto.judul}</div>
      <div class="slide-desc">${foto.deskripsi}</div>
    `;
    // Jika ada photoUrl
    if (foto.photoUrl) {
      slide.querySelector(".slide-photo-placeholder").outerHTML =
        `<img class="slide-photo" src="${foto.photoUrl}" alt="${foto.judul}" />`;
    }
    slide.style.opacity = 1;
    slide.style.transform = "scale(1)";
    slide.style.transition = "opacity 0.3s ease, transform 0.3s ease";
  }, 150);

  document.getElementById("slideDate").textContent = foto.tanggal;
  document.getElementById("slideNumber").textContent = `${currentSlide + 1} / ${CONFIG.albumFotos.length}`;
}

function renderThumbnails() {
  const container = document.getElementById("thumbnails");
  container.innerHTML = "";
  CONFIG.albumFotos.forEach((foto, i) => {
    const el = document.createElement("div");
    el.className = "thumbnail" + (i === currentSlide ? " active" : "");
    el.textContent = foto.emoji;
    el.addEventListener("click", () => {
      currentSlide = i;
      renderSlide();
      highlightThumbnail();
    });
    container.appendChild(el);
  });
}

function highlightThumbnail() {
  document.querySelectorAll(".thumbnail").forEach((t, i) => {
    t.classList.toggle("active", i === currentSlide);
  });
}

// ============================================================
// HALAMAN 4: PLAYLIST MUSIK
// ============================================================
function initPlaylist() {
  loadSongsFromStorage();
  renderPlaylist();

  const audio = document.getElementById("audioPlayer");
  const btnPlay = document.getElementById("btnPlay");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnShuffle = document.getElementById("btnShuffle");
  const btnRepeat = document.getElementById("btnRepeat");
  const progressBar = document.getElementById("progressBar");
  const volumeSlider = document.getElementById("volumeSlider");

  // Play / Pause
  btnPlay.addEventListener("click", () => {
    if (currentSongIndex === -1 && songs.length > 0) {
      playSong(0);
    } else {
      togglePlayPause();
    }
  });

  // Prev / Next
  btnPrev.addEventListener("click", prevSong);
  btnNext.addEventListener("click", nextSong);

  // Shuffle
  btnShuffle.addEventListener("click", () => {
    isShuffle = !isShuffle;
    btnShuffle.classList.toggle("active", isShuffle);
    showToast(isShuffle ? "🔀 Acak aktif" : "🔀 Acak nonaktif");
  });

  // Repeat
  btnRepeat.addEventListener("click", () => {
    isRepeat = !isRepeat;
    btnRepeat.classList.toggle("active", isRepeat);
    showToast(isRepeat ? "🔁 Ulangi aktif" : "🔁 Ulangi nonaktif");
  });

  // Progress bar klik
  progressBar.addEventListener("click", (e) => {
    if (!audio.duration) return;
    const rect = progressBar.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audio.currentTime = ratio * audio.duration;
  });

  // Volume
  volumeSlider.addEventListener("input", () => {
    audio.volume = parseFloat(volumeSlider.value);
  });
  audio.volume = parseFloat(volumeSlider.value);

  // Update progress
  audio.addEventListener("timeupdate", updateProgress);
  audio.addEventListener("ended", onSongEnd);

  // Admin panel: klik 5x judul halaman untuk buka
  let clickCount = 0;
  document.querySelector("#page-playlist .page-title").addEventListener("click", () => {
    clickCount++;
    if (clickCount >= 5) {
      clickCount = 0;
      document.getElementById("adminPanel").style.display = "flex";
      showToast("⚙️ Mode Admin aktif");
    }
  });

  document.getElementById("btnAddSong").addEventListener("click", addSong);
  document.getElementById("btnCloseAdmin").addEventListener("click", () => {
    document.getElementById("adminPanel").style.display = "none";
  });
}

function loadSongsFromStorage() {
  const stored = localStorage.getItem("ruangKenangan_songs");
  if (stored) {
    try { songs = JSON.parse(stored); } catch (e) { songs = [...CONFIG.lagus]; }
  } else {
    songs = [...CONFIG.lagus];
  }
}

function saveSongsToStorage() {
  localStorage.setItem("ruangKenangan_songs", JSON.stringify(songs));
}

function renderPlaylist() {
  const list = document.getElementById("playlistList");
  list.innerHTML = "";

  if (songs.length === 0) {
    list.innerHTML = `<p style="text-align:center;color:rgba(255,255,255,0.4);padding:20px;">
      Belum ada lagu. Tambahkan via admin panel (klik judul 5x)
    </p>`;
    return;
  }

  songs.forEach((song, i) => {
    const item = document.createElement("div");
    item.className = "song-item" + (i === currentSongIndex ? " playing" : "");
    item.innerHTML = `
      <div class="song-num">${i === currentSongIndex ? "♪" : (i + 1)}</div>
      <div class="song-item-info">
        <div class="song-item-title">${song.judul}</div>
        <div class="song-item-artist">${song.artis}</div>
      </div>
      <button class="song-item-delete" data-index="${i}" title="Hapus">✕</button>
    `;
    item.addEventListener("click", (e) => {
      if (e.target.classList.contains("song-item-delete")) return;
      playSong(i);
    });
    item.querySelector(".song-item-delete").addEventListener("click", (e) => {
      e.stopPropagation();
      deleteSong(i);
    });
    list.appendChild(item);
  });
}

function playSong(index) {
  if (index < 0 || index >= songs.length) return;
  currentSongIndex = index;
  const song = songs[index];
  const audio = document.getElementById("audioPlayer");

  document.getElementById("songTitle").textContent = song.judul;
  document.getElementById("songArtist").textContent = song.artis;

  if (song.audioUrl) {
    audio.src = song.audioUrl;
    audio.play().then(() => {
      setPlaying(true);
    }).catch(() => {
      showToast("⚠️ File audio tidak dapat dimuat");
    });
  } else {
    showToast("⚠️ URL audio kosong untuk lagu ini");
    setPlaying(false);
  }

  renderPlaylist();
}

function togglePlayPause() {
  const audio = document.getElementById("audioPlayer");
  if (audio.paused) {
    audio.play().then(() => setPlaying(true)).catch(() => {});
  } else {
    audio.pause();
    setPlaying(false);
  }
}

function setPlaying(state) {
  isPlaying = state;
  const btn = document.getElementById("btnPlay");
  const vinyl = document.getElementById("vinyl");
  btn.textContent = state ? "⏸" : "▶";
  vinyl.classList.toggle("playing", state);
}

function prevSong() {
  if (songs.length === 0) return;
  const idx = isShuffle
    ? Math.floor(Math.random() * songs.length)
    : (currentSongIndex - 1 + songs.length) % songs.length;
  playSong(idx);
}

function nextSong() {
  if (songs.length === 0) return;
  const idx = isShuffle
    ? Math.floor(Math.random() * songs.length)
    : (currentSongIndex + 1) % songs.length;
  playSong(idx);
}

function onSongEnd() {
  if (isRepeat) {
    document.getElementById("audioPlayer").play();
  } else {
    nextSong();
  }
}

function updateProgress() {
  const audio = document.getElementById("audioPlayer");
  if (!audio.duration) return;
  const ratio = audio.currentTime / audio.duration;
  document.getElementById("progressFill").style.width = (ratio * 100) + "%";
  document.getElementById("progressThumb").style.right = ((1 - ratio) * 100) + "%";
  document.getElementById("currentTime").textContent = formatTime(audio.currentTime);
  document.getElementById("totalTime").textContent = formatTime(audio.duration);
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function addSong() {
  const judul = document.getElementById("adminSongTitle").value.trim();
  const artis = document.getElementById("adminSongArtist").value.trim();
  const audioUrl = document.getElementById("adminSongUrl").value.trim();

  if (!judul) { showToast("⚠️ Judul lagu wajib diisi!"); return; }

  songs.push({ judul, artis: artis || "Unknown", audioUrl });
  saveSongsToStorage();
  renderPlaylist();

  document.getElementById("adminSongTitle").value = "";
  document.getElementById("adminSongArtist").value = "";
  document.getElementById("adminSongUrl").value = "";
  showToast(`✅ Lagu "${judul}" ditambahkan!`);
}

function deleteSong(index) {
  const nama = songs[index].judul;
  songs.splice(index, 1);
  if (currentSongIndex === index) {
    currentSongIndex = -1;
    document.getElementById("audioPlayer").pause();
    setPlaying(false);
    document.getElementById("songTitle").textContent = "Pilih Lagu";
    document.getElementById("songArtist").textContent = "Klik lagu untuk memutar";
  } else if (currentSongIndex > index) {
    currentSongIndex--;
  }
  saveSongsToStorage();
  renderPlaylist();
  showToast(`🗑️ "${nama}" dihapus`);
}

// ============================================================
// HALAMAN 5: CERITA (TYPING EFFECT)
// ============================================================
function initStory() {
  // Akan dimulai saat halaman aktif
}

function startTyping() {
  if (typingDone) return;
  const el = document.getElementById("typingText");
  el.textContent = "";
  const text = CONFIG.tekscerita;
  let i = 0;

  function typeChar() {
    if (i < text.length) {
      if (text[i] === "\n") {
        el.innerHTML += "<br/>";
      } else {
        el.innerHTML += text[i];
      }
      i++;
      typingTimeout = setTimeout(typeChar, 45);
    } else {
      // Selesai mengetik
      typingDone = true;
      document.getElementById("typingCursor").style.display = "none";
      const btn = document.getElementById("btnNextStory");
      btn.style.display = "block";
      btn.style.animation = "fadeSlideUp 0.5s ease forwards";
    }
  }
  typeChar();
}

// ============================================================
// HALAMAN 6: ENDING
// ============================================================
function initEnding() {
  const photo = document.getElementById("endingPhoto");
  const emojiList = ["💕", "💖", "💗", "💓", "✨", "🌟", "💫", "🥰", "😍", "💝", "🌸", "🎀"];

  photo.addEventListener("click", (e) => {
    // Ledakkan emoji dari titik klik
    for (let i = 0; i < 12; i++) {
      spawnEmoji(e.clientX, e.clientY, emojiList[Math.floor(Math.random() * emojiList.length)]);
    }
  });
}

function spawnEmoji(x, y, emoji) {
  const el = document.createElement("div");
  el.className = "emoji-burst";
  el.textContent = emoji;
  el.style.left = x + "px";
  el.style.top = y + "px";

  const angle = Math.random() * Math.PI * 2;
  const dist = Math.random() * 120 + 60;
  el.style.setProperty("--tx", Math.cos(angle) * dist + "px");
  el.style.setProperty("--ty", Math.sin(angle) * dist + "px");

  document.getElementById("emojiContainer").appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// ============================================================
// TOAST NOTIFIKASI
// ============================================================
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

// ============================================================
// KEYBOARD SHORTCUT
// ============================================================
document.addEventListener("keydown", (e) => {
  const pages = ["entrance", "gallery", "album", "playlist", "story", "ending"];
  const idx = pages.indexOf(currentPage);

  if (e.key === "ArrowRight" && idx < pages.length - 1) navigateTo(pages[idx + 1]);
  if (e.key === "ArrowLeft" && idx > 0) navigateTo(pages[idx - 1]);

  // Space untuk play/pause di halaman playlist
  if (e.key === " " && currentPage === "playlist") {
    e.preventDefault();
    togglePlayPause();
  }
});
