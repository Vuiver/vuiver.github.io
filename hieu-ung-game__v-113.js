/**
 * ==========================================================================
 * HỆ THỐNG HIỆU ỨNG GAME ĐỈNH CAO (AAA GAME EFFECTS ENGINE) - 5SU
 * Tự động mang lại trải nghiệm thị giác sống động, âm thanh giòn giã & haptic
 * ==========================================================================
 */

(function () {
  'use strict';

  // Tránh khởi tạo lặp lại
  if (window.GameFX) return;

  // ------------------------------------------------------------
  // 1. WEB AUDIO SYNTHESIZER (ÂM THANH TƯƠNG TÁC ĐA ÂM SẮC)
  // ------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    // Tiếng bọt nước pop giòn tan khi bấm
    playTap() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        // Tần số lướt nhanh từ 440Hz lên 880Hz
        osc.frequency.setValueAtTime(460, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.08);

        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
      } catch (e) {}
    }

    // Tiếng chuông gió / hợp âm Đô trưởng khi đi đúng
    playSuccess() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const chord = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        chord.forEach((freq, idx) => {
          const t = this.ctx.currentTime + idx * 0.06;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);

          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.38);
        });
      } catch (e) {}
    }

    // Tiếng kèn Fanfare mừng chiến thắng rực rỡ
    playWinFanfare() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        // Hợp âm chiến thắng hào hùng
        const melody = [
          { f: 523.25, d: 0.12, w: 0 },    // C5
          { f: 659.25, d: 0.12, w: 0.12 }, // E5
          { f: 783.99, d: 0.14, w: 0.24 }, // G5
          { f: 1046.50, d: 0.45, w: 0.38 },// C6 ngân dài
          { f: 880.00, d: 0.15, w: 0.85 }, // A5
          { f: 1046.50, d: 0.65, w: 1.00 } // C6 chung cuộc
        ];

        melody.forEach(item => {
          const t = this.ctx.currentTime + item.w;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(item.f, t);

          gain.gain.setValueAtTime(0.25, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + item.d);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + item.d + 0.05);
        });
      } catch (e) {}
    }

    // Tiếng ting ting khi từng ngôi sao xuất hiện
    playStarDing(starIndex) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      try {
        const freqs = [659.25, 783.99, 1046.5];
        const freq = freqs[starIndex % freqs.length];
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.45);
      } catch (e) {}
    }
  }

  const sound = new SoundEngine();

  // ------------------------------------------------------------
  // 2. CANVAS MASTER PARTICLE ENGINE (HẠT SAO & CONFETTI 60FPS)
  // ------------------------------------------------------------
  let canvas, ctx;
  let particles = [];
  let animId = null;

  function initCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'fxMasterCanvas';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  // Bắt đầu vòng lặp render hạt khi có hạt hoạt động
  function startLoop() {
    if (!animId) {
      loop();
    }
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw(ctx);
      if (p.isDead()) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 0) {
      animId = requestAnimationFrame(loop);
    } else {
      animId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // Lớp hạt sao lấp lánh (Sparkle Star Particle)
  class SparkleParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 4.5;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - 1.2;
      this.gravity = 0.12;
      this.alpha = 1;
      this.decay = 0.02 + Math.random() * 0.025;
      this.size = 3.5 + Math.random() * 4;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.25;

      const colors = ['#fde047', '#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#ffffff'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.isStar = Math.random() > 0.35;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.vy += this.gravity;
      this.vx *= 0.96;
      this.alpha -= this.decay;
      this.rotation += this.rotSpeed;
    }

    draw(ctx) {
      if (this.alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 8;

      if (this.isStar) {
        // Vẽ ngôi sao 4 cánh lấp lánh
        const r = this.size;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          ctx.lineTo(Math.cos((i * Math.PI) / 2) * r, Math.sin((i * Math.PI) / 2) * r);
          ctx.lineTo(Math.cos((i * Math.PI) / 2 + Math.PI / 4) * (r * 0.35), Math.sin((i * Math.PI) / 2 + Math.PI / 4) * (r * 0.35));
        }
        ctx.closePath();
        ctx.fill();
      } else {
        // Vẽ hạt ngọc tròn phát quang
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    isDead() {
      return this.alpha <= 0;
    }
  }

  // Lớp Confetti 3D nhào lộn (3D Tumbling Ribbon Confetti)
  class ConfettiPiece {
    constructor(x, y, fromLeft) {
      this.x = x;
      this.y = y;
      const angle = fromLeft
        ? -(Math.PI * 0.25 + Math.random() * 0.35)
        : -(Math.PI * 0.75 - Math.random() * 0.35);
      const speed = 12 + Math.random() * 12;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.gravity = 0.38;
      this.drag = 0.982;
      this.w = 8 + Math.random() * 7;
      this.h = 14 + Math.random() * 10;
      this.rotX = Math.random() * Math.PI * 2;
      this.rotY = Math.random() * Math.PI * 2;
      this.rotZ = Math.random() * Math.PI * 2;
      this.rotXSpeed = 0.08 + Math.random() * 0.12;
      this.rotYSpeed = 0.06 + Math.random() * 0.1;
      this.alpha = 1;
      this.decay = 0.005 + Math.random() * 0.006;

      const palette = [
        '#ef4444', '#f59e0b', '#10b981', '#06b6d4',
        '#3b82f6', '#8b5cf6', '#ec4899', '#fde047', '#ffffff'
      ];
      this.color = palette[Math.floor(Math.random() * palette.length)];
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.vy += this.gravity;
      this.vx *= this.drag;
      this.vy *= this.drag;
      this.rotX += this.rotXSpeed;
      this.rotY += this.rotYSpeed;
      this.alpha -= this.decay;
    }

    draw(ctx) {
      if (this.alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotZ);
      const scaleX = Math.cos(this.rotX);
      const scaleY = Math.sin(this.rotY);
      ctx.scale(scaleX, scaleY);

      ctx.fillStyle = this.color;
      ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
      ctx.restore();
    }

    isDead() {
      return this.alpha <= 0 || this.y > canvas.height + 50;
    }
  }

  // ------------------------------------------------------------
  // 3. CÁC HÀM HIỆU ỨNG TOÀN CỤC (GLOBAL GAMEFX API)
  // ------------------------------------------------------------
  const GameFX = {
    // Kích hoạt chùm sao lấp lánh tại toạ độ (x, y)
    sparkle(x, y, count = 10) {
      initCanvas();
      for (let i = 0; i < count; i++) {
        particles.push(new SparkleParticle(x, y));
      }
      startLoop();
    },

    // Sóng loang gợn nước
    ripple(x, y) {
      const el = document.createElement('div');
      el.className = 'fx-ripple';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 600);
    },

    // Chữ khen ngợi bay bổng ("Xuất Sắc! ✨", "Tuyệt Vời! 🌟", v.v.)
    praise(x, y, customText) {
      const list = [
        'Xuất Sắc! ✨',
        'Tuyệt Vời! 🌟',
        'Đỉnh Cao! 🚀',
        'Chính Xác! 🎯',
        'Thông Minh! 💡',
        'Hoàn Hảo! 💎',
        'Quá Giỏi! 🏆'
      ];
      const text = customText || list[Math.floor(Math.random() * list.length)];

      const el = document.createElement('div');
      el.className = 'fx-float-praise';
      el.textContent = text;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    },

    // Bắn đại bác pháo hoa Confetti chúc mừng chiến thắng
    confetti(durationMs = 2800) {
      /* Đã bỏ pháo giấy toàn màn hình (25/11) vì gây lag: chỉ còn phát nhạc chúc mừng cho trò chơi nào tự gọi hàm này */
      sound.playWinFanfare(); return;
      initCanvas();
      const startTime = Date.now();

      function fireCannon() {
        if (Date.now() - startTime > durationMs) return;

        // Bắn từ góc dưới bên trái
        for (let i = 0; i < 7; i++) {
          particles.push(new ConfettiPiece(window.innerWidth * 0.08, window.innerHeight * 0.95, true));
        }
        // Bắn từ góc dưới bên phải
        for (let i = 0; i < 7; i++) {
          particles.push(new ConfettiPiece(window.innerWidth * 0.92, window.innerHeight * 0.95, false));
        }

        startLoop();
        requestAnimationFrame(fireCannon);
      }

      fireCannon();
      sound.playWinFanfare();
      this.vibrate([35, 60, 40, 80, 50]);
    },

    // Rung chấn màn hình (Screen Shake)
    shake(targetElement) {
      const el = targetElement || document.querySelector('.game-container') || document.querySelector('.wrap') || document.body;
      el.classList.remove('fx-screen-shake');
      void el.offsetWidth; // trigger reflow
      el.classList.add('fx-screen-shake');
      setTimeout(() => el.classList.remove('fx-screen-shake'), 350);
    },

    // Rung phản hồi haptic trên điện thoại
    vibrate(pattern = 15) {
      if (navigator && navigator.vibrate) {
        try {
          navigator.vibrate(pattern);
        } catch (e) {}
      }
    },

    // Phát âm thanh
    sound: sound
  };

  window.GameFX = GameFX;

  // ------------------------------------------------------------
  // 4. TỰ ĐỘNG GẮN HIỆU ỨNG (AUTO-HOOKING CHẠM & CHIẾN THẮNG)
  // ------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initCanvas();

    // 1. (Đã bỏ 25/11) Trước đây mọi lần chạm nút/ô trên trang đều bắn tia sao + sóng nước + tiếng "tách" + rung,
    //    thỉnh thoảng hiện chữ khen "Quá Giỏi! 🏆"... Gây lag trên máy cũ và làm phiền ở các trang không phải trò chơi
    //    nên bỏ hẳn. Trò chơi nào cần hiệu ứng thì tự gọi GameFX.sparkle / GameFX.praise như trước.

    // 2. Tự động quan sát modal chiến thắng để bắn Confetti + Tia hào quang
    const victoryObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        const target = mutation.target;
        if (
          target.id &&
          (target.id.toLowerCase().includes('win') ||
           target.id.toLowerCase().includes('thang') ||
           target.id.toLowerCase().includes('victory') ||
           target.id.toLowerCase().includes('thanhcong'))
        ) {
          const isVisible =
            target.classList.contains('show') ||
            target.classList.contains('hien') ||
            !target.classList.contains('hidden');

          if (isVisible && !target.dataset.fxTriggered) {
            target.dataset.fxTriggered = 'true';
            GameFX.confetti();

            // Thêm tia sáng hào quang Sunburst xoay tròn sau cúp nếu chưa có
            const trophy = target.querySelector('.gp-trophy-anim, .cup-vang, .icon-cup, svg');
            if (trophy && !trophy.parentElement.querySelector('.fx-sunburst-wrap')) {
              const sunburst = document.createElement('div');
              sunburst.className = 'fx-sunburst-wrap';
              sunburst.innerHTML = '<div class="fx-sunburst-rays"></div>';
              trophy.parentElement.insertBefore(sunburst, trophy);
            }

            // Kích hoạt hiệu ứng sao nảy lần lượt
            const stars = target.querySelectorAll('.gp-star-icon, .sao, .star');
            stars.forEach((s, i) => {
              s.classList.add(`fx-star-${i + 1}`);
              setTimeout(() => sound.playStarDing(i), 250 + i * 300);
            });

            // Reset cờ sau 4 giây để có thể bắn lại lần sau
            setTimeout(() => {
              delete target.dataset.fxTriggered;
            }, 4000);
          }
        }
      });
    });

    /* Đã bỏ hẳn (25/11): không còn tự theo dõi màn chiến thắng để bắn pháo giấy + tia hào quang,
       ở mọi trang kể cả trong trò chơi (gây lag; trang chính còn bị nhận nhầm vì id có chữ "thang").
       Đoạn victoryObserver phía trên giữ lại nhưng không gắn vào trang. */
    void victoryObserver;
  });

})();
