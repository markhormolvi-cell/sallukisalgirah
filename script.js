/* ==============================
   Birthday Card — Main Script
   ============================== */

(function () {
    'use strict';

    /* ---------- DOM refs ---------- */
    const pages = document.querySelectorAll('.page');
    const dots = document.querySelectorAll('.dot');
    const nameInput = document.getElementById('friend-name');
    const displayName = document.getElementById('display-name');
    const photoFrame = document.getElementById('photo-frame');
    const photoUpload = document.getElementById('photo-upload');
    const photoPreview = document.getElementById('photo-preview');
    const photoPlaceholder = document.getElementById('photo-placeholder');
    const musicBtn = document.getElementById('play-music-btn');

    let currentPage = 0;
    let audioCtx, isPlaying = false;

    /* ==============================
       PAGE NAVIGATION
       ============================== */
    function goToPage(idx) {
        if (idx < 0 || idx >= pages.length || idx === currentPage) return;
        pages[currentPage].classList.remove('active');
        dots[currentPage].classList.remove('active');
        currentPage = idx;
        pages[currentPage].classList.add('active');
        dots[currentPage].classList.add('active');

        // Trigger page-specific effects
        if (idx === 0) launchConfetti();
        if (idx === 1) {
            // Auto-play music when they open the card (page 1 interaction)
            if (!isPlaying) {
                isPlaying = true;
                musicBtn.innerHTML = '<span class="music-icon">🔊</span> Pause Music';
                musicBtn.classList.add('playing');
                playMelody();
            }
        }
        if (idx === 4) launchFireworks();
    }

    // Button navigation
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-goto]');
        if (btn) goToPage(parseInt(btn.dataset.goto, 10));
    });

    // Dot navigation
    dots.forEach(d => d.addEventListener('click', () => goToPage(parseInt(d.dataset.page, 10))));

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goToPage(currentPage + 1);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goToPage(currentPage - 1);
    });

    /* ==============================
       NAME SYNC
       ============================== */
    nameInput.addEventListener('input', () => {
        displayName.textContent = nameInput.value.trim() || 'Your Friend';
    });

    /* ==============================
       PHOTO UPLOAD
       ============================== */
    photoFrame.addEventListener('click', (e) => {
        // Don't open file picker if clicking a placed sticker
        if (e.target.classList.contains('placed-sticker')) return;
        photoUpload.click();
    });

    photoUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            photoPreview.src = ev.target.result;
            photoPreview.style.display = 'block';
            photoPlaceholder.style.display = 'none';
        };
        reader.readAsDataURL(file);
    });

    /* ==============================
       CONFETTI (Canvas)
       ============================== */
    const confettiCanvas = document.getElementById('confetti-canvas');
    const ctx = confettiCanvas.getContext('2d');
    let confettiPieces = [];
    let confettiRunning = false;

    function resizeCanvas() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const CONFETTI_COLORS = [
        '#ff6b9d', '#7c5cfc', '#ffb347', '#00c9a7', '#ffd700',
        '#ff4081', '#448aff', '#69f0ae', '#ff6e40', '#ea80fc'
    ];

    function createConfettiPiece() {
        return {
            x: Math.random() * confettiCanvas.width,
            y: Math.random() * -confettiCanvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 6 + 3,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            rot: Math.random() * 360,
            rotSpeed: (Math.random() - .5) * 8,
            vx: (Math.random() - .5) * 3,
            vy: Math.random() * 3 + 2,
            opacity: 1
        };
    }

    function launchConfetti() {
        confettiPieces = [];
        for (let i = 0; i < 120; i++) confettiPieces.push(createConfettiPiece());
        if (!confettiRunning) { confettiRunning = true; animateConfetti(); }
    }

    function animateConfetti() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiPieces.forEach((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.rotSpeed;
            p.vy += 0.03;
            if (p.y > confettiCanvas.height + 20) p.opacity -= 0.02;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot * Math.PI / 180);
            ctx.globalAlpha = Math.max(0, p.opacity);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });

        confettiPieces = confettiPieces.filter(p => p.opacity > 0);

        if (confettiPieces.length > 0) {
            requestAnimationFrame(animateConfetti);
        } else {
            confettiRunning = false;
        }
    }

    // Initial confetti
    setTimeout(launchConfetti, 400);
    setInterval(() => { if (currentPage === 0) launchConfetti(); }, 5000);

    /* ==============================
       BALLOONS + POP GAME (Page 1)
       ============================== */
    const balloonContainer = document.getElementById('balloons');
    const popScoreEl = document.getElementById('pop-score');
    const BALLOON_COLORS = ['#ff6b9d', '#7c5cfc', '#ffb347', '#00c9a7', '#ff4081', '#448aff', '#ea80fc', '#ffd700'];
    let popScore = 0;

    function createBalloon() {
        const el = document.createElement('div');
        el.classList.add('balloon');
        const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
        el.style.background = `radial-gradient(circle at 30% 30%, ${color}dd, ${color}88)`;
        el.style.left = Math.random() * 100 + '%';
        el.style.setProperty('--dur', (6 + Math.random() * 6) + 's');
        el.style.setProperty('--delay', Math.random() * 3 + 's');
        el.style.width = (35 + Math.random() * 25) + 'px';
        el.style.height = (45 + Math.random() * 30) + 'px';

        // Pop on click!
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            if (el.classList.contains('popped')) return;
            el.classList.add('popped');
            popScore++;
            popScoreEl.textContent = popScore;

            // Spawn pop particles
            const rect = el.getBoundingClientRect();
            const particles = ['💥', '⭐', '✨', '🎉'];
            for (let i = 0; i < 4; i++) {
                const p = document.createElement('span');
                p.className = 'pop-particle';
                p.textContent = particles[i];
                p.style.left = rect.left + rect.width / 2 + 'px';
                p.style.top = rect.top + rect.height / 2 + 'px';
                const angle = (Math.PI * 2 / 4) * i;
                p.style.setProperty('--dx', Math.cos(angle) * 50 + 'px');
                p.style.setProperty('--dy', Math.sin(angle) * 50 + 'px');
                document.body.appendChild(p);
                setTimeout(() => p.remove(), 600);
            }

            // Play a quick pop sound
            playPopSound();

            setTimeout(() => el.remove(), 400);
        });

        balloonContainer.appendChild(el);
        setTimeout(() => { if (!el.classList.contains('popped')) el.remove(); }, 14000);
    }

    function playPopSound() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    }

    setInterval(() => { if (currentPage === 0) createBalloon(); }, 800);
    for (let i = 0; i < 8; i++) setTimeout(createBalloon, i * 300);

    /* ==============================
       STICKER DECORATOR (Page 2)
       ============================== */
    let selectedSticker = null;
    const stickerPalette = document.getElementById('sticker-palette');

    stickerPalette.addEventListener('click', (e) => {
        const btn = e.target.closest('.sticker-btn');
        if (!btn) return;
        // Deselect all
        stickerPalette.querySelectorAll('.sticker-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedSticker = btn.dataset.sticker;
    });

    photoFrame.addEventListener('click', (e) => {
        if (!selectedSticker) return;
        if (e.target.classList.contains('placed-sticker')) return;

        e.stopPropagation();
        e.preventDefault();

        const rect = photoFrame.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const sticker = document.createElement('span');
        sticker.className = 'placed-sticker';
        sticker.textContent = selectedSticker;
        sticker.style.left = (x - 15) + 'px';
        sticker.style.top = (y - 15) + 'px';

        // Double-click to remove
        sticker.addEventListener('dblclick', (ev) => {
            ev.stopPropagation();
            sticker.remove();
        });

        photoFrame.appendChild(sticker);
    });

    /* ==============================
       CANDLE BLOW-OUT (Page 3)
       ============================== */
    const candleRow = document.getElementById('candle-row');
    const wishMessage = document.getElementById('wish-message');
    const relightBtn = document.getElementById('relight-btn');

    candleRow.addEventListener('click', (e) => {
        const candle = e.target.closest('.candle');
        if (!candle || candle.dataset.lit === 'false') return;

        candle.dataset.lit = 'false';

        // Play a whoosh sound
        playWhooshSound();

        // Check if all candles are blown out
        const allCandles = candleRow.querySelectorAll('.candle');
        const allOut = [...allCandles].every(c => c.dataset.lit === 'false');
        if (allOut) {
            wishMessage.style.display = 'block';
            // Launch confetti on page 3
            launchMiniConfetti();
        }
    });

    relightBtn.addEventListener('click', () => {
        const candles = candleRow.querySelectorAll('.candle');
        candles.forEach(c => c.dataset.lit = 'true');
        wishMessage.style.display = 'none';
    });

    function playWhooshSound() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const noise = audioCtx.createBufferSource();
        const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.2, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
        noise.buffer = buffer;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        noise.connect(gain).connect(audioCtx.destination);
        noise.start();
    }

    function launchMiniConfetti() {
        // Temporarily burst confetti particles on the current page
        const container = document.getElementById('page-2');
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('span');
            p.className = 'pop-particle';
            p.textContent = ['🎉', '✨', '⭐', '🌟', '🎊'][Math.floor(Math.random() * 5)];
            p.style.left = (30 + Math.random() * 60) + '%';
            p.style.top = (30 + Math.random() * 40) + '%';
            p.style.setProperty('--dx', (Math.random() - .5) * 120 + 'px');
            p.style.setProperty('--dy', (Math.random() - .5) * 120 + 'px');
            p.style.fontSize = (1 + Math.random()) + 'rem';
            container.appendChild(p);
            setTimeout(() => p.remove(), 600);
        }
    }

    /* ==============================
       COMPLIMENT SPINNER (Page 4)
       ============================== */
    const spinBtn = document.getElementById('spin-btn');
    const spinnerDisplay = document.getElementById('spinner-display');
    const spinnerText = document.getElementById('spinner-text');

    const COMPLIMENTS = [
        { emoji: '🌟', text: 'You light up every room you walk into!' },
        { emoji: '🦸', text: 'You\'re a real-life superhero to your friends!' },
        { emoji: '🌈', text: 'Your smile could outshine a rainbow!' },
        { emoji: '💎', text: 'You\'re one in a million—no, one in a billion!' },
        { emoji: '🎯', text: 'Everything you touch turns to gold!' },
        { emoji: '🧡', text: 'The world is brighter because you\'re in it!' },
        { emoji: '🚀', text: 'Your energy is absolutely out of this world!' },
        { emoji: '🌻', text: 'You bring sunshine to the cloudiest days!' },
        { emoji: '🎵', text: 'Your laughter is the best melody ever!' },
        { emoji: '🏆', text: 'You deserve all the awards for being awesome!' },
        { emoji: '🦋', text: 'You have the most beautiful soul!' },
        { emoji: '🍀', text: 'Anyone who knows you is truly lucky!' },
    ];

    let isSpinning = false;

    spinBtn.addEventListener('click', () => {
        if (isSpinning) return;
        isSpinning = true;

        spinnerDisplay.classList.add('spinning');
        spinnerDisplay.classList.remove('result');

        // Flash through random compliments
        let count = 0;
        const interval = setInterval(() => {
            const random = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)];
            spinnerDisplay.querySelector('.spinner-emoji').textContent = random.emoji;
            spinnerText.textContent = random.text;
            count++;
            if (count > 15) {
                clearInterval(interval);
                // Pick the final
                const final = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)];
                spinnerDisplay.querySelector('.spinner-emoji').textContent = final.emoji;
                spinnerText.textContent = final.text;
                spinnerDisplay.classList.remove('spinning');
                spinnerDisplay.classList.add('result');
                isSpinning = false;
            }
        }, 100);
    });

    /* ==============================
       STARS (Page 1 background)
       ============================== */
    const starsBurst = document.getElementById('stars-burst');
    const starEmojis = ['⭐', '✨', '🌟', '💫'];
    for (let i = 0; i < 15; i++) {
        const s = document.createElement('span');
        s.className = 'star';
        s.textContent = starEmojis[Math.floor(Math.random() * starEmojis.length)];
        s.style.left = Math.random() * 100 + '%';
        s.style.top = Math.random() * 100 + '%';
        s.style.animationDelay = Math.random() * 2 + 's';
        s.style.fontSize = (.8 + Math.random() * 1) + 'rem';
        starsBurst.appendChild(s);
    }

    /* ==============================
       SPARKLES (Page 4 background)
       ============================== */
    const sparklesBg = document.getElementById('sparkles-bg');
    for (let i = 0; i < 30; i++) {
        const sp = document.createElement('span');
        sp.className = 'sparkle';
        sp.style.left = Math.random() * 100 + '%';
        sp.style.top = Math.random() * 100 + '%';
        sp.style.animationDelay = Math.random() * 2 + 's';
        sp.style.animationDuration = (1.5 + Math.random() * 1.5) + 's';
        sparklesBg.appendChild(sp);
    }

    /* ==============================
       FIREWORKS (Page 5)
       ============================== */
    const fireworksContainer = document.getElementById('finale-fireworks');
    const FW_COLORS = ['#ff6b9d', '#7c5cfc', '#ffd700', '#00c9a7', '#ff4081', '#ffb347'];

    function launchFireworks() {
        fireworksContainer.innerHTML = '';
        for (let i = 0; i < 20; i++) {
            const fw = document.createElement('span');
            fw.className = 'firework';
            const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
            fw.style.setProperty('--fw-color', color);
            fw.style.background = color;
            fw.style.left = (10 + Math.random() * 80) + '%';
            fw.style.top = (10 + Math.random() * 70) + '%';
            fw.style.animationDelay = Math.random() * 2 + 's';
            fw.style.animationDuration = (1 + Math.random() * 1.5) + 's';
            fireworksContainer.appendChild(fw);
        }
    }

    /* ==============================
       CONFETTI CANNON (Page 5)
       ============================== */
    const cannonCanvas = document.getElementById('cannon-canvas');
    const cannonCtx = cannonCanvas.getContext('2d');
    let cannonPieces = [];
    let cannonRunning = false;

    function resizeCannonCanvas() {
        cannonCanvas.width = window.innerWidth;
        cannonCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCannonCanvas);
    resizeCannonCanvas();

    document.getElementById('cannon-btn').addEventListener('click', () => {
        fireCannonConfetti();
        playCannonSound();
    });

    function fireCannonConfetti() {
        const centerX = cannonCanvas.width / 2;
        const centerY = cannonCanvas.height / 2;
        for (let i = 0; i < 80; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 4 + Math.random() * 8;
            cannonPieces.push({
                x: centerX,
                y: centerY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 3,
                w: 4 + Math.random() * 8,
                h: 3 + Math.random() * 5,
                color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
                rot: Math.random() * 360,
                rotSpeed: (Math.random() - .5) * 12,
                opacity: 1,
                gravity: 0.08 + Math.random() * 0.04
            });
        }
        if (!cannonRunning) { cannonRunning = true; animateCannon(); }
    }

    function animateCannon() {
        cannonCtx.clearRect(0, 0, cannonCanvas.width, cannonCanvas.height);
        cannonPieces.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.rot += p.rotSpeed;
            p.vx *= 0.99;
            if (p.y > cannonCanvas.height) p.opacity -= 0.03;

            cannonCtx.save();
            cannonCtx.translate(p.x, p.y);
            cannonCtx.rotate(p.rot * Math.PI / 180);
            cannonCtx.globalAlpha = Math.max(0, p.opacity);
            cannonCtx.fillStyle = p.color;
            cannonCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            cannonCtx.restore();
        });
        cannonPieces = cannonPieces.filter(p => p.opacity > 0);
        if (cannonPieces.length > 0) {
            requestAnimationFrame(animateCannon);
        } else {
            cannonRunning = false;
        }
    }

    function playCannonSound() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    }

    /* ==============================
       WISH JAR (Page 5)
       ============================== */
    const jarBtn = document.getElementById('jar-btn');
    const jarWish = document.getElementById('jar-wish');

    const WISHES = [
        '🌟 May every sunrise bring you new hope and joy!',
        '🦋 May your dreams take flight and soar high!',
        '🌺 May your heart always bloom with happiness!',
        '🎆 May every day be a celebration of YOU!',
        '💫 May the stars align to grant your every wish!',
        '🌊 May peace and love flow into your life endlessly!',
        '🔮 May this year bring magical surprises!',
        '🌈 May rainbows and laughter follow you everywhere!',
        '🍀 May luck be forever on your side!',
        '🎪 May life be one grand, beautiful adventure!',
    ];

    jarBtn.addEventListener('click', () => {
        const wish = WISHES[Math.floor(Math.random() * WISHES.length)];
        jarWish.textContent = wish;
        jarWish.style.display = 'block';
        // Re-trigger animation
        jarWish.style.animation = 'none';
        jarWish.offsetHeight; // reflow
        jarWish.style.animation = 'fadeInUp .5s ease both';
    });

    /* ==============================
       BIRTHDAY TUNE (Web Audio API)
       ============================== */
    const NOTES = {
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
        A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, Bb4: 466.16
    };

    const melody = [
        ['C4', .75], ['C4', .25], ['D4', 1], ['C4', 1], ['F4', 1], ['E4', 2],
        ['C4', .75], ['C4', .25], ['D4', 1], ['C4', 1], ['G4', 1], ['F4', 2],
        ['C4', .75], ['C4', .25], ['C5', 1], ['A4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
        ['Bb4', .75], ['Bb4', .25], ['A4', 1], ['F4', 1], ['G4', 1], ['F4', 2]
    ];

    let melodyTimeout;

    function playMelody() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const bpm = 160;
        const beatDur = 60 / bpm;
        let time = audioCtx.currentTime + 0.1;

        melody.forEach(([note, dur]) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'triangle';
            osc.frequency.value = NOTES[note];
            gain.gain.setValueAtTime(0, time);
            gain.gain.linearRampToValueAtTime(0.25, time + 0.05);
            gain.gain.linearRampToValueAtTime(0.18, time + dur * beatDur * 0.6);
            gain.gain.linearRampToValueAtTime(0, time + dur * beatDur * 0.95);

            osc.connect(gain).connect(audioCtx.destination);
            osc.start(time);
            osc.stop(time + dur * beatDur);

            time += dur * beatDur;
        });

        const totalDuration = melody.reduce((s, [, d]) => s + d, 0) * beatDur * 1000;

        melodyTimeout = setTimeout(() => {
            if (isPlaying) playMelody();
        }, totalDuration + 300);
    }

    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            isPlaying = false;
            clearTimeout(melodyTimeout);
            musicBtn.innerHTML = '<span class="music-icon">🎵</span> Play Birthday Tune';
            musicBtn.classList.remove('playing');
        } else {
            isPlaying = true;
            musicBtn.innerHTML = '<span class="music-icon">🔊</span> Pause Music';
            musicBtn.classList.add('playing');
            playMelody();
        }
    });

    /* ==============================
       TOUCH / SWIPE SUPPORT
       ============================== */
    let touchStartY = 0;
    document.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
    document.addEventListener('touchend', (e) => {
        const dy = touchStartY - e.changedTouches[0].clientY;
        if (Math.abs(dy) > 50) {
            if (dy > 0) goToPage(currentPage + 1);
            else goToPage(currentPage - 1);
        }
    }, { passive: true });

})();
