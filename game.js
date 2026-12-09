
// ============================================
// STICKMAN QUEST ULTIMATE EDITION
// PART 1/10 - SETUP AND PLAYER
// ============================================

const canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

// VISUAL EFFECTS ENGINE

const questParticles = [];
const questFloatingText = [];

function questBurst(x, y, color, count = 15) {
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 4;

        questParticles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: color,
            size: 2 + Math.random() * 4,
            life: 45
        });
    }
}

function questText(x, y, text, color) {
    questFloatingText.push({
        x: x,
        y: y,
        text: text,
        color: color,
        life: 65
    });
}

function drawQuestEffects() {
    ctx.save();

    for (let i = questParticles.length - 1; i >= 0; i--) {
        const p = questParticles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.life--;

        ctx.globalAlpha = Math.max(0, p.life / 45);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.life <= 0) {
            questParticles.splice(i, 1);
        }
    }

    ctx.shadowBlur = 0;

    for (let i = questFloatingText.length - 1; i >= 0; i--) {
        const t = questFloatingText[i];

        t.y -= 0.8;
        t.life--;

        ctx.globalAlpha = Math.max(0, t.life / 65);
        ctx.font = "bold 19px Courier New";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#222";
        ctx.fillStyle = t.color;

        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillText(t.text, t.x, t.y);

        if (t.life <= 0) {
            questFloatingText.splice(i, 1);
        }
    }

    ctx.restore();
}

const SAVE_KEY = "stickmanQuestUltimate";

const gameState = {
    level: 1,
    highestUnlockedLevel: 1,
    completedLevels: [],
    claimedWorldQuests: {},
    enemyKills: {},
    openedChests: {},
    chestAssignments: {},
    completedSecretQuests: {},
    gold: 0,
    gems: 0,
    abilityUpgrades: {},
    gemOwned: {},
    equippedSword: "gem-sword-0",
    equippedBow: "gem-bow-variant-0",
    equippedCosmetics: {
    back: null,
    aura: null,
    head: null,
    trail: null
},
    gemBoosts: {
        maxHp: 0,
        damage: 0,
        speed: 0,
        abilityCooldownReduction: 0,
        shopDiscount: 0
    },
    indexDiscovered: {},
    indexClaimed: {},
    defeatedInLevel: [],
    finalCutsceneShown: false,
    isPaused: false,
    gameOver: false,
    victory: false,
    frame: 0
};


// ============================================
// DIFFICULTY SYSTEM
// ============================================

let selectedDifficulty = null;

const difficultySettings = {
    veryEasy: {
        enemyHealth: 0.2,
        enemyDamage: 0.2,
        bossHealth: 0.2,
        playerDamage: 4
    },

    easy: {
        enemyHealth: 0.5,
        enemyDamage: 0.5,
        bossHealth: 0.5,
        playerDamage: 2
    },

    medium: {
        enemyHealth: 1,
        enemyDamage: 1,
        bossHealth: 0.55,
        playerDamage: 1
    },

    hard: {
        enemyHealth: 1.35,
        enemyDamage: 1.35,
        bossHealth: 1.35,
        playerDamage: 1
    },

    veryHard: {
        enemyHealth: 1.8,
        enemyDamage: 1.8,
        bossHealth: 1.8,
        playerDamage: 1
    },

    impossible: {
        enemyHealth: 15.0,
        enemyDamage: 2.5,
        bossHealth: 2.5,
        playerDamage: 1
    }
};


// =============================================
// STICKMAN QUEST - ANIMATED MONSTER ENGINE
// =============================================

function drawAnimatedMonster(ctx, monster) {

    const x = monster.x;
    const y = monster.y;
    const w = monster.width || 45;
    const h = monster.height || 55;

    const type = monster.type || "goblin";

    const time = performance.now() / 180;

    const moving = monster.moving !== false;
    const attacking = monster.attacking === true;

    const walk = moving ? Math.sin(time) * 5 : 0;
    const bounce = moving ? Math.abs(Math.sin(time)) * 3 : 0;
    const breathing = Math.sin(time * 0.5) * 1.5;

    const attack = attacking ? Math.sin(time * 3) * 0.7 : 0;

    const hp = monster.hp ?? 100;
    const maxHp = monster.maxHp ?? 100;

    ctx.save();

    ctx.translate(
        x + w / 2,
        y + h / 2 - bounce
    );

    if (monster.direction === -1) {
        ctx.scale(-1, 1);
    }

    // Damage flash
    if (
        monster.damageFlash &&
        performance.now() - monster.damageFlash < 150
    ) {
        ctx.globalAlpha = 0.5;
    }

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.48, w * 0.45, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated legs
    const legSwing = walk + attack * 5;

    function drawLegs(color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 7;
        ctx.lineCap = "round";

        ctx.beginPath();

        ctx.moveTo(-w * 0.15, h * 0.3);
        ctx.lineTo(-w * 0.2 + legSwing, h * 0.48);

        ctx.moveTo(w * 0.15, h * 0.3);
        ctx.lineTo(w * 0.2 - legSwing, h * 0.48);

        ctx.stroke();
    }

    // Animated arms
    function drawArms(color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 8;
        ctx.lineCap = "round";

        ctx.beginPath();

        ctx.moveTo(-w * 0.3, -h * 0.05);
        ctx.lineTo(-w * 0.55, h * 0.15 + walk);

        ctx.moveTo(w * 0.3, -h * 0.05);
        ctx.lineTo(
            w * 0.55,
            h * 0.15 - walk - attack * 15
        );

        ctx.stroke();
    }

    function drawHead(color, radius = w * 0.38) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(
            0,
            -h * 0.3 + breathing,
            radius,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    function drawEyes(color = "#ffffff") {
        const eyeY = -h * 0.32 + breathing;

        ctx.fillStyle = "#111";

        ctx.beginPath();
        ctx.arc(-w * 0.15, eyeY, 5, 0, Math.PI * 2);
        ctx.arc(w * 0.15, eyeY, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = color;
        ctx.shadowBlur = 12 + Math.sin(time) * 5;

        ctx.fillStyle = color;

        ctx.beginPath();
        ctx.arc(-w * 0.15, eyeY, 2.5, 0, Math.PI * 2);
        ctx.arc(w * 0.15, eyeY, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    }

    // =========================================
    // GOBLIN
    // =========================================

    if (type === "goblin") {

        drawLegs("#267b35");
        drawArms("#267b35");

        // Body
        ctx.fillStyle = "#36a848";
        ctx.fillRect(
            -w * 0.35,
            -h * 0.05,
            w * 0.7,
            h * 0.5
        );

        // Ears
        ctx.fillStyle = "#267b35";

        ctx.beginPath();
        ctx.moveTo(-w * 0.3, -h * 0.3);
        ctx.lineTo(-w * 0.8, -h * 0.5);
        ctx.lineTo(-w * 0.3, -h * 0.1);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w * 0.3, -h * 0.3);
        ctx.lineTo(w * 0.8, -h * 0.5);
        ctx.lineTo(w * 0.3, -h * 0.1);
        ctx.fill();

        drawHead("#52c75e");
        drawEyes("#ffff00");

        // Mouth and teeth
        ctx.fillStyle = "#210b0b";
        ctx.fillRect(-w * 0.18, -h * 0.12, w * 0.36, 6);

        ctx.fillStyle = "white";
        ctx.fillRect(-w * 0.12, -h * 0.12, 4, 6);
        ctx.fillRect(w * 0.08, -h * 0.12, 4, 6);
    }

    // =========================================
    // DEMON
    // =========================================

    else if (type === "demon") {

        drawLegs("#7c1010");
        drawArms("#a81717");

        // Horns
        ctx.fillStyle = "#222";

        ctx.beginPath();
        ctx.moveTo(-w * 0.3, -h * 0.45);
        ctx.lineTo(-w * 0.55, -h * 0.85);
        ctx.lineTo(-w * 0.05, -h * 0.4);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w * 0.3, -h * 0.45);
        ctx.lineTo(w * 0.55, -h * 0.85);
        ctx.lineTo(w * 0.05, -h * 0.4);
        ctx.fill();

        // Body
        ctx.fillStyle = "#a81717";
        ctx.fillRect(-w * 0.35, -h * 0.05, w * 0.7, h * 0.5);

        drawHead("#e52d20");
        drawEyes("#ffff00");

        // Mouth
        ctx.fillStyle = "#250000";
        ctx.fillRect(-w * 0.2, -h * 0.12, w * 0.4, 7);

        // Animated tail
        ctx.strokeStyle = "#a81717";
        ctx.lineWidth = 6;

        ctx.beginPath();
        ctx.moveTo(w * 0.25, h * 0.3);
        ctx.quadraticCurveTo(
            w * 0.8,
            h * 0.6 + Math.sin(time) * 10,
            w * 0.65,
            h * 0.05
        );
        ctx.stroke();

        // Fire aura
        ctx.strokeStyle = "rgba(255,90,0,0.45)";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(
            0,
            0,
            w * 0.65 + Math.sin(time) * 4,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }

    // =========================================
    // SKELETON
    // =========================================

    else if (type === "skeleton") {

        drawLegs("#eeeecc");
        drawArms("#eeeecc");

        // Ribcage
        ctx.strokeStyle = "#eeeecc";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(0, -h * 0.05);
        ctx.lineTo(0, h * 0.35);

        for (let i = 0; i < 4; i++) {
            ctx.moveTo(-w * 0.3, h * (i * 0.09));
            ctx.quadraticCurveTo(
                0,
                h * (i * 0.09) + 8,
                w * 0.3,
                h * (i * 0.09)
            );
        }

        ctx.stroke();

        // Skull
        drawHead("#eeeecc");

        // Eye sockets
        ctx.fillStyle = "#111";

        ctx.beginPath();
        ctx.arc(-w * 0.15, -h * 0.32 + breathing, 5, 0, Math.PI * 2);
        ctx.arc(w * 0.15, -h * 0.32 + breathing, 5, 0, Math.PI * 2);
        ctx.fill();

        drawEyes("#ff2222");

        // Jaw
        ctx.strokeStyle = "#aaaa99";
        ctx.lineWidth = 3;
        ctx.strokeRect(-w * 0.15, -h * 0.12, w * 0.3, 7);
    }

    // =========================================
    // OGRE
    // =========================================

    else if (type === "ogre") {

        drawLegs("#536b20");
        drawArms("#637d26");

        // Huge muscular body
        ctx.fillStyle = "#637d26";

        ctx.beginPath();
        ctx.ellipse(
            0,
            h * 0.15,
            w * 0.52,
            h * 0.42 + breathing,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Head
        drawHead("#829d32", w * 0.46);

        // Tusks
        ctx.fillStyle = "#fff2c9";

        ctx.beginPath();
        ctx.moveTo(-w * 0.23, -h * 0.12);
        ctx.lineTo(-w * 0.12, h * 0.05);
        ctx.lineTo(-w * 0.05, -h * 0.12);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w * 0.23, -h * 0.12);
        ctx.lineTo(w * 0.12, h * 0.05);
        ctx.lineTo(w * 0.05, -h * 0.12);
        ctx.fill();

        drawEyes("#ff3300");
    }

    // =========================================
    // SHADOW BEAST
    // =========================================

    else if (type === "shadow") {

        // Floating animation
        ctx.shadowColor = "#9900ff";
        ctx.shadowBlur = 20 + Math.sin(time) * 8;

        ctx.fillStyle = "#171020";

        ctx.beginPath();
        ctx.moveTo(-w * 0.4, h * 0.5);
        ctx.lineTo(-w * 0.4, -h * 0.25);
        ctx.lineTo(0, -h * 0.6 + breathing);
        ctx.lineTo(w * 0.4, -h * 0.25);
        ctx.lineTo(w * 0.4, h * 0.5);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;

        // Glowing eyes
        drawEyes("#cc44ff");

        // Claws
        ctx.strokeStyle = "#9900cc";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(-w * 0.3, h * 0.1);
        ctx.lineTo(-w * 0.55, h * 0.4 + walk);

        ctx.moveTo(w * 0.3, h * 0.1);
        ctx.lineTo(w * 0.55, h * 0.4 - walk);

        ctx.stroke();
    }

    // =========================================
    // HEALTH BAR
    // =========================================

    if (monster.showHealth !== false) {

        const percent = Math.max(
            0,
            Math.min(1, hp / maxHp)
        );

        const barY = -h * 0.6 - 12;

        ctx.fillStyle = "#440000";
        ctx.fillRect(-w / 2, barY, w, 6);

        ctx.fillStyle =
            percent > 0.5 ? "#22dd22" :
            percent > 0.25 ? "#ffaa00" :
            "#ff2222";

        ctx.fillRect(-w / 2, barY, w * percent, 6);
    }

    ctx.restore();
}



// ========================================
// STICKMAN QUEST - MONSTER DESIGNS
// ========================================



// ========================================
// MONSTER EYES
// ========================================

function drawMonsterEyes(ctx, w, eyeColor = "#ffffff") {

    ctx.fillStyle = "#111";

    ctx.beginPath();
    ctx.arc(-w * 0.15, -18, 5, 0, Math.PI * 2);
    ctx.arc(w * 0.15, -18, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = eyeColor;

    ctx.beginPath();
    ctx.arc(-w * 0.15, -18, 2.5, 0, Math.PI * 2);
    ctx.arc(w * 0.15, -18, 2.5, 0, Math.PI * 2);
    ctx.fill();
}


function getDifficulty() {
    return difficultySettings[selectedDifficulty] ||
        difficultySettings.medium;
}

// ============================================
// ORIGINAL SYNTHESIZED GAME MUSIC
// ============================================

const gameMusic = {
    context: null,
    musicVolume: 100,
    musicSpeed: 100,
    sfxVolume: 100,
    sfxEnabled: true,
    master: null,
    sfxMaster: null,
    timer: null,
    step: 0,
    track: "exploration",
    muted: localStorage.getItem("stickmanQuestMusicMuted") === "true"
};

try {
    gameMusic.musicVolume = clamp(Number(localStorage.getItem("stickmanQuestMusicVolume") ?? 100), 0, 100);
    gameMusic.musicSpeed = clamp(Number(localStorage.getItem("stickmanQuestMusicSpeed") ?? 100), 50, 150);
    gameMusic.sfxVolume = clamp(Number(localStorage.getItem("stickmanQuestSfxVolume") ?? 100), 0, 100);
    gameMusic.sfxEnabled = localStorage.getItem("stickmanQuestSfxEnabled") !== "false";
} catch (e) {}

const musicPatterns = {
    menu: {
        tempo: 210,
        bass: [45, 45, 52, 45, 48, 48, 55, 48, 45, 45, 57, 52, 48, 55, 60, 55],
        lead: [69, 72, 76, 72, 67, 69, 72, 76, 64, 67, 69, 72, 67, 64, 60, 64],
        chord: [57, 60, 64]
    },
    shop: {
    tempo: 260,
    bass: [48, 48, 55, 55, 45, 45, 52, 52,
           41, 41, 48, 48, 43, 43, 50, 50],
    lead: [72, 76, 79, 76, 69, 72, 76, 72,
           65, 69, 72, 69, 67, 71, 74, 71],
    chord: [60, 64, 67]
},
    exploration: {
        tempo: 185,
        bass: [36, 36, 43, 36, 34, 34, 41, 34, 36, 43, 48, 43, 39, 41, 46, 43],
        lead: [60, 64, 67, 71, 64, 67, 72, 67, 62, 65, 69, 72, 67, 69, 74, 72],
        chord: [48, 55, 60]
    },
    boss: {
        tempo: 150,
        bass: [30, 30, 37, 30, 30, 30, 41, 37, 30, 30, 34, 30, 42, 37, 34, 30],
        lead: [54, 57, 61, 66, 57, 61, 64, 61, 54, 57, 63, 66, 61, 64, 69, 66],
        chord: [42, 49, 54]
    },
    victory: {
        tempo: 170,
        bass: [48, 55, 60, 55, 53, 60, 64, 60, 48, 55, 67, 64, 60, 64, 67, 72],
        lead: [72, 76, 79, 76, 74, 79, 83, 79, 76, 81, 84, 81, 79, 83, 88, 91],
        chord: [60, 64, 67]
    },
    defeat: {
        tempo: 230,
        bass: [45, 43, 41, 38, 45, 43, 41, 36],
        lead: [57, 55, 53, 50, 53, 50, 48, 45],
        chord: [57, 53, 50]
    }
};

function midiToFrequency(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
}

function initGameMusic() {
    if (gameMusic.context) {
        if (gameMusic.context.state === "suspended") {
            gameMusic.context.resume();
        }
        return;
    }

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    gameMusic.context = new AudioContextClass();

    gameMusic.master = gameMusic.context.createGain();
    gameMusic.master.gain.value = 0;
    gameMusic.master.connect(gameMusic.context.destination);

    gameMusic.sfxMaster = gameMusic.context.createGain();
    gameMusic.sfxMaster.gain.value = 0.35;
    gameMusic.sfxMaster.connect(gameMusic.context.destination);
}

const activeMusicNotes = new Set();

function stopMusicNotes() {
    activeMusicNotes.forEach(oscillator => {
        try {
            oscillator.stop();
        } catch (error) {
            // Note has already stopped.
        }
    });

    activeMusicNotes.clear();
}

function playMusicTone(frequency, duration, type, volume, delay = 0) {
    if (!gameMusic.context || !gameMusic.master || gameMusic.muted) return;

    const start = gameMusic.context.currentTime + delay;
    const oscillator = gameMusic.context.createOscillator();
    const gain = gameMusic.context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    oscillator.connect(gain);
    gain.connect(gameMusic.master);

    activeMusicNotes.add(oscillator);

oscillator.onended = () => {
    activeMusicNotes.delete(oscillator);
};

    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
}

const soundNoiseCache = new Map();

function playSoundEffect(kind) {

    if (!gameMusic.sfxEnabled ||
        gameMusic.sfxVolume <= 0) return;

    initGameMusic();

    const audio = gameMusic.context;

    if (!audio || !gameMusic.sfxMaster) return;

    const volume = gameMusic.sfxVolume / 100;

    function tone(from, to, duration, type, power, delay = 0) {

        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const time = audio.currentTime + delay;

        osc.type = type;

        osc.frequency.setValueAtTime(from, time);

        osc.frequency.exponentialRampToValueAtTime(
            Math.max(1, to),
            time + duration
        );

        gain.gain.setValueAtTime(0.001, time);

        gain.gain.exponentialRampToValueAtTime(
            Math.max(0.001, power * volume),
            time + 0.005
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            time + duration
        );

        osc.connect(gain);
        gain.connect(gameMusic.sfxMaster);

        osc.start(time);
        osc.stop(time + duration + 0.01);

        osc.onended = () => {
            osc.disconnect();
            gain.disconnect();
        };
    }

    function noise(duration, power, frequency, delay = 0) {

        const length = Math.ceil(audio.sampleRate * duration);
const cacheKey = `${audio.sampleRate}:${length}`;

let buffer = soundNoiseCache.get(cacheKey);

if (!buffer) {
    buffer = audio.createBuffer(
        1, length, audio.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    soundNoiseCache.set(cacheKey, buffer);
}

        const source = audio.createBufferSource();
        const filter = audio.createBiquadFilter();
        const gain = audio.createGain();

        const time = audio.currentTime + delay;

        source.buffer = buffer;

        filter.type = "lowpass";
        filter.frequency.value = frequency;

        gain.gain.setValueAtTime(
            power * volume, time
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001, time + duration
        );

        source.connect(filter);
        filter.connect(gain);
        gain.connect(gameMusic.sfxMaster);

        source.start(time);
        source.stop(time + duration);

        source.onended = () => {
            source.disconnect();
            filter.disconnect();
            gain.disconnect();
        };
    }

    switch (kind) {

        // Sword swoosh
        case "sword":
            noise(0.13, 0.28, 3500);
            tone(450, 90, 0.12, "triangle", 0.18);
            break;

        // Heavy enemy impact
        case "hit":
            noise(0.09, 0.35, 900);
            tone(130, 35, 0.14, "sine", 0.45);
            tone(240, 70, 0.06, "triangle", 0.12);
            break;

        // Arrow release
        case "bow":
            noise(0.08, 0.18, 4500);
            tone(900, 220, 0.10, "triangle", 0.15);
            break;

        // Jump
        case "jump":
            tone(180, 480, 0.12, "sine", 0.20);
            noise(0.05, 0.08, 700);
            break;

        // Player taking damage
        case "damage":
            tone(160, 35, 0.22, "sawtooth", 0.22);
            noise(0.12, 0.25, 650);
            break;

        // Gold collection
        case "coin":
            tone(880, 880, 0.09, "sine", 0.22);
            tone(1320, 1320, 0.14, "sine", 0.18, 0.07);
            break;

        // Item collection
        case "pickup":
            tone(523, 523, 0.12, "triangle", 0.20);
            tone(659, 659, 0.12, "triangle", 0.20, 0.08);
            tone(784, 784, 0.20, "triangle", 0.20, 0.16);
            break;

        // Healing
        case "heal":
            tone(330, 660, 0.25, "sine", 0.15);
            tone(440, 880, 0.30, "sine", 0.12, 0.10);
            tone(660, 1320, 0.30, "sine", 0.10, 0.20);
            break;

        // Magical ability
        case "ability":
            tone(100, 800, 0.30, "triangle", 0.30);
            tone(400, 1200, 0.25, "sine", 0.15);
            noise(0.25, 0.18, 2000);
            break;

        // Victory celebration
        case "victory":
            [523, 659, 784, 1047].forEach((note, i) => {
                tone(note, note, 0.25,
                    "triangle", 0.22, i * 0.12);
            });
            break;

        // Defeat
        case "defeat":
            tone(330, 220, 0.30, "triangle", 0.22);
            tone(220, 110, 0.40, "triangle", 0.20, 0.25);
            tone(110, 40, 0.50, "sine", 0.25, 0.55);
            break;

            // Open menu
case "menuOpen":
    tone(450, 650, 0.09, "sine", 0.18);
    tone(650, 900, 0.12, "triangle", 0.12, 0.06);
    break;

// Close menu
case "menuClose":
    tone(900, 650, 0.09, "sine", 0.18);
    tone(650, 450, 0.12, "triangle", 0.12, 0.06);
    break;

// Additional jumps
case "multiJump":
    tone(
        250 + player.jumpsUsed * 120,
        600 + player.jumpsUsed * 180,
        0.15, "sine", 0.20
    );
    noise(0.10, 0.12, 3000);
    break;

// Regular portal
case "portal":
    tone(220, 880, 0.35, "sine", 0.22);
    tone(440, 1320, 0.40, "triangle", 0.15, 0.08);
    noise(0.30, 0.10, 2500);
    break;

// Secret portal
case "secretPortal":
    tone(180, 90, 0.40, "sine", 0.25);
    tone(330, 990, 0.45, "triangle", 0.15, 0.10);
    tone(660, 440, 0.35, "sine", 0.12, 0.20);
    break;

// Treasure chest
case "chestOpen":
    noise(0.12, 0.18, 800);

    [523, 659, 784, 1047].forEach((note, i) => {
        tone(note, note, 0.18,
            "triangle", 0.20, 0.12 + i * 0.08);
    });
    break;

// Side quest completed
case "questComplete":
    [523, 659, 784, 659, 1047].forEach((note, i) => {
        tone(note, note, 0.30,
            "triangle", 0.20, i * 0.12);
    });
    break;

        default:
            tone(400, 200, 0.07, "sine", 0.12);
    }
}

function playMusicDrum(kind, delay = 0) {
    if (!gameMusic.context || !gameMusic.master || gameMusic.muted) return;

    const start = gameMusic.context.currentTime + delay;
    const oscillator = gameMusic.context.createOscillator();
    const gain = gameMusic.context.createGain();

    if (kind === "kick") {
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(150, start);
        oscillator.frequency.exponentialRampToValueAtTime(48, start + 0.12);
        gain.gain.setValueAtTime(0.28, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
    } else {
        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(kind === "snare" ? 140 : 260, start);
        gain.gain.setValueAtTime(kind === "snare" ? 0.055 : 0.035, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
    }

    oscillator.connect(gain);
    gain.connect(gameMusic.sfxMaster);

    activeMusicNotes.add(oscillator);

oscillator.onended = () => {
    activeMusicNotes.delete(oscillator);
};

    oscillator.start(start);
    oscillator.stop(start + 0.16);
}

function setMusicTrack(track) {
    if (gameMusic.timer) {
        clearInterval(gameMusic.timer);
        gameMusic.timer = null;
    }

    stopMusicNotes();
}

function applyMusicSettings() {
    if (gameMusic.context && gameMusic.master) {
        gameMusic.master.gain.setTargetAtTime(
            gameMusic.muted
                ? 0
                : 0.16 * (gameMusic.musicVolume / 100),
            gameMusic.context.currentTime,
            0.03
        );
    }

    if (gameMusic.timer) {
        const activeTrack = gameMusic.track;

        clearInterval(gameMusic.timer);
        gameMusic.timer = null;

        setMusicTrack(activeTrack);
    }
}

function setupSettingsControls() {
    const musicVolume = document.getElementById("music-volume");
    const musicVolumeValue = document.getElementById("music-volume-value");
    const musicSpeed = document.getElementById("music-speed");
    const musicSpeedValue = document.getElementById("music-speed-value");
    const sfxVolume = document.getElementById("sfx-volume");
    const sfxVolumeValue = document.getElementById("sfx-volume-value");
    const sfxToggle = document.getElementById("sfx-toggle");

    if (musicVolume) {
        musicVolume.value = gameMusic.musicVolume;
        if (musicVolumeValue) musicVolumeValue.textContent = `${gameMusic.musicVolume}%`;
        musicVolume.addEventListener("input", () => {
            gameMusic.musicVolume = Number(musicVolume.value);
            if (musicVolumeValue) musicVolumeValue.textContent = `${gameMusic.musicVolume}%`;
            localStorage.setItem("stickmanQuestMusicVolume", String(gameMusic.musicVolume));
            applyMusicSettings();
        });
    }

    if (musicSpeed) {
        musicSpeed.value = gameMusic.musicSpeed;
        if (musicSpeedValue) musicSpeedValue.textContent = `${gameMusic.musicSpeed}%`;
        musicSpeed.addEventListener("input", () => {
            gameMusic.musicSpeed = Number(musicSpeed.value);
            if (musicSpeedValue) musicSpeedValue.textContent = `${gameMusic.musicSpeed}%`;
            localStorage.setItem("stickmanQuestMusicSpeed", String(gameMusic.musicSpeed));
            applyMusicSettings();
        });
    }

    if (sfxVolume) {
        sfxVolume.value = gameMusic.sfxVolume;
        if (sfxVolumeValue) sfxVolumeValue.textContent = `${gameMusic.sfxVolume}%`;
        sfxVolume.addEventListener("input", () => {
            gameMusic.sfxVolume = Number(sfxVolume.value);
            if (sfxVolumeValue) sfxVolumeValue.textContent = `${gameMusic.sfxVolume}%`;
            localStorage.setItem("stickmanQuestSfxVolume", String(gameMusic.sfxVolume));
        });
    }

    if (sfxToggle) {
        sfxToggle.textContent = gameMusic.sfxEnabled ? "On" : "Off";
        sfxToggle.addEventListener("click", () => {
            gameMusic.sfxEnabled = !gameMusic.sfxEnabled;
            sfxToggle.textContent = gameMusic.sfxEnabled ? "On" : "Off";
            localStorage.setItem("stickmanQuestSfxEnabled", String(gameMusic.sfxEnabled));
        });
    }
}

function toggleGameMusic() {
    gameMusic.muted = !gameMusic.muted;
    localStorage.setItem("stickmanQuestMusicMuted", String(gameMusic.muted));

    if (gameMusic.context && gameMusic.master) {
        gameMusic.master.gain.setTargetAtTime(gameMusic.muted ? 0 : 0.16 * (gameMusic.musicVolume / 100), gameMusic.context.currentTime, 0.03);
    }

    const button = document.getElementById("music-toggle-btn");
    if (button) {
        button.textContent = gameMusic.muted ? "Music: Off" : "Music: On";
        button.classList.toggle("muted", gameMusic.muted);
    }
}


const keys = { left: false, right: false };

const heldJumpKeys = new Set();

let currentTutorialArrow = null;

const tutorial = {
    step: 0,
    startX: 40,
    jumped: false,
    attacked: false
};

let tutorialSkipped = false;

function isTutorialFinished() {
    return tutorialSkipped ||
        gameState.completedLevels.includes(1);
}

document.getElementById("skip-tutorial-btn")
    .addEventListener("click", () => {

        tutorialSkipped = true;

        player.hasPickedUpSword = true;
        swordPickup = null;

        tutorial.step = getPortalTutorialStep();

        setTutorialArrow(null);

        document.getElementById(
            "skip-tutorial-btn"
        ).hidden = true;

        updateGemTutorialMessage();
        updateHUD();
        saveGame();
    });

function isTutorialMovementLocked() {
    return (
        gameState.level === 1 &&
        !isTutorialFinished() &&
        tutorial.step >= 4 &&
        tutorial.step <= 8
    );
}

function performJump() {
    if (isTutorialMovementLocked()) return;
    if (
        gameState.isPaused ||
        gameState.gameOver ||
        player.jumpsUsed >= getUnlockedJumps()
    ) return;

    initGameMusic();
    playSoundEffect(
    player.jumpsUsed === 0 ? "jump" : "multiJump"
);

    player.vy = -player.jumpForce;
    player.jumpsUsed++;
    player.grounded = false;

    if (gameState.level === 1 && tutorial.step === 1) {
    tutorial.jumped = true;
}
}

const player = {
    character: "Knight",
    characterOwned: ["Knight"],

    x: 40, y: 400,
    width: 20, height: 46,
    vx: 0, vy: 0,

    speed: 1.5,
    jumpForce: 9,
    grounded: false,
    jumpsUsed: 0,
    maxJumps: 1,

    hp: 100,
    maxHp: 100,
    bodyUpgradeLevel: 0,
    damage: 25,
    swordUpgradeLevel: 0,

    hasBow: false,
    hasPickedUpSword: false,
    equippedWeapon: "melee",

    facing: "right",
    animCycle: 0,

    isAttacking: false,
    attackTimer: 0,
    shootCooldown: 0,

    abilityCooldown: 0,
    abilityActive: 0,
    shieldActive: false,
    isCrouching: false,
    crouchProgress: 0,
    isDashing: false,

    invulnerability: 0,

    
    hasHoverBoots: false,
    isHovering: false,
    hoverFuel: 100,
    maxHoverFuel: 100,
    damageFlashTimer: 0,
    landingTimer: 0

};

// ============================================
// CHARACTER INFORMATION
// ============================================

const characterShop = {
    Knight: {
        price: 0,
        speed: 0.8,
        damage: 25,
        maxHp: 100,
        description: "A warrior wearing silver armor and a cape.",
        ability: "Shield Bash: Blocks incoming damage temporarily.",
        body: "#2677cc",
        head: "#dddddd",
        accent: "#ffcc00"
    },

    Rogue: {
        price: 100,
        speed: 1.1,
        damage: 35,
        maxHp: 100,
        description: "A mysterious assassin wearing a dark hood and red scarf.",
        ability: "Shadow Dash: Dashes quickly through enemies.",
        body: "#222222",
        head: "#991111",
        accent: "#ff3333"
    },

    Archer: {
        price: 225,
        speed: 1.0,
        damage: 38,
        maxHp: 105,
        description: "A skilled ranger wearing layered leather armor with a longbow and quiver.",
        ability: "Rapid Shot: Fires three powerful arrows in quick succession.",
        body: "#70462d",
        head: "#bd9271",
        accent: "#d8b56a"
    },

    Mage: {
        price: 175,
        speed: 0.8,
        damage: 45,
        maxHp: 110,
        description: "A powerful wizard wearing purple robes and carrying a magical staff.",
        ability: "Arcane Blast: Fires a powerful magical projectile.",
        body: "#7722cc",
        head: "#bb99ff",
        accent: "#00ccff"
    },

    Robot: {
        price: 250,
        speed: 0.6,
        damage: 35,
        maxHp: 200,
        description: "A heavily armored machine built to survive dangerous battles.",
        ability: "Repair Mode: Restores health and activates a protective shield.",
        body: "#888888",
        head: "#cccccc",
        accent: "#00ffff"
    },

    "Shadow Ninja": {
        price: 400,
        speed: 1.2,
        damage: 60,
        maxHp: 130,
        description: "A legendary ninja surrounded by mysterious purple energy.",
        ability: "Shadow Clone: Damages nearby enemies with shadow attacks.",
        body: "#171020",
        head: "#440088",
        accent: "#cc00ff"
    },

    Doctor: {
        price: 325,
        speed: 0.85,
        damage: 30,
        maxHp: 120,
        description: "A medical specialist in a white coat who can recover in the heat of battle.",
        ability: "Medical Pulse: Restores 40 HP and grants a temporary shield.",
        body: "#e8edf2",
        head: "#d8c3ac",
        accent: "#39d98a"
    }
};

// ============================================
// WORLD OBJECTS
// ============================================

let platforms = [];
let movingPlatforms = [];
let spikes = [];
let monsters = [];
let arrows = [];
let hazards = [];
let specialObstacles = [];
let lasers = [];
let crushers = [];

let boss = null;
let swordPickup = null;

const portal = {
    x: 730, y: 470,
    width: 45, height: 70
};

let checkpoint = null;

// ============================================
// HELPER FUNCTIONS
// ============================================

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function getPlayerHitbox() {
    const reduced =
        player.isCrouching ||
        player.shieldActive ||
        player.abilityActive > 0;

    const height = player.height * (reduced ? 0.7 : 1);

    return {
        x: player.x,
        y: player.y + player.height - height,
        width: player.width,
        height: height
    };
}

function checkOverlap(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function getCharacter() {
    return characterShop[player.character] || characterShop.Knight;
}

// ============================================
// PART 2/10 - SAVING AND SHOP
// ============================================

function saveGame() {
    const data = {
        level: gameState.level,
        openedChests: { ...gameState.openedChests },
        chestAssignments: { ...gameState.chestAssignments },
        completedSecretQuests: {
    ...gameState.completedSecretQuests
},
        highestUnlockedLevel: gameState.highestUnlockedLevel,
        completedLevels: [...gameState.completedLevels],
        claimedWorldQuests: {
    ...gameState.claimedWorldQuests
},
        enemyKills: { ...gameState.enemyKills },
        gold: gameState.gold,
        gems: gameState.gems,
        abilityUpgrades: { ...gameState.abilityUpgrades },
        gemOwned: { ...gameState.gemOwned },
        equippedCosmetics: {
    ...gameState.equippedCosmetics
},
        gemBoosts: { ...gameState.gemBoosts },
        indexDiscovered: { ...gameState.indexDiscovered },
        indexClaimed: { ...gameState.indexClaimed },
        defeatedInLevel: [...gameState.defeatedInLevel],
        finalCutsceneShown: gameState.finalCutsceneShown,

        player: {
            character: player.character,
            characterOwned: [...player.characterOwned],
            speed: player.speed,
            damage: player.damage,
            swordUpgradeLevel: player.swordUpgradeLevel,
            hp: player.hp,
            maxHp: player.maxHp,
            bodyUpgradeLevel: player.bodyUpgradeLevel,
            maxJumps: player.maxJumps,
            hasBow: player.hasBow,
            hasPickedUpSword: player.hasPickedUpSword,
            equippedWeapon: player.equippedWeapon
        },
        equippedSword: gameState.equippedSword,
        equippedBow: gameState.equippedBow,
    };

    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
        console.warn("Could not save game:", e);
    }
}

function loadSavedGame() {

    

    try {
        const saved = localStorage.getItem(SAVE_KEY);

        if (!saved) return;

        const data = JSON.parse(saved);

        if (!data || typeof data !== "object") return;

        gameState.level = clamp(data.level || 1, 1, 250);
        gameState.highestUnlockedLevel = clamp(
    Math.max(
        gameState.level,
        data.highestUnlockedLevel || 1
    ),
    1,
    250
);

gameState.completedLevels = Array.isArray(data.completedLevels)
    ? [...new Set(data.completedLevels)]
    : Array.from(
        { length: gameState.highestUnlockedLevel - 1 },
        (_, i) => i + 1
    );
        gameState.gold = data.gold ?? 200;
        gameState.gems = data.gems ?? 0;
        gameState.enemyKills = data.enemyKills || {};
        gameState.abilityUpgrades = data.abilityUpgrades || {};
        gameState.openedChests = data.openedChests || {};
        gameState.chestAssignments = data.chestAssignments || {};
        gameState.completedSecretQuests =
    data.completedSecretQuests || {};
        gameState.claimedWorldQuests =
    data.claimedWorldQuests || {};
        gameState.gemOwned = data.gemOwned && typeof data.gemOwned === "object"
            ? { ...data.gemOwned }
            : {};
            gameState.equippedCosmetics = {
    back: null,
    aura: null,
    head: null,
    trail: null
};

// Restore equipped cosmetics from save
if (
    data.equippedCosmetics &&
    typeof data.equippedCosmetics === "object"
) {

    for (const slot of Object.keys(
        gameState.equippedCosmetics
    )) {

        const id = data.equippedCosmetics[slot];

        if (
            typeof id === "string" &&
            gameState.gemOwned[id] &&
            getCosmeticSlot(id) === slot
        ) {
            gameState.equippedCosmetics[slot] = id;
        }
    }

} else {

    // Support older saved games
    for (const item of gemShopItems) {

        if (
            item.type === "Cosmetic" &&
            gameState.gemOwned[item.id]
        ) {

            const slot = getCosmeticSlot(item.id);

            if (slot) {
                gameState.equippedCosmetics[slot] = item.id;
            }
        }
    }
}

        gameState.gemBoosts = data.gemBoosts && typeof data.gemBoosts === "object"
            ? { ...gameState.gemBoosts, ...data.gemBoosts }
            : gameState.gemBoosts;
        gameState.indexDiscovered = data.indexDiscovered && typeof data.indexDiscovered === "object"
            ? { ...data.indexDiscovered }
            : {};
        gameState.indexClaimed = data.indexClaimed && typeof data.indexClaimed === "object"
            ? { ...data.indexClaimed }
            : {};
        gameState.finalCutsceneShown = data.finalCutsceneShown === true;
        gameState.defeatedInLevel = Array.isArray(data.defeatedInLevel)
            ? [...new Set(data.defeatedInLevel)]
            : [];

        const p = data.player;

        if (!p) return;

        player.characterOwned = Array.isArray(p.characterOwned)
            ? [...new Set(["Knight", ...p.characterOwned.filter(
                name => characterShop[name]
            )])]
            : ["Knight"];

        player.character = player.characterOwned.includes(p.character)
            ? p.character
            : "Knight";

        player.speed = characterShop[player.character].speed;

        player.damage = p.damage ?? 25;
        player.swordUpgradeLevel = clamp(
    Math.floor(Number(p.swordUpgradeLevel) || 0),
    0,
    MAX_SWORD_UPGRADES
);
        player.hp = p.hp ?? 100;
        player.maxHp = p.maxHp ?? 100;

        player.bodyUpgradeLevel = clamp(
    Math.floor(Number(p.bodyUpgradeLevel) || 0),
    0,
    MAX_BODY_UPGRADES
);

        const previousJumps = Math.max(
    Number(p.maxJumps) || 1,
    gameState.gemOwned["gem-jump-1"] ? 4 : 1,
    gameState.gemOwned["gem-jump-2"] ? 5 : 1
);

if (previousJumps >= 3) {
    gameState.gemOwned["gem-double-jump"] = true;
    gameState.gemOwned["gem-triple-jump"] = true;
}

if (previousJumps >= 4) {
    gameState.gemOwned["gem-jump-1"] = true;
}

if (previousJumps >= 5) {
    gameState.gemOwned["gem-jump-2"] = true;
}

gameState.equippedSword =
    data.equippedSword ||
    (gameState.gemOwned["gem-sword-2"]
        ? "gem-sword-2"
        : gameState.gemOwned["gem-sword-1"]
            ? "gem-sword-1"
            : "gem-sword-0");

            gameState.equippedBow =
    data.equippedBow || "gem-bow-variant-0";

player.maxJumps = getUnlockedJumps();

        player.hasBow = p.hasBow === true;

        player.hasPickedUpSword =
            p.hasPickedUpSword === true;

        player.equippedWeapon =
            player.hasBow && p.equippedWeapon === "bow"
                ? "bow"
                : "melee";

        
        player.hasHoverBoots = p.hasHoverBoots === true;

        player.maxHoverFuel = 100;

        player.hoverFuel = clamp(
            p.hoverFuel ?? 100,
            0,
            player.maxHoverFuel
        );

        player.isHovering = false;


    } catch (e) {
        console.warn("Save could not be loaded:", e);
    }
}

function getDamageReduction() {
    let reduction = 0;

    if (gameState.gemOwned["gem-armor-1"])
        reduction += 0.05;

    if (gameState.gemOwned["gem-armor-2"])
        reduction += 0.10;

    return reduction;
}

function getDiscountedPrice(price) {
    let discount = 0;

    if (gameState.gemOwned["gem-bargain-1"])
        discount += 0.10;

    if (gameState.gemOwned["gem-bargain-2"])
        discount += 0.15;

    return Math.ceil(price * (1 - discount));
}

function getGoldReward(amount, fromEnemy = false) {
    let multiplier = 1;

    if (fromEnemy) {
        if (gameState.gemOwned["gem-gold-1"])
            multiplier += 0.15;

        if (gameState.gemOwned["gem-gold-2"])
            multiplier += 0.25;
    }

    if (gameState.gemOwned["gem-legend-2"])
        multiplier += 0.50;

    return Math.round(amount * multiplier);
}

function getGemReward(amount, fromDiscovery = false) {
    if (
        fromDiscovery &&
        gameState.gemOwned["gem-index-1"]
    ) {
        amount += 1;
    }

    if (gameState.gemOwned["gem-legend-2"])
        amount *= 1.5;

    return Math.round(amount);
}

function purchaseItem(price, callback) {
    price = getDiscountedPrice(price);
    if (gameState.gold < price) {
        alert("Not enough gold!");
        return false;
    }

    gameState.gold -= price;
    callback();

    updateHUD();
    updateShopButtons();
    saveGame();

    return true;
}


function equipCharacter(name) {
    const c = characterShop[name];

    if (!c || !player.characterOwned.includes(name)) return;

    // Keep all health upgrades when changing characters.
    const oldBaseMaxHp =
        characterShop[player.character]?.maxHp ?? 100;

    const healthUpgradeBonus = Math.max(
        0,
        player.maxHp - oldBaseMaxHp
    );

    // Remember current health before switching.
    const currentHp = player.hp;
// Preserve all accumulated damage upgrades.
const oldBaseDamage =
    characterShop[player.character]?.damage ?? 25;

const damageUpgradeBonus = Math.max(
    0,
    player.damage - oldBaseDamage
);

// Equip the new character.
player.character = name;
player.speed = c.speed;

// Apply the new base damage plus all existing upgrades.
player.damage = c.damage + damageUpgradeBonus;

    // Apply the new character's base health PLUS upgrades.
    player.maxHp = c.maxHp + healthUpgradeBonus;

    // Preserve current health without exceeding the new maximum.
    player.hp = Math.min(currentHp, player.maxHp);

    updateHUD();
    updateShopButtons();
    updateCharacterDescription();
    saveGame();
}


const characterUnlockLevels = {
    "Knight": 0,
    "Rogue": 50,
    "Archer": 100,
    "Mage": 150,
    "Robot": 200,
    "Shadow Ninja": 250,
    "Doctor": 250
};

function unlockCharacters() {
    if (!player.characterOwned.includes("Knight")) {
        player.characterOwned.push("Knight");
    }
}

function purchaseCharacter(name) {
    unlockCharacters();

    if (!player.characterOwned.includes(name)) return;

    equipCharacter(name);
    updateShopButtons();
    updateHUD();
    saveGame();
}

// Hover Boots
document.getElementById("buy-hoverboots")?.addEventListener("click", () => {

    if (player.hasHoverBoots) {
        updateShopButtons();
        return;
    }

    purchaseItem(150, () => {
        player.hasHoverBoots = true;
    });

});

// Character selection buttons
[
    ["equip-knight", "Knight"],
    ["buy-rogue", "Rogue"],
    ["buy-archer-character", "Archer"],
    ["buy-mage", "Mage"],
    ["buy-robot", "Robot"],
    ["buy-shadow", "Shadow Ninja"],
    ["buy-doctor", "Doctor"]
].forEach(([id, name]) => {
    document.getElementById(id)?.addEventListener("click", () => {
        purchaseCharacter(name);
    });
});

// Heal
document.getElementById("buy-heal")?.addEventListener("click", () => {

    const healCost = Math.max(
        0, Math.ceil(player.maxHp - player.hp)
    );

    if (healCost === 0) return;
    if (gameState.gold < getDiscountedPrice(healCost)) return;

    purchaseItem(healCost, () => {
        initGameMusic();
        playSoundEffect("heal");
        player.hp = player.maxHp;
    });
});

// "Stronger Attack" Upgrade

const MAX_SWORD_UPGRADES = 30;

const swordUpgradePrices = [
    30, 50, 75, 100, 150,
    200, 300, 400, 500, 750,
    1000, 1250, 1500, 1750, 2000,
    2500, 3000, 3500, 4000, 4500,
    5000, 5500, 6000, 6500, 7000,
    7500, 8000, 8500, 9000, 10000
];

document.getElementById("buy-damage")?.addEventListener("click", () => {

    if (player.swordUpgradeLevel >= MAX_SWORD_UPGRADES) {
        updateShopButtons();
        return;
    }

    const price = swordUpgradePrices[player.swordUpgradeLevel];

    purchaseItem(price, () => {
        player.swordUpgradeLevel++;
        player.damage += 15;
    });
});

// Stronger Body upgrade

const MAX_BODY_UPGRADES = 30;

const bodyUpgradePrices = [
    40, 60, 90, 125, 175,
    250, 350, 450, 600, 800,
    1000, 1250, 1500, 1750, 2000,
    2500, 3000, 3500, 4000, 4500,
    5000, 5500, 6000, 6500, 7000,
    7500, 8000, 8500, 9000, 10000
];

document.getElementById("buy-maxhp")?.addEventListener("click", () => {

    if (player.bodyUpgradeLevel >= MAX_BODY_UPGRADES) {
        updateShopButtons();
        return;
    }

    const price = bodyUpgradePrices[player.bodyUpgradeLevel];

    purchaseItem(price, () => {
        player.bodyUpgradeLevel++;
        player.maxHp += 25;
        player.hp += 25;
    });
});

// ============================================
// JUMP PROGRESSION SYSTEM
// ============================================

function getUnlockedJumps() {

    const owned = gameState.gemOwned;

    if (!owned["gem-double-jump"]) return 1;
    if (!owned["gem-triple-jump"]) return 2;
    if (!owned["gem-jump-1"]) return 3;
    if (!owned["gem-jump-2"]) return 4;

    return 5;
}

function getJumpRequirement(id) {

    const jumps = getUnlockedJumps();

    if (id === "gem-triple-jump" && jumps < 2) {
        return "Requires Double Jump";
    }

    if (id === "gem-jump-1" && jumps < 3) {
        return "Requires Triple Jump";
    }

    if (id === "gem-jump-2" && jumps < 4) {
        return "Requires Quadruple Jump";
    }

    return "";
}


// Bow
document.getElementById("buy-archer")?.addEventListener("click", () => {

    if (player.hasBow) {
        updateShopButtons();
        return;
    }

    purchaseItem(300, () => {
        player.hasBow = true;
        player.equippedWeapon = "bow";
    });
});

// ============================================
// SHOP DISPLAY
// ============================================

function getAbilityUpgradeLevel(name = player.character) {
    return clamp(
        Math.floor(Number(gameState.abilityUpgrades[name]) || 0),
        0,
        10
    );
}

function updateAbilityUpgradeButtons() {
    const characters = [
        ["equip-knight", "Knight"],
        ["buy-rogue", "Rogue"],
        ["buy-archer-character", "Archer"],
        ["buy-mage", "Mage"],
        ["buy-robot", "Robot"],
        ["buy-shadow", "Shadow Ninja"],
        ["buy-doctor", "Doctor"]
    ];

    characters.forEach(([id, name]) => {
        const equipButton = document.getElementById(id);
        if (!equipButton) return;

        let button = document.getElementById(id + "-ability");

        if (!button) {
            button = document.createElement("button");
            button.id = id + "-ability";
            button.type = "button";

            button.style.background = "#9144df";
            button.style.color = "#ffffff";
            button.style.margin = "5px";
            button.style.padding = "8px";
            button.style.borderRadius = "6px";
            button.style.whiteSpace = "normal";

            equipButton.after(button);

            button.addEventListener("click", () => {
                const level = getAbilityUpgradeLevel(name);
                const cost = level + 1;

                if (!player.characterOwned.includes(name)) return;
                if (level >= 10) return;
                if (gameState.gems < cost) return;

                gameState.gems -= cost;
                gameState.abilityUpgrades[name] = level + 1;

                updateHUD();
                updateShopButtons();
                updateCharacterDescription();
                saveGame();

                playSoundEffect("pickup");
            });
        }

        const level = getAbilityUpgradeLevel(name);
        const owned = player.characterOwned.includes(name);

        button.disabled =
            !owned ||
            level >= 10 ||
            gameState.gems < level + 1;

        button.style.opacity = button.disabled ? "0.5" : "1";

        button.textContent = !owned
            ? "Ability Locked"
            : level >= 10
                ? "Ability MAX (10/10)"
                : `Upgrade Ability (${level + 1} Gems) - ${level}/10`;
    });
}

function updateCharacterAbilityStats() {
    const panel = document.getElementById(
        "character-ability-stats"
    );

    if (!panel) return;

    const level = getAbilityUpgradeLevel();

    const cooldown = Math.max(
        60,
        300 - (
            gameState.gemBoosts?.abilityCooldownReduction || 0
        )
    );

    const seconds = frames =>
        (frames / 60).toFixed(2) + "s";

    const damage = multiplier =>
        Math.ceil(
            player.damage *
            multiplier *
            getDifficulty().playerDamage
        );

    let stats = [];

    switch (player.character) {

        case "Knight":
            stats = [
                ["Damage Protection", "100%"],
                ["Damage Bonus", "+10%"],
                ["Speed Bonus", "+15%"],
                ["Shield Duration", seconds(120 + level * 6)]
            ];
            break;

        case "Rogue":
            stats = [
                ["Dash Speed", "16"],
                ["Dash Duration", seconds(15 + level)]
            ];
            break;

        case "Archer":
            stats = [
                ["Arrows Fired", "3"],
                ["Damage Per Arrow",
                    damage(1.25 * (1 + level * 0.04))],
                ["Total Potential Damage",
                    damage(1.25 * (1 + level * 0.04)) * 3]
            ];
            break;

        case "Mage":
            stats = [
                ["Magic Damage",
                    damage(3 * (1 + level * 0.05))],
                ["Projectile Speed", "15"]
            ];
            break;

        case "Robot":
            stats = [
                ["Health Restored", 50 + level * 2],
                ["Damage Protection", "100%"],
                ["Shield Duration", seconds(120)]
            ];
            break;

        case "Shadow Ninja":
            stats = [
                ["Ability Damage",
                    damage(2 * (1 + level * 0.05))],
                ["Attack Range", "160px horizontally"],
                ["Dash Speed", "18"],
                ["Dash Duration", seconds(15)]
            ];
            break;

        case "Doctor":
            stats = [
                ["Health Restored", 40 + level * 2],
                ["Damage Protection", "100%"],
                ["Shield Duration", seconds(180)]
            ];
            break;
    }

    stats.push(["Cooldown", seconds(cooldown)]);

    panel.innerHTML = `
        <h4>ABILITY STATS — LVL ${level}/10</h4>

        ${stats.map(([label, value]) => `
            <div class="ability-stat-row">
                <span>${label}</span>
                <strong>${value}</strong>
            </div>
        `).join("")}
    `;
}

function updateCharacterDescription() {
    const c = getCharacter();
    const preview = document.getElementById("character-preview");

const heroIcons = {
    "Knight": "⚔️",
    "Rogue": "🗡️",
    "Archer": "🏹",
    "Mage": "🧙",
    "Robot": "🤖",
    "Shadow Ninja": "🥷",
    "Doctor": "🩺"
};

if (preview) {
    preview.textContent = heroIcons[player.character] || "⚔️";
    preview.style.color = c.body;
}

    const name = document.getElementById("character-name");
    const info = document.getElementById("character-info");
    const ability = document.getElementById("character-ability");

    if (name) name.textContent = player.character;
    if (info) info.textContent = c.description;
    if (ability) {
    ability.textContent =
        c.ability +
        ` | Ability Level: ${getAbilityUpgradeLevel()}/10`;
}
updateCharacterAbilityStats();
}

const gemShopItems = [
    { id: "gem-swift-1", name: "Swift Boots I", price: 4, type: "Movement", description: "+8% movement speed", effect: "speed" },
    { id: "gem-swift-2", name: "Swift Boots II", price: 8, type: "Movement", description: "+12% movement speed", effect: "speedLarge" },
    { id: "gem-hover-1", name: "Hover Core", price: 10, type: "Movement", description: "+25 hover fuel", effect: "hoverFuel" },
    { id: "gem-double-jump", name: "Double Jump", price: 15, type: "Movement", description: "Unlocks two consecutive jumps", effect: "jumpUpgrade" },
{
    id: "gem-triple-jump",
    name: "Triple Jump",
    price: 25,
    type: "Movement",
    description: "Unlocks three jumps. Requires Double Jump.",
    effect: "jumpUpgrade"
},
{
    id: "gem-jump-1",
    name: "Quadruple Jump",
    price: 50,
    type: "Movement",
    description: "Unlocks four jumps. Requires Triple Jump.",
    effect: "jumpUpgrade"
},
{
    id: "gem-jump-2",
    name: "Quintuple Jump",
    price: 75,
    type: "Movement",
    description: "Unlocks five jumps. Requires Quadruple Jump.",
    effect: "jumpUpgrade"
},
    { id: "gem-arc-1", name: "Ability Surge I", price: 5, type: "Ability", description: "Reduce ability cooldown by 60 frames", effect: "abilityCooldown" },
    { id: "gem-arc-2", name: "Ability Surge II", price: 10, type: "Ability", description: "Reduce ability cooldown by 90 frames", effect: "abilityCooldownLarge" },
    { id: "gem-bargain-1", name: "Merchant's Favor", price: 12, type: "Utility", description: "Lower future shop prices by 10%", effect: "shopDiscount" },
    { id: "gem-bargain-2", name: "Merchant's Blessing", price: 20, type: "Utility", description: "Lower future shop prices by 15%", effect: "shopDiscountLarge" },
    { id: "gem-shield-1", name: "Starlight Barrier", price: 9, type: "Defense", description: "+45 frames of shield duration", effect: "shieldDuration" },
    { id: "gem-armor-1", name: "Crimson Plate", price: 14, type: "Defense", description: "Reduce incoming damage by 5%", effect: "damageReduction" },
    { id: "gem-armor-2", name: "Void Plate", price: 22, type: "Defense", description: "Reduce incoming damage by 10%", effect: "damageReductionLarge" },
    { id: "gem-gold-1", name: "Golden Touch", price: 8, type: "Utility", description: "+15% gold from enemies", effect: "goldBoost" },
    { id: "gem-gold-2", name: "Treasure Sense", price: 14, type: "Utility", description: "+25% gold from enemies", effect: "goldBoostLarge" },
    { id: "gem-index-1", name: "Index Amplifier", price: 7, type: "Utility", description: "+1 gem from every Index claim", effect: "indexGemBonus" },
    { id: "gem-bow-1", name: "Quiver Expansion", price: 6, type: "Combat", description: "Arrows deal 10 more damage", effect: "bowDamage" },
    { id: "gem-bow-2", name: "Piercing Arrows", price: 13, type: "Combat", description: "Arrows pierce one extra enemy", effect: "bowPiercing" },
    { id: "gem-sword-0", name: "Iron Sword", price: 0, type: "Sword", description: "Standard sword", color: "#e5edf2", damage: 1, range: 1 },
    { id: "gem-sword-1", name: "Swordfire", price: 8, type: "Sword", description: "Fiery attack trail", color: "#ff6622", damage: 1, range: 1 },
    { id: "gem-sword-2", name: "Moon Blade", price: 16, type: "Sword", description: "+20% attack range", color: "#99bbff", damage: 1, range: 1.2 },
    { id: "gem-sword-3", name: "Frostblade", price: 25, type: "Sword", description: "+20% sword damage", color: "#55eeff", damage: 1.2, range: 1 },
    { id: "gem-sword-4", name: "Thunderblade", price: 40, type: "Sword", description: "+35% sword damage", color: "#ffdd22", damage: 1.35, range: 1 },
    { id: "gem-sword-5", name: "Void Reaper", price: 60, type: "Sword", description: "+50% sword damage", color: "#bb44ff", damage: 1.5, range: 1 },
    { id: "gem-rapid-strikes", name: "Rapid Strikes", price: 50, type: "Combat", description: "Permanently reduces sword and bow attack cooldowns by 50%", effect: "attackCooldown" },
    { id: "gem-bow-variant-0", name: "Wooden Bow", price: 0, type: "Bow", description: "Standard arrows", color: "#b98550", damage: 1 },
    { id: "gem-bow-variant-1", name: "Flame Bow", price: 8, type: "Bow", description: "+10% arrow damage", color: "#ff6622", damage: 1.1 },
    { id: "gem-bow-variant-2", name: "Frost Bow", price: 16, type: "Bow", description: "+20% arrow damage", color: "#55eeff", damage: 1.2 },
    { id: "gem-bow-variant-3", name: "Thunder Bow", price: 25, type: "Bow", description: "+30% arrow damage", color: "#ffdd22", damage: 1.3 },
    { id: "gem-bow-variant-4", name: "Crystal Bow", price: 40, type: "Bow", description: "+40% arrow damage", color: "#ff88ee", damage: 1.4 },
    { id: "gem-bow-variant-5", name: "Shadow Bow", price: 60, type: "Bow", description: "+50% arrow damage", color: "#bb44ff", damage: 1.5 },
    { id: "gem-aura-1", name: "Azure Aura", price: 4, type: "Cosmetic", description: "Adds an azure aura to your character", effect: "auraBlue" },
    { id: "gem-aura-2", name: "Crimson Aura", price: 4, type: "Cosmetic", description: "Adds a crimson aura to your character", effect: "auraRed" },
    { id: "gem-aura-3", name: "Golden Aura", price: 6, type: "Cosmetic", description: "Adds a golden aura to your character", effect: "auraGold" },
    { id: "gem-trail-1", name: "Shadow Trail", price: 7, type: "Cosmetic", description: "Adds a shadow trail while moving", effect: "trailShadow" },
    { id: "gem-trail-2", name: "Star Trail", price: 9, type: "Cosmetic", description: "Adds a star trail while moving", effect: "trailStars" },
    { id: "gem-crown-1", name: "Gem Crown", price: 18, type: "Cosmetic", description: "Adds a royal crown to your character", effect: "crown" },
    { id: "gem-wings-1", name: "Celestial Wings", price: 24, type: "Cosmetic", description: "Adds celestial wings to your character", effect: "wings" },
    { id: "gem-legend-1", name: "Legendary Banner", price: 30, type: "Cosmetic", description: "Adds a legend banner behind you", effect: "banner" },
    { id: "gem-legend-2", name: "Endless Fortune", price: 40, type: "Ultimate", description: "description: +50% gold and gem rewards", effect: "fortune" }
];

function getEquippedSword() {
    const id = gameState.equippedSword;

    return gemShopItems.find(item =>
        item.type === "Sword" &&
        item.id === id &&
        gameState.gemOwned[id]
    ) || gemShopItems.find(item =>
        item.id === "gem-sword-0"
    );
}

function equipSword(id) {
    const sword = gemShopItems.find(item =>
        item.id === id && item.type === "Sword"
    );

    if (!sword) return;

    if (id !== "gem-sword-0" &&
        !gameState.gemOwned[id]) {

        if (gameState.gems < sword.price) return;

        gameState.gems -= sword.price;
        gameState.gemOwned[id] = true;
    }

    gameState.equippedSword = id;

    playSoundEffect("coin");
    updateHUD();
    renderGemShop();
    saveGame();
}

function getBowDesign(bow) {
    const designs = [
        "M0 -16 Q26 0 0 16",
        "M-2 -18 L9 -12 L6 -17 L17 -7 L20 0 L17 7 L6 17 L9 12 L-2 18",
        "M-2 -18 L9 -13 L6 -9 L17 -5 L20 0 L17 5 L6 9 L9 13 L-2 18",
        "M-3 -18 L15 -9 L8 -7 L21 0 L8 7 L15 9 L-3 18",
        "M-2 -18 L12 -12 L20 0 L12 12 L-2 18",
        "M-4 -18 Q15 -19 8 -9 Q29 -5 19 0 Q29 5 8 9 Q15 19 -4 18"
    ];

    const index = Number(bow.id.split("-").pop());

    return designs[index] || designs[0];
}

function drawEquippedBow(bow) {
    const design = new Path2D(getBowDesign(bow));

    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Bowstring
    ctx.strokeStyle = "#d8d5c4";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(-5, 0);
    ctx.lineTo(0, 17);
    ctx.stroke();

    // Dark outline
    ctx.strokeStyle = "#17151d";
    ctx.lineWidth = 6;
    ctx.stroke(design);

    // Bow material
    ctx.strokeStyle = bow.color;
    ctx.lineWidth = 4;
    ctx.stroke(design);

    // Highlight
    ctx.strokeStyle = "#ffffff";
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.stroke(design);
    ctx.globalAlpha = 1;

    // Arrow
    ctx.strokeStyle = bow.color;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(25, 0);
    ctx.stroke();

    ctx.fillStyle = bow.color;

    ctx.beginPath();
    ctx.moveTo(28, 0);
    ctx.lineTo(21, -4);
    ctx.lineTo(21, 4);
    ctx.closePath();
    ctx.fill();
}

function getEquippedBow() {
    return gemShopItems.find(item =>
        item.type === "Bow" &&
        item.id === gameState.equippedBow &&
        (item.price === 0 || gameState.gemOwned[item.id])
    ) || gemShopItems.find(item =>
        item.id === "gem-bow-variant-0"
    );
}

function equipBow(id) {
    const bow = gemShopItems.find(item =>
        item.id === id && item.type === "Bow"
    );

    if (!bow) return;

    if (bow.price > 0 && !gameState.gemOwned[id]) {
        if (gameState.gems < bow.price) return;

        gameState.gems -= bow.price;
        gameState.gemOwned[id] = true;
    }

    gameState.equippedBow = id;

    playSoundEffect("coin");
    updateHUD();
    renderGemShop();
    saveGame();
}

function applyGemEffect(effect) {
    if (effect === "maxHp") { player.maxHp += 25; player.hp += 25; gameState.gemBoosts.maxHp += 25; }
    else if (effect === "maxHpLarge") { player.maxHp += 50; player.hp += 50; gameState.gemBoosts.maxHp += 50; }
    else if (effect === "damage") { player.damage += 10; gameState.gemBoosts.damage += 10; }
    else if (effect === "damageLarge") { player.damage += 15; gameState.gemBoosts.damage += 15; }
    else if (effect === "damageHuge") { player.damage += 25; gameState.gemBoosts.damage += 25; }
    else if (effect === "speed") { player.speed *= 1.08; gameState.gemBoosts.speed += 8; }
    else if (effect === "speedLarge") { player.speed *= 1.12; gameState.gemBoosts.speed += 12; }
    else if (effect === "hoverFuel") { player.maxHoverFuel += 25; player.hoverFuel = player.maxHoverFuel; }
    else if (effect === "jumpUpgrade") {
    player.maxJumps = getUnlockedJumps();
}
    else if (effect === "abilityCooldown") { gameState.gemBoosts.abilityCooldownReduction += 60; }
    else if (effect === "abilityCooldownLarge") { gameState.gemBoosts.abilityCooldownReduction += 90; }
    else if (effect === "shopDiscount") { gameState.gemBoosts.shopDiscount += 10; }
    else if (effect === "shopDiscountLarge") { gameState.gemBoosts.shopDiscount += 15; }
}

// =====================================
// COSMETIC EQUIPMENT SYSTEM
// =====================================

function getCosmeticSlot(id) {

    if (id.startsWith("gem-aura-")) {
        return "aura";
    }

    if (
        id.startsWith("gem-wings-") ||
        id === "gem-legend-1"
    ) {
        return "back";
    }

    if (id.startsWith("gem-crown-")) {
        return "head";
    }

    if (id.startsWith("gem-trail-")) {
        return "trail";
    }

    return null;
}

function isCosmeticEquipped(id) {

    const slot = getCosmeticSlot(id);

    return Boolean(
        slot &&
        gameState.gemOwned[id] &&
        gameState.equippedCosmetics[slot] === id
    );
}

function toggleCosmetic(id) {

    const slot = getCosmeticSlot(id);

    if (!slot || !gameState.gemOwned[id]) return;

    if (isCosmeticEquipped(id)) {

        // Unequip current cosmetic
        gameState.equippedCosmetics[slot] = null;

    } else {

        // Replace previous cosmetic in this slot
        gameState.equippedCosmetics[slot] = id;
    }

    renderGemShop();
    saveGame();
}

function purchaseGemItem(id) {

    const item = gemShopItems.find(
        entry => entry.id === id
    );

    if (!item) return;

    if (item.type === "Sword") {
    equipSword(id);
    return;
}

    if (item.type === "Bow") {
    equipBow(id);
    return;
}

    // Already purchased cosmetics can be switched
    if (gameState.gemOwned[id]) {

        if (item.type === "Cosmetic") {
            toggleCosmetic(id);
        }

        return;
    }

    if (getJumpRequirement(id)) return;

if (gameState.gems < item.price) return;

    gameState.gems -= item.price;
    gameState.gemOwned[id] = true;

    if (item.type === "Cosmetic") {

        // Automatically equip newly purchased cosmetic
        const slot = getCosmeticSlot(id);

        if (slot) {
            gameState.equippedCosmetics[slot] = id;
        }

    } else {

        // Permanent upgrades remain active
        applyGemEffect(item.effect);
    }

    initGameMusic();
    playSoundEffect("coin");

    updateHUD();
    renderGemShop();
    saveGame();
}

document.querySelectorAll(
    "#gem-shop-navigation button"
).forEach(button => {
    button.addEventListener("click", () => {
        const section = document.querySelector(
            "#gem-shop-list ." + button.dataset.section
        );

        if (section) {
            section.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    });
});

function renderGemShop() {
    const list = document.getElementById("gem-shop-list");

    if (!list) return;

    const sections = [
    {
        title: "⚡ Permanent Upgrades",
        className: "upgrades-section",
        items: gemShopItems.filter(item =>
            item.type !== "Cosmetic" &&
            item.type !== "Sword" &&
            item.type !== "Bow"
        )
    },
    {
        title: "⚔️ Swords",
        className: "swords-section",
        items: gemShopItems.filter(item =>
            item.type === "Sword"
        )
    },
    {
    title: "🏹 Bows",
    className: "bows-section",
    items: gemShopItems.filter(item =>
        item.type === "Bow"
    )
},
    {
        title: "👑 Cosmetics",
        className: "cosmetics-section",
        items: gemShopItems.filter(item =>
            item.type === "Cosmetic"
        )
    }
];

    list.innerHTML = sections.map(section => {

const sortedItems =
    section.className === "upgrades-section"
        ? [...section.items]
        : [...section.items].sort(
            (a, b) => a.price - b.price
        );

        return `
            <div class="gem-section ${section.className}">

                <h3 class="gem-section-title">
                    ${section.title}
                </h3>

                ${sortedItems.map(item => {

                    const owned =
                        gameState.gemOwned[item.id] === true;

                        if (item.type === "Sword" || item.type === "Bow") {

    const swordOwned =
        owned || item.price === 0;

    const equipped =
        item.type === "Bow"
            ? getEquippedBow().id === item.id
            : getEquippedSword().id === item.id;

    return `
        <div class="gem-shop-item sword-shop-item">

            <div class="sword-preview"
                 style="color:${item.color}">
                ${item.type === "Bow" ? `
    <svg viewBox="-12 -24 48 48"
         width="55" height="55">

        <path d="M0 -17 L-5 0 L0 17"
              fill="none"
              stroke="#cccccc"
              stroke-width="1"/>

        <path d="${getBowDesign(item)}"
              fill="none"
              stroke="#111111"
              stroke-width="7"
              stroke-linejoin="round"/>

        <path d="${getBowDesign(item)}"
              fill="none"
              stroke="${item.color}"
              stroke-width="4"
              stroke-linejoin="round"/>

        <path d="M-5 0 H25"
              stroke="${item.color}"
              stroke-width="2"/>

        <path d="M28 0 L21 -4 L21 4 Z"
              fill="${item.color}"/>

    </svg>
` : "⚔"}
            </div>

            <div>
                <strong style="color:${item.color}">
                    ${item.name}
                </strong>

                <p>${item.description}</p>

                <small>
                    ${equipped ? "EQUIPPED" :
                      swordOwned ? "OWNED" :
                      "LOCKED"}
                </small>
            </div>

            <button data-gem-id="${item.id}"
                ${equipped ||
                  (!swordOwned &&
                   gameState.gems < item.price)
                    ? "disabled" : ""}>

                ${equipped ? "Equipped" :
                  swordOwned ? "Equip" :
                  `Buy (${item.price} Gems)`}

            </button>
        </div>
    `;
}

                    return `
                        <div class="gem-shop-item">
                            <div>
                                <strong>${item.name}</strong>
                                <small>
    ${item.type === "Cosmetic"
        ? getCosmeticSlot(item.id).toUpperCase()
        : item.type}
    ${isCosmeticEquipped(item.id)
        ? " • EQUIPPED"
        : ""}
</small>
                                <p>${item.description}</p>
                            </div>

                            <button data-gem-id="${item.id}"
    ${(owned && item.type !== "Cosmetic") ||
    (!owned && getJumpRequirement(item.id))
        ? "disabled" : ""}>

    ${owned
        ? item.type !== "Cosmetic"
            ? "Owned"
            : isCosmeticEquipped(item.id)
                ? "Unequip"
                : "Equip"
        : getJumpRequirement(item.id) ||
            `Buy (${item.price} Gems)`}

</button>
                        </div>
                    `;

                }).join("")}

            </div>
        `;

    }).join("");

    list.querySelectorAll("[data-gem-id]").forEach(button => {
        button.addEventListener("click", () => {
            purchaseGemItem(button.dataset.gemId);
        });
    });
}

function updateGemShopButtons() {
    renderGemShop();
}

function updateShopButtons() {

    updateAbilityUpgradeButtons();

        const charactersPanel =
        document.getElementById("characters-panel");

    if (charactersPanel) {
        let gemBalance =
            document.getElementById("character-gem-balance");

        if (!gemBalance) {
            gemBalance = document.createElement("div");
            gemBalance.id = "character-gem-balance";

            Object.assign(gemBalance.style, {
                color: "#65dfff",
                background: "#25354b",
                fontSize: "18px",
                fontWeight: "bold",
                textAlign: "center",
                padding: "12px",
                borderRadius: "8px",
                marginBottom: "15px"
            });

            charactersPanel.prepend(gemBalance);
        }

        gemBalance.textContent =
            "💎 Gems: " +
            gameState.gems.toLocaleString();
    }

    const bodyButton = document.getElementById("buy-maxhp");

if (bodyButton) {

    const level = player.bodyUpgradeLevel;
    const maxed = level >= MAX_BODY_UPGRADES;

    bodyButton.disabled = maxed;

    bodyButton.textContent = maxed
        ? "MAX LEVEL (30/30)"
        : `Buy (${getDiscountedPrice(bodyUpgradePrices[level]).toLocaleString()} Gold) - ${level}/30`;
}

    const swordButton = document.getElementById("buy-damage");

if (swordButton) {
    const level = player.swordUpgradeLevel;
    const maxed = level >= MAX_SWORD_UPGRADES;

    swordButton.disabled = maxed;

    swordButton.textContent = maxed
        ? "MAX LEVEL (30/30)"
        : `Buy (${getDiscountedPrice(swordUpgradePrices[level]).toLocaleString()} Gold) - ${level}/30`;
}

    const upgrades = {
        "buy-archer": {
            owned: player.hasBow,
            text: "Bow Owned (Press Q)"
        },
        "buy-hoverboots": {
            owned: player.hasHoverBoots,
            text: "Hover Boots Owned"
        }
    };

    Object.entries(upgrades).forEach(([id, item]) => {
        const button = document.getElementById(id);
        if (!button) return;

        button.disabled = item.owned;

        if (item.owned) {
    button.textContent = item.text;
} else {
    const price = id === "buy-archer" ? 300 : 150;

    button.textContent =
        `Buy (${getDiscountedPrice(price)} Gold)`;
}
    });

    Object.entries(characterShop).forEach(([name, c]) => {

        const id = {
            Knight: "equip-knight",
            Rogue: "buy-rogue",
            Archer: "buy-archer-character",
            Mage: "buy-mage",
            Robot: "buy-robot",
            "Shadow Ninja": "buy-shadow",
            Doctor: "buy-doctor"
        }[name];

        const button = document.getElementById(id);
        if (!button) return;

        unlockCharacters();

const owned = player.characterOwned.includes(name);
button.textContent = !owned
    ? "🔒 World Spin Reward"
    : player.character === name
        ? "Equipped"
        : "Equip";

button.disabled = !owned || player.character === name;

button.classList.toggle("character-locked", !owned);
button.classList.toggle(
    "character-equipped",
    player.character === name
);
    });

    updateCharacterDescription();
}

// ============================================
// PART 3/10 - CONTROLS AND ABILITIES
// ============================================

function updateMobileEquipmentButtons() {
    const equipment = [
        ["KeyH", player.hasHoverBoots],
        ["KeyQ", player.hasBow]
    ];

    equipment.forEach(([key, owned]) => {
        const button = document.querySelector(
            `button[data-key="${key}"]`
        );

        if (!button) return;

        button.classList.toggle(
            "equipment-locked", !owned
        );

        button.disabled = !owned;
    });
}

function updateHUD() {
    updateQuestBadge();
    updateMobileEquipmentButtons();

    const healButton = document.getElementById("buy-heal");

    if (healButton) {
        const healCost = getDiscountedPrice(
    Math.max(0, Math.ceil(player.maxHp - player.hp))
);

        healButton.disabled =
            healCost === 0 || gameState.gold < healCost;

        healButton.style.opacity =
            healButton.disabled ? "0.5" : "1";

        healButton.textContent =
            healCost === 0
                ? "Full HP"
                : gameState.gold < healCost
                    ? `Not Enough Gold (${healCost} Gold)`
                    : `Heal to Max HP (${healCost} Gold)`;
    }

    const healthFill = document.getElementById("health-fill");

if (healthFill) {
    const percent = Math.max(
        0,
        Math.min(100, player.hp / player.maxHp * 100)
    );

    healthFill.style.width = percent + "%";

    healthFill.style.background =
        percent > 60
            ? "linear-gradient(#70ef75, #20ad49)"
            : percent > 30
                ? "linear-gradient(#ffe066, #ff9900)"
                : "linear-gradient(#ff7777, #e02020)";
}
    const values = {
        "hud-level": ((gameState.level - 1) % 50) + 1,
        "hud-hp": Math.max(0, player.hp),
        "hud-max-hp": player.maxHp,
        "hud-gold": gameState.gold,
        "hud-gems": gameState.gems,
        "shop-gold": gameState.gold,
        "index-gems": gameState.gems,
        "gem-shop-gems": gameState.gems,
        "hud-weapon": player.equippedWeapon === "bow" ? "Bow" : "Melee",
        "hud-character": player.character
    };

    Object.entries(values).forEach(([id, value]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    });
}

// ============================================
// WORLD QUEST SYSTEM
// ============================================

const worldQuests = [
    {
        id: "forest",
        icon: "🌲",
        name: "Guardian of the Forest",
        world: "Enchanted Forest",
        description: "Liberate the forest from invading monsters.",
        start: 1,
        end: 50,
        gold: 500,
        gems: 5
    },
    {
        id: "volcano",
        icon: "🌋",
        name: "Trial by Fire",
        world: "Volcano",
        description: "Survive the volcanic lands.",
        start: 51,
        end: 100,
        gold: 1000,
        gems: 10
    },
    {
        id: "ice",
        icon: "🏰",
        name: "The Frozen Kingdom",
        world: "Ice Castle",
        description: "Break the frozen kingdom's curse.",
        start: 101,
        end: 150,
        gold: 1500,
        gems: 15
    },
    {
        id: "factory",
        icon: "🤖",
        name: "Mechanical Uprising",
        world: "Robot Factory",
        description: "Shut down the mechanical army.",
        start: 151,
        end: 200,
        gold: 2000,
        gems: 20
    },
    {
        id: "shadow",
        icon: "🌙",
        name: "The Final Rescue",
        world: "Shadow Realm",
        description: "Defeat the darkness and rescue your family.",
        start: 201,
        end: 250,
        gold: 5000,
        gems: 50
    }
];

const enemyQuests = [
    {
        id: "kill_skeletons",
        icon: "💀",
        name: "Bone Breaker",
        enemy: "skeleton",
        description: "Slay 15 Skeletons",
        target: 15,
        gold: 150,
        gems: 3
    },
    {
        id: "kill_goblins",
        icon: "👹",
        name: "Goblin Hunter",
        enemy: "goblin",
        description: "Slay 20 Goblins",
        target: 20,
        gold: 200,
        gems: 5
    },
    {
        id: "kill_bats",
        icon: "🦇",
        name: "Bat Exterminator",
        enemy: "bat",
        description: "Slay 20 Bats",
        target: 20,
        gold: 250,
        gems: 5
    },
    {
        id: "kill_ghosts",
        icon: "👻",
        name: "Ghost Hunter",
        enemy: "ghost",
        description: "Slay 25 Ghosts",
        target: 25,
        gold: 350,
        gems: 8
    },
    {
        id: "kill_demons",
        icon: "🔥",
        name: "Demon Slayer",
        enemy: "demon",
        description: "Slay 30 Demons",
        target: 30,
        gold: 1250,
        gems: 12
    },
    {
        id: "kill_dark_knights",
        icon: "⚔️",
        name: "Knight Hunter",
        enemy: "darkKnight",
        description: "Slay 30 Dark Knights",
        target: 30,
        gold: 1500,
        gems: 15
    }
];

function getEnemyQuestProgress(quest) {
    return Math.min(
        quest.target,
        gameState.enemyKills[quest.enemy] || 0
    );
}

function recordEnemyQuestKill(type) {
    const previous = gameState.enemyKills[type] || 0;

    gameState.enemyKills[type] = previous + 1;

    enemyQuests.forEach(quest => {
        if (
            quest.enemy === type &&
            previous < quest.target &&
            gameState.enemyKills[type] >= quest.target
        ) {
            showQuestCompletedPopup(quest);
        }
    });

    updateQuestBadge();
}

function claimEnemyQuest(id) {
    const quest = enemyQuests.find(q => q.id === id);

    if (!quest) return;
    if (gameState.claimedWorldQuests[id]) return;

    if (getEnemyQuestProgress(quest) < quest.target)
        return;

    gameState.claimedWorldQuests[id] = true;

    gameState.gold += getGoldReward(quest.gold);
    gameState.gems += getGemReward(quest.gems);

    playSoundEffect("victory");

    updateHUD();
    updateShopButtons();
    renderWorldQuests();
    updateQuestBadge();
    saveGame();
}

function getQuestProgress(quest) {
    return new Set(
        gameState.completedLevels.filter(level =>
            level >= quest.start &&
            level <= quest.end
        )
    ).size;
}

function renderWorldQuests() {
    const list = document.getElementById(
        "world-quest-list"
    );

    if (!list) return;

    list.innerHTML = "";

    worldQuests.forEach(quest => {

        const progress = getQuestProgress(quest);
        const completed = progress >= 50;

        const claimed =
            gameState.claimedWorldQuests[quest.id];

        const locked =
            gameState.highestUnlockedLevel < quest.start;

        const card = document.createElement("div");

        card.className = "world-quest-card";

        if (locked) card.classList.add("locked");
        if (completed) card.classList.add("completed");

        card.innerHTML = `
            <h4>${quest.icon} ${quest.name}</h4>

            <p>${quest.world}</p>

            <p>${quest.description}</p>

            <p>Complete levels
                ${quest.start} - ${quest.end}
            </p>

            <div class="quest-progress">
                <div class="quest-progress-fill"
                    style="width: ${progress * 2}%">
                </div>
            </div>

            <p>${progress}/50 Levels Completed</p>

            <p class="quest-reward">
                🪙 ${quest.gold} Gold |
                💎 ${quest.gems} Gems
            </p>

            <button class="quest-claim-btn"
                ${locked || claimed || !completed
                    ? "disabled" : ""}>

                ${claimed
                    ? "✓ Reward Claimed"
                    : locked
                    ? "🔒 World Locked"
                    : completed
                    ? "Claim Reward"
                    : "In Progress"}

            </button>
        `;

        card.querySelector(".quest-claim-btn")
            .addEventListener("click", () => {
                claimWorldQuest(quest.id);
            });

        list.appendChild(card);
    });

    const enemyHeading = document.createElement("h3");

enemyHeading.textContent = "Enemy Slayer Quests";
enemyHeading.style.color = "#ff7777";

list.appendChild(enemyHeading);

enemyQuests.forEach(quest => {
    const progress = getEnemyQuestProgress(quest);
    const completed = progress >= quest.target;

    const claimed =
        gameState.claimedWorldQuests[quest.id];

    const percent = progress / quest.target * 100;

    const card = document.createElement("div");
    card.className = "world-quest-card";

    if (completed) {
        card.classList.add("completed");
    }

    card.innerHTML = `
        <h4>${quest.icon} ${quest.name}</h4>

        <p>${quest.description}</p>

        <div class="quest-progress">
            <div class="quest-progress-fill"
                style="width:${percent}%">
            </div>
        </div>

        <p>${progress}/${quest.target} Enemies Slain</p>

        <p class="quest-reward">
            🪙 ${quest.gold} Gold |
            💎 ${quest.gems} Gems
        </p>

        <button class="quest-claim-btn"
            ${claimed || !completed ? "disabled" : ""}>

            ${claimed
                ? "✓ Reward Claimed"
                : completed
                    ? "Claim Reward"
                    : "In Progress"}

        </button>
    `;

    card.querySelector(".quest-claim-btn")
        .addEventListener("click", () => {
            claimEnemyQuest(quest.id);
        });

    list.appendChild(card);
});

    const secretHeading = document.createElement("h3");

secretHeading.textContent = "Secret Side Quests";
secretHeading.style.color = "#bb77ff";

list.appendChild(secretHeading);

secretQuests.forEach(quest => {

    const completed =
        gameState.completedSecretQuests[quest.id];

    const unlocked =
        gameState.highestUnlockedLevel >= quest.level;

    const card = document.createElement("div");

    card.className = "world-quest-card";

    if (completed) card.classList.add("completed");
    if (!unlocked) card.classList.add("locked");

    card.innerHTML = `
        <h4>${quest.icon}
            ${unlocked ? quest.name : "Unknown Location"}
        </h4>

        <p>${unlocked
            ? quest.objective
            
            : "Continue your adventure to unlock."
        }</p>

        <p>${unlocked
            ? "Find the secret entrance in Level " +
              ((quest.level - 1) % 50 + 1)
            : "🔒 Locked"
        }</p>

        <div class="quest-progress">
            <div class="quest-progress-fill"
                style="width:${completed ? 100 : 0}%">
            </div>
        </div>

        <p class="quest-reward">
            🪙 ${quest.gold} Gold |
            💎 ${quest.gems} Gems
        </p>

        <button class="quest-claim-btn" disabled>
            ${completed
                ? "✓ Completed"
                : unlocked
                    ? "Explore to Complete"
                    : "Locked"}
        </button>
    `;

    list.appendChild(card);
});

}

function claimWorldQuest(id) {

    const quest = worldQuests.find(q => q.id === id);

    if (!quest) return;

    if (gameState.claimedWorldQuests[id]) return;

    if (gameState.highestUnlockedLevel < quest.start)
        return;

    if (getQuestProgress(quest) < 50) return;

    gameState.claimedWorldQuests[id] = true;

gameState.gold += getGoldReward(quest.gold);
gameState.gems += getGemReward(quest.gems);

    saveGame();
    updateHUD();
    updateShopButtons();
    renderWorldQuests();

    playSoundEffect("victory");
}

function hasUnclaimedDiscovery() {
    return Object.keys(gameState.indexDiscovered)
        .some(id =>
            gameState.indexDiscovered[id] &&
            !gameState.indexClaimed[id] &&
            indexRegistry[id]
        );
}

function advanceGemTutorial() {
    if (
        gameState.level === 1 &&
        tutorial.step === 7 &&
        !isTutorialFinished()
    ) {
        updateGemTutorialMessage();
    }
}

function updateGemTutorialMessage() {

    const message = document.getElementById(
        "upgrade-tutorial-message"
    );

    if (!message) return;

    message.style.display = "none";

    const closeButton =
    document.getElementById("close-shop-btn");

closeButton.disabled = false;

    if (
        gameState.level !== 1 ||
        isTutorialFinished() ||
        !gameState.isPaused
    ) return;

    const category = document.getElementById(
        "shop-modal"
    ).dataset.category;

    let instruction = "";
    let arrow = null;

    if (tutorial.step === 5 && category === "upgrades") {

        instruction = `
            <p>Spend gold to improve your character!</p>
            <small>Click Back to Game when ready.</small>
        `;

        arrow = "close-shop-btn";
    }

    else if (tutorial.step === 7 && category === "index") {

        instruction = `
            <p>Discover enemies and obstacles to earn gems!</p>
            <small>Claim rewards here, then click Gem Upgrades.</small>
        `;

        arrow = "gem-shop-tab";
    }

    else if (tutorial.step === 8) {

        if (category === "gemshop") {

            instruction = `
                <p>Spend gems on permanent upgrades, swords and cosmetics!</p>
                <small>Click Back to Game when ready.</small>
            `;

            arrow = "close-shop-btn";

        } else if (category === "index") {

            instruction = `
                <p>Click Gem Upgrades to continue.</p>
            `;

            arrow = "gem-shop-tab";
        }
    }

    if (!instruction) return;

    message.style.display = "block";

    message.innerHTML = `
        <strong>
            TUTORIAL - STEP ${tutorial.step + 1}/${getTutorialStepCount()}
        </strong>
        ${instruction}
    `;

    setTutorialArrow(arrow);

    closeButton.disabled = (
    arrow !== "close-shop-btn"
);
}

function toggleShop(category = "settings") {
    if (gameState.gameOver) return;

    if (!startScreen.classList.contains("hidden")) return;

    const modal = document.getElementById("shop-modal");

    const opening = modal.classList.contains("hidden");

    if (
    gameState.level === 1 &&
    !isTutorialFinished()
) {
    if (opening) {

        // Only allow Upgrades at step 4
        if (
            tutorial.step === 4 &&
            category !== "upgrades"
        ) return;

        // Only allow Gems at step 6
        if (
            tutorial.step === 6 &&
            category !== "index"
        ) return;

    } else {

        // Prevent leaving Discovery too early
        if (tutorial.step === 7) return;

        // Only allow closing Gems when the
        // arrow points to Back to Game
        if (
            tutorial.step === 8 &&
            (
                modal.dataset.category !== "gemshop" ||
                currentTutorialArrow !==
                    document.getElementById("close-shop-btn")
            )
        ) return;
    }
}

    playSoundEffect(opening ? "menuOpen" : "menuClose");

    document.getElementById("close-shop-btn").textContent =
    "Back to Game";

    gameState.isPaused = opening;

    modal.classList.toggle("hidden", !opening);


if (
    gameState.level === 1 &&
    !isTutorialFinished()
) {

    // Open gold upgrades
    if (
        opening &&
        category === "upgrades" &&
        tutorial.step === 4
    ) {
        tutorial.step = 5;
    }

    // Close gold upgrades
    else if (!opening && tutorial.step === 5) {
        tutorial.step = 6;
    }

    // Open Gems Discovery
    else if (
        opening &&
        category === "index" &&
        tutorial.step === 6
    ) {
        tutorial.step = 7;
    }

    // Closed Discovery too early
    else if (!opening && tutorial.step === 7) {
        tutorial.step = 6;
    }

    // Finished learning about Gems
    else if (!opening && tutorial.step === 8) {
        tutorial.step = 9;
    }

    if (!opening) {
        setTutorialArrow(
            tutorial.step === 6 ? "gems-btn" : null
        );
    }
}

if (opening) {
    switchShopTab(category);
    updateShopButtons();
    updateHUD();
}

updateGemTutorialMessage();
}

// HUD MENU BUTTONS

document.getElementById("quests-btn")
    ?.addEventListener("click", () => {
        toggleShop("quests");
    });

document.getElementById("upgrades-btn")
    ?.addEventListener("click", () => {
        toggleShop("upgrades");
    });

document.getElementById("gems-btn")
    ?.addEventListener("click", () => {
        toggleShop("index");
    });

document.getElementById("settings-btn")
    ?.addEventListener("click", () => {
        toggleShop("settings");
    });

document.getElementById("close-shop-btn")?.addEventListener("click", () => {
    const modal = document.getElementById("shop-modal");

    if (!startScreen.classList.contains("hidden")) {
    modal.classList.add("hidden");
    modal.classList.remove("start-menu-mode");
    setMusicTrack("menu");
    return;
}

    toggleShop();
});
// Close shop when clicking or tapping outside its content
const shopModal = document.getElementById("shop-modal");

shopModal?.addEventListener("click", function(event) {
    if (event.target === shopModal && gameState.isPaused) {
        document.getElementById("close-shop-btn")?.click();
    }
});

function switchShopTab(category) {
        const modal = document.getElementById("shop-modal");
    const menuTitle = modal.querySelector(".shop-content > h2");
    const menuTabs = modal.querySelector(".shop-tabs");

    const isGemsMenu =
        category === "index" ||
        category === "gemshop";

    const titles = {
        quests: "World Quests",
        characters: "Characters",
        upgrades: "Upgrades",
        index: "Gems",
        gemshop: "Gems",
        settings: "Settings",
        restart: "Game Menu"
    };

    menuTitle.textContent = titles[category] || "Game Menu";

    menuTabs.classList.toggle("hidden", !isGemsMenu);

    modal.dataset.category = category;
    const charactersPanel = document.getElementById("characters-panel");
    const upgradesPanel = document.getElementById("upgrades-panel");
    const indexPanel = document.getElementById("index-panel");
    const settingsPanel = document.getElementById("settings-panel");
    const gemShopPanel = document.getElementById("gem-shop-panel");
    const charactersTab = document.getElementById("characters-tab");
    const upgradesTab = document.getElementById("upgrades-tab");
    const restartTab = document.getElementById("restart-tab");
    const indexTab = document.getElementById("index-tab");
    const settingsTab = document.getElementById("settings-tab");
    const gemShopTab = document.getElementById("gem-shop-tab");

    charactersPanel?.classList.toggle("hidden", category !== "characters");
    upgradesPanel?.classList.toggle("hidden", category !== "upgrades");
    document.getElementById("quests-panel")
    ?.classList.toggle("hidden", category !== "quests");
    indexPanel?.classList.toggle("hidden", category !== "index");
    settingsPanel?.classList.toggle("hidden", category !== "settings");
    gemShopPanel?.classList.toggle("hidden", category !== "gemshop");
    charactersTab?.classList.toggle("active", category === "characters");
    upgradesTab?.classList.toggle("active", category === "upgrades");
    restartTab?.classList.toggle("active", category === "restart");
    indexTab?.classList.toggle("active", category === "index");
    settingsTab?.classList.toggle("active", category === "settings");
    gemShopTab?.classList.toggle("active", category === "gemshop");

    if (category === "index") renderIndex();
    if (category === "gemshop") renderGemShop();
    if (category === "quests") renderWorldQuests();

    if (
    gameState.level === 1 &&
    !isTutorialFinished() &&
    gameState.isPaused
) {

    if (
        category === "gemshop" &&
        tutorial.step === 7
    ) {
        tutorial.step = 8;
    }

    updateGemTutorialMessage();
}
}

document.getElementById("characters-tab")?.addEventListener("click", () => {
    switchShopTab("characters");
});

document.getElementById("upgrades-tab")?.addEventListener("click", () => {
    switchShopTab("upgrades");
});

document.getElementById("restart-tab")?.addEventListener("click", () => {
    switchShopTab("restart");
});

document.getElementById("index-tab")?.addEventListener("click", () => {
    switchShopTab("index");
});

document.getElementById("settings-tab")?.addEventListener("click", () => {
    switchShopTab("settings");
});

document.getElementById("gem-shop-tab")?.addEventListener("click", () => {
    switchShopTab("gemshop");
});

window.addEventListener("keydown", e => {
    if (
        e.code === "KeyR" &&
        gameState.gameOver &&
        !gameState.victory
    ) {
        e.preventDefault();

        if (!e.repeat) {
            resetToCheckpoint();
        }

        return;
    }

    if (gameState.isPaused || gameState.gameOver) return;

    if (e.code === "KeyS") {
    e.preventDefault();
    player.isCrouching = true;
    return;
}

    if ([
        "Space", "ArrowUp", "ArrowDown",
        "ArrowLeft", "ArrowRight"
    ].includes(e.code)) {
        e.preventDefault();
    }

    if (e.code === "KeyD" || e.code === "ArrowRight") {
        keys.right = true;
        player.facing = "right";
    }

    if (e.code === "KeyA" || e.code === "ArrowLeft") {
        keys.left = true;
        player.facing = "left";
    }

    if (e.repeat) return;

    if (
    e.code === "KeyW" ||
    e.code === "Space" ||
    e.code === "ArrowUp"
) {
    heldJumpKeys.add(e.code);
    performJump();
}

    if (e.code === "KeyF" || e.code === "KeyE") {
        player.equippedWeapon = "melee";
        triggerAttack();

        if (
    gameState.level === 1 &&
    !isTutorialFinished() &&
    gameState.isPaused
) {
    if (
        category === "gemshop" &&
        tutorial.step === 7 &&
        !hasUnclaimedDiscovery()
    ) {
        tutorial.step = 8;
    }

    updateGemTutorialMessage();
}
    }

    if (
        e.code === "KeyQ" ||
        e.code === "ShiftLeft" ||
        e.code === "ShiftRight"
    ) {
        if (player.hasBow) {
            player.equippedWeapon = "bow";
            triggerBowShot();
        }
    }

    if (e.code === "KeyR") {
        activateCharacterAbility();
    }

    if (e.code === "KeyH" && player.hasHoverBoots) {
    player.isHovering = true;
    }

    updateHUD();
});

window.addEventListener("keyup", e => {
    heldJumpKeys.delete(e.code);

    if (e.code === "KeyS") {
    player.isCrouching = false;
    }

    if (e.code === "KeyD" || e.code === "ArrowRight") {
        keys.right = false;
    }

    if (e.code === "KeyA" || e.code === "ArrowLeft") {
        keys.left = false;
    }

    if (e.code === "KeyH") {
    player.isHovering = false;
    }
});

window.addEventListener("blur", () => {

    heldJumpKeys.clear();

    keys.left = false;
    keys.right = false;
    player.isCrouching = false;
});

// ============================================
// CHARACTER SPECIAL ABILITIES
// ============================================

function activateCharacterAbility() {
    if (
        player.abilityCooldown > 0 ||
        gameState.isPaused ||
        gameState.gameOver
    ) return;

    initGameMusic();
    playSoundEffect("ability");

    const level = getAbilityUpgradeLevel();

    player.abilityCooldown = Math.max(
        60,
        300 - (gameState.gemBoosts?.abilityCooldownReduction || 0)
    );

    // KNIGHT
    if (player.character === "Knight") {
        player.shieldActive = true;
        player.abilityActive = 120 + level * 6;
    }

    // ROGUE
    if (player.character === "Rogue") {
        player.isDashing = true;
        player.vx = player.facing === "right" ? 16 : -16;
        player.abilityActive = 15 + level;
    }

    // ARCHER
    if (player.character === "Archer") {
        player.abilityActive = 15;
        const direction = player.facing === "right" ? 1 : -1;

        for (let i = -1; i <= 1; i++) {
            arrows.push({
                x: player.x + (direction > 0 ? 20 : -18),
                y: player.y + 18 + i * 5,
                width: 18,
                height: 5,
                vx: direction * 13,
                damage: Math.ceil(
                    player.damage *
                    1.25 *
                    (1 + level * 0.04) *
                    getDifficulty().playerDamage
                ),
                enemyArrow: false
            });
        }
    }

    // MAGE
    if (player.character === "Mage") {
        player.abilityActive = 15;
        arrows.push({
            x: player.x + (player.facing === "right" ? 20 : -35),
            y: player.y + 18,
            width: 35,
            height: 20,
            vx: player.facing === "right" ? 15 : -15,
            damage: Math.ceil(
                player.damage *
                3 *
                (1 + level * 0.05) *
                getDifficulty().playerDamage
            ),
            magic: true
        });
    }

    // ROBOT
    if (player.character === "Robot") {
        player.hp = Math.min(
            player.maxHp,
            player.hp + 50 + level * 2
        );

        player.shieldActive = true;
        player.abilityActive = 120;
    }

    // SHADOW NINJA
    if (player.character === "Shadow Ninja") {
        player.isDashing = true;
        player.vx = player.facing === "right" ? 18 : -18;
        player.abilityActive = 15;

        monsters.forEach(m => {
            if (Math.abs(m.x - player.x) < 160) {
                m.hp -= Math.ceil(
                    player.damage *
                    2 *
                    (1 + level * 0.05) *
                    getDifficulty().playerDamage
                );
            }
        });

        removeDefeatedEnemies();
    }

    // DOCTOR
    if (player.character === "Doctor") {
        player.hp = Math.min(
            player.maxHp,
            player.hp + 40 + level * 2
        );

        player.shieldActive = true;
        player.abilityActive = 180;
    }

    updateHUD();
    saveGame();
}

function updateAbilityTimers() {
    if (player.abilityCooldown > 0) {
        player.abilityCooldown--;
    }

    if (player.abilityActive > 0) {
        player.abilityActive--;
    } else {
        player.shieldActive = false;
        player.isDashing = false;
    }
}

// ============================================
// PART 4/10 - LEVEL GENERATION
// ============================================

const environments = [
    {
        name: "Enchanted Forest",
        sky: "#315c66",
        ground: "#315b32",
        accent: "#77dd77"
    },
    {
        name: "Volcano",
        sky: "#461b24",
        ground: "#402323",
        accent: "#ff5500"
    },
    {
        name: "Ice Castle",
        sky: "#8bcce8",
        ground: "#b8eaff",
        accent: "#ffffff"
    },
    {
        name: "Robot Factory",
        sky: "#202c42",
        ground: "#454e5c",
        accent: "#00eeff"
    },
    {
        name: "Shadow Realm",
        sky: "#180e2b",
        ground: "#28143c",
        accent: "#aa44ff"
    }
];

function getEnvironment(lvl) {
    return environments[Math.floor((lvl - 1) / 50) % 5];
}

function createBoss(lvl) {
    const bosses = [
        {
            name: "Fire Demon",
            color: "#ff4400",
            hp: 2200,
            damage: 40,
            attack: "fire"
        },
        {
            name: "Skeleton King",
            color: "#dddddd",
            hp: 1300,
            damage: 25,
            attack: "skeleton"
        },
        {
            name: "Frost Titan",
            color: "#00ccff",
            hp: 3200,
            damage: 55,
            attack: "ice"
        },
        {
            name: "War Machine",
            color: "#888888",
            hp: 5000,
            damage: 75,
            attack: "laser"
        },
        {
            name: "Shadow Lord",
            color: "#9900dd",
            hp: 7500,
            damage: 100,
            attack: "shadow"
        }
    ];

        const world = Math.floor((lvl - 1) / 50);

    const destroyers = [
        {
            name: "Forest Destroyer",
            color: "#416b32",
            accent: "#aaff44",
            armor: "#59402a",
            theme: "forest",
            attack: "skeleton",
            hp: 10250,
            damage: 85
        },
        {
            name: "Inferno Destroyer",
            color: "#382222",
            accent: "#ff6600",
            armor: "#661c10",
            theme: "fire",
            attack: "fire",
            hp: 20000,
            damage: 125
        },
        {
            name: "Glacial Destroyer",
            color: "#4488bb",
            accent: "#aaffff",
            armor: "#baddff",
            theme: "ice",
            attack: "ice",
            hp: 30000,
            damage: 150
        },
        {
            name: "Mechanical Destroyer",
            color: "#555566",
            accent: "#ff3333",
            armor: "#aabbcc",
            theme: "robot",
            attack: "laser",
            hp: 45000,
            damage: 200
        }
    ];

    // Ultimate boss of the entire game
    if (lvl === 250) {

        return {
            name: "Supreme Shadow Lord",
            color: "#220033",
            hp: 24000,
            maxHp: 24000,
            damage: 140,
            attack: "final",
            x: 520,
            y: 300,
            width: 100,
            height: 250,
            attackClock: 0,
            finalBoss: true,
            summonsMinions: false,
            summonCooldown: 0,
            vulnerable: false,
            abilityName: "Awakening"
        };
    }

    // Final Destroyers: Worlds 1–4
    if (lvl % 50 === 0 && world < 4) {

        const type = destroyers[world];

        return {
            ...type,
            maxHp: type.hp,
            x: 520,
            y: 300,
            width: 100,
            height: 250,
            attackClock: 0,
            isDestroyer: true,
            finalBoss: false,
            summonsMinions: false,
            vulnerable: true
        };
    }

    // Regular world-specific bosses
    const worldBosses = [1, 0, 2, 3, 4];

    const type = bosses[worldBosses[world]];

    const hp = type.hp + lvl * 30;

    return {
        ...type,
        hp,
        maxHp: hp,
        x: 520,
        y: 350,
        width: 70,
        height: 200,
        attackClock: 0
    };
}

// ============================================
// TREASURE CHEST SYSTEM
// ============================================

let treasureChest = null;

const chestRarities = [
    {
        name: "Common",
        color: "#a77b48",
        gold: 40,
        gems: 0
    },
    {
        name: "Rare",
        color: "#328bdb",
        gold: 100,
        gems: 1
    },
    {
        name: "Epic",
        color: "#a855e8",
        gold: 250,
        gems: 3
    },
    {
        name: "Legendary",
        color: "#efb52c",
        gold: 500,
        gems: 5
    }
];

function spawnTreasureChest() {

    treasureChest = null;

    const level = gameState.level;

    if (gameState.openedChests[level]) return;
    if (level % 10 === 0) return;
    if (level % 3 !== 0) return;

    const chestWidth = 34;
    const chestHeight = 27;
    const safetyGap = 10;

    const safePositions = [];

    // Find safe chest locations
    platforms.forEach(p => {

        if (
            p.width < 80 ||
            p.x <= 100 ||
            p.x >= 650 ||
            p.y < 430
        ) return;

        for (
            let x = p.x + 5;
            x + chestWidth <= p.x + p.width - 5;
            x += 2
        ) {

            const position = {
                x: x,
                y: p.y - chestHeight,
                width: chestWidth,
                height: chestHeight
            };

            // Check for nearby spikes
            const nearSpike = spikes.some(s =>
                checkOverlap(position, {
                    x: s.x - safetyGap,
                    y: s.y - safetyGap,
                    width: s.width + safetyGap * 2,
                    height: s.height + safetyGap * 2
                })
            );

            // Minimum distance between chests and portals
const portalGap = 40;

// Check both normal and secret portals
const nearPortal = [portal, secretPortal]
    .filter(Boolean)
    .some(p =>
        checkOverlap(position, {
            x: p.x - portalGap,
            y: p.y - portalGap,
            width: p.width + portalGap * 2,
            height: p.height + portalGap * 2
        })
    );

// Only allow safe chest locations
if (!nearSpike && !nearPortal) {
    safePositions.push(position);
}
        }
    });

    // Never spawn a chest in an unsafe location
    if (!safePositions.length) return;

    let assignment = gameState.chestAssignments[level];

    // Generate permanent chest assignment
    if (!assignment) {

        const chance = Math.random();

        const rarityIndex =
            chance < 0.03 ? 3 :
            chance < 0.15 ? 2 :
            chance < 0.40 ? 1 : 0;

        assignment = {
            rarityIndex: rarityIndex,
            platformIndex: Math.floor(
                Math.random() * safePositions.length
            )
        };

        gameState.chestAssignments[level] = assignment;

        saveGame();
    }

    const position = safePositions[
        assignment.platformIndex % safePositions.length
    ];

    treasureChest = {
        ...position,
        rarity: chestRarities[assignment.rarityIndex]
    };
}

function isNearTreasureChest() {

    if (!treasureChest) return false;

    return Math.abs(
        player.x + player.width / 2 -
        treasureChest.x - treasureChest.width / 2
    ) < 50 && Math.abs(
        player.y + player.height -
        treasureChest.y - treasureChest.height
    ) < 50;
}

function openTreasureChest() {

    if (gameState.isPaused || gameState.gameOver)
        return;

    if (!isNearTreasureChest()) return;

    const chest = treasureChest;
    const reward = chest.rarity;

    gameState.openedChests[gameState.level] = true;

gameState.gold += getGoldReward(reward.gold);
gameState.gems += getGemReward(reward.gems);

    questBurst(
        chest.x + 17,
        chest.y,
        reward.color,
        12
    );

    questText(
        chest.x + 17,
        chest.y - 15,
        "+" + getGoldReward(reward.gold) + " GOLD",
        "#ffcc00"
    );

    if (reward.gems > 0) {
        questText(
            chest.x + 17,
            chest.y - 40,
            "+" + getGemReward(reward.gems) + " GEMS",
            "#bb88ff"
        );
    }

    treasureChest = null;

    playSoundEffect("chestOpen");

    updateHUD();
    updateShopButtons();
    saveGame();
}

document.addEventListener("keydown", event => {

    if (event.code === "KeyT" && !event.repeat) {

    if (interactSecret()) return;

    openTreasureChest();
}

});

function drawTreasureChest() {

    if (!treasureChest) return;

    const c = treasureChest;
    const isCommon = c.rarity.name.toLowerCase() === "common";

    ctx.save();

    // Chest body
    ctx.fillStyle = isCommon ? "#80502e" : c.rarity.color;
    ctx.fillRect(c.x, c.y + 10, 34, 17);

    // Chest lid
    ctx.beginPath();
    ctx.roundRect(c.x, c.y, 34, 13, 5);
    ctx.fill();

    // Outline
    ctx.strokeStyle = "#302010";
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x, c.y + 10, 34, 17);
    ctx.stroke();

    // Golden straps
    ctx.fillStyle = isCommon ? "#555555" : "#e8b94c";
    ctx.fillRect(c.x + 5, c.y + 2, 4, 25);
    ctx.fillRect(c.x + 25, c.y + 2, 4, 25);

    // Lock
    ctx.fillStyle = isCommon ? "#999999" : "#ffdd66";
    ctx.fillRect(c.x + 13, c.y + 9, 8, 10);

    ctx.fillStyle = "#332211";
    ctx.fillRect(c.x + 16, c.y + 12, 2, 4);

    // Rarity label
    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";
    ctx.fillStyle = c.rarity.color;

    ctx.fillText(
        c.rarity.name,
        c.x + 17,
        c.y - 8
    );

    // Interaction prompt
    if (isNearTreasureChest()) {

        ctx.fillStyle = "#222222";
        ctx.fillRect(c.x - 33, c.y - 42, 100, 20);

        ctx.fillStyle = "#ffffff";

        ctx.fillText(
            "[T] Open",
            c.x + 17,
            c.y - 28
        );
    }

    ctx.restore();
}

// ============================================
// SECRET LEVELS AND SIDE QUESTS
// ============================================

let activeSecret = null;
let secretPortal = null;
let secretObjects = [];
let secretProgress = 0;
let secretRewardNotice = null;

const secretQuests = [
    {
        id: "secretForest",
        level: 17,
        name: "The Forgotten Grove",
        objective: "Rescue captured villagers",
        primaryGoal: "Approach all 5 captured villagers and rescue them.",
        object: "Villager",
        icon: "👤",
        count: 5,
        color: "#77dd55",
        gold: 500,
        gems: 5
    },
    {
        id: "secretVolcano",
        level: 67,
        name: "The Molten Cavern",
        objective: "Collect fire crystals",
        primaryGoal: "Explore the cavern and collect all 10 fire crystals.",
        object: "Fire Crystal",
        icon: "🔥",
        count: 10,
        color: "#ff6622",
        gold: 1000,
        gems: 10
    },
    {
        id: "secretIce",
        level: 117,
        name: "The Frozen Vault",
        objective: "Recover frozen key fragments",
        primaryGoal: "Search the platforms for all 3 frozen key fragments.",
        object: "Key Fragment",
        icon: "🔑",
        count: 3,
        color: "#77ddff",
        gold: 1500,
        gems: 15
    },
    {
        id: "secretRobot",
        level: 167,
        name: "The Restricted Laboratory",
        objective: "Destroy power generators",
        primaryGoal: "Approach and deactivate all 5 power generators.",
        object: "Generator",
        icon: "⚡",
        count: 5,
        color: "#00ffff",
        gold: 2000,
        gems: 20
    },
    {
        id: "secretShadow",
        level: 217,
        name: "The Lost Dimension",
        objective: "Recover lost souls",
        primaryGoal: "Explore the dimension and recover all 5 lost souls.",
        object: "Lost Soul",
        icon: "👻",
        count: 5,
        color: "#bb55ff",
        gold: 3000,
        gems: 30
    }
];

function spawnSecretPortal() {

    secretPortal = null;

    const quest = secretQuests.find(
        q => q.level === gameState.level
    );

    if (!quest || gameState.completedSecretQuests[quest.id]) return;

    const p = platforms[0];

    if (!p) return;

    secretPortal = {
    x: p.x + 5,
    y: p.y - 65,
    width: 30,
    height: 65,
    quest
};

player.x = p.x + 65;
}

function enterSecretLevel(quest) {

    if (!quest || gameState.completedSecretQuests[quest.id]) return;

    activeSecret = quest;
    secretProgress = 0;
    secretObjects = [];
    secretPortal = null;
    treasureChest = null;

    monsters = [];
    boss = null;
    arrows = [];
    hazards = [];
    spikes = [];
    movingPlatforms = [];
    specialObstacles = [];
    lasers = [];
    crushers = [];
    windSlashes = [];
    swordPickup = null;

    player.x = 30;
    player.y = 480;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.jumpsUsed = 0;

    // Base floor
    platforms = [
        { x: 0, y: 550, width: 800, height: 50 }
    ];

    const layouts = [
    // Forest
    [
        [100, 500, 140],
        [270, 450, 140],
        [440, 400, 140],
        [610, 470, 140]
    ],

    // Volcano
    [
        [80, 500, 110],
        [220, 450, 110],
        [360, 400, 110],
        [500, 450, 110],
        [640, 500, 110]
    ],

    // Ice Castle
    [
        [100, 500, 150],
        [290, 450, 200],
        [530, 400, 150],
        [630, 490, 140]
    ],

    // Robot Factory
    [
        [100, 500, 130],
        [270, 450, 130],
        [440, 400, 130],
        [610, 450, 130]
    ],

    // Shadow Realm
    [
        [80, 500, 110],
        [220, 450, 110],
        [360, 400, 110],
        [500, 450, 110],
        [640, 500, 110]
    ]
];

    const world = Math.floor(
        (quest.level - 1) / 50
    );

    layouts[world].forEach(([x, y, width]) => {
        platforms.push({
            x, y, width, height: 20
        });
    });

    // Place quest objectives across the platforms
    for (let i = 0; i < quest.count; i++) {

        const p = platforms[
            1 + i % (platforms.length - 1)
        ];

        const offset =
            Math.floor(i / (platforms.length - 1));

        secretObjects.push({
            x: p.x + 15 + offset * 35,
            y: p.y - 30,
            width: 24,
            height: 30,
            collected: false
        });
    }

    // World-specific enemies and obstacles
    generateEnemies(quest.level);
    generateObstacles(quest.level);
    applyDifficultyObstacles(quest.level);

    portal.x = 745;
    portal.y = 480;

    questText(
        400, 180,
        quest.name,
        quest.color
    );

    playSoundEffect("secretPortal");
}

function collectSecretObject() {

    if (!activeSecret) return;

    const object = secretObjects.find(o => {

        if (o.collected) return false;

        return Math.abs(
            player.x + player.width / 2 -
            o.x - o.width / 2
        ) < 42 &&
        Math.abs(
            player.y + player.height / 2 -
            o.y - o.height / 2
        ) < 42;
    });

    if (!object) return;

    object.collected = true;
    secretProgress++;

    questBurst(
        object.x,
        object.y,
        activeSecret.color,
        10
    );

    questText(
        object.x,
        object.y - 15,
        secretProgress + "/" + activeSecret.count,
        activeSecret.color
    );

    playSoundEffect("pickup");

    if (secretProgress === activeSecret.count) {

        questText(
            400, 200,
            "MISSION COMPLETE!",
            "#ffdd44"
        );
    }
}

function interactSecret() {

    if (gameState.isPaused ||
        gameState.gameOver) return false;

    if (activeSecret) {
        collectSecretObject();
        return true;
    }

    if (secretPortal &&
        checkOverlap(player, secretPortal)) {

        enterSecretLevel(secretPortal.quest);
        return true;
    }

    return false;
}

function finishSecretLevel() {
    const quest = activeSecret;

    if (!quest) return;

    const newlyCompleted =
        !gameState.completedSecretQuests[quest.id];

    if (newlyCompleted) {
        gameState.completedSecretQuests[quest.id] = true;

gameState.gold += getGoldReward(quest.gold);
gameState.gems += getGemReward(quest.gems);
    }

    activeSecret = null;
    secretObjects = [];
    secretProgress = 0;

    loadLevel(quest.level);

    if (newlyCompleted) {
        secretRewardNotice = {
            name: quest.name,
            gold: quest.gold,
            gems: quest.gems,
            expires: performance.now() + 6000
        };
    }

    playSoundEffect("questComplete");

    updateHUD();
    updateShopButtons();
    saveGame();
}

function drawSecretRewardNotice() {
    const reward = secretRewardNotice;

    if (!reward) return;

    if (performance.now() >= reward.expires) {
        secretRewardNotice = null;
        return;
    }

    ctx.save();

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // Background
    ctx.fillStyle = "rgba(15, 20, 35, 0.96)";
    ctx.beginPath();
    ctx.roundRect(180, 100, 440, 155, 12);
    ctx.fill();

    // Golden border
    ctx.strokeStyle = "#ffcc44";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = "center";

    // Completion title
    ctx.font = "bold 23px Arial";
    ctx.fillStyle = "#ffdd44";
    ctx.fillText("SIDE QUEST COMPLETE!", 400, 135);

    // Quest name
    ctx.font = "bold 17px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(reward.name, 400, 163);

    // Gold reward
    ctx.font = "bold 24px Arial";
    ctx.fillStyle = "#ffcc44";
    ctx.fillText("+" + reward.gold + " Gold", 290, 204);

    // Gem reward
    ctx.fillStyle = "#55ddff";
    ctx.fillText("+" + reward.gems + " Gems", 510, 204);

    ctx.font = "14px Arial";
    ctx.fillStyle = "#dddddd";
    ctx.fillText(
        "Rewards added to your inventory!",
        400, 235
    );

    ctx.restore();
}

function drawSecretContent() {

    const time = gameState.frame * 0.06;

    ctx.save();

    // Hidden entrance portal
    if (secretPortal) {

        const p = secretPortal;

        ctx.translate(
            p.x + p.width / 2,
            p.y + p.height / 2
        );

        ctx.strokeStyle = p.quest.color;
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.ellipse(
            0, 0,
            15 + Math.sin(time) * 2,
            30,
            0, 0, Math.PI * 2
        );

        ctx.stroke();

        ctx.fillStyle = "rgba(20,10,40,0.7)";
        ctx.fill();

        // Rotating magical particles
        for (let i = 0; i < 6; i++) {

            const angle =
                time + i * Math.PI / 3;

            ctx.fillStyle = p.quest.color;

            ctx.beginPath();
            ctx.arc(
                Math.cos(angle) * 15,
                Math.sin(angle) * 28,
                2, 0, Math.PI * 2
            );
            ctx.fill();
        }

        if (checkOverlap(player, p)) {

            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.font = "bold 12px Arial";

            ctx.fillText(
                "Secret Entrance",
                0, -40
            );
        }
    }

    ctx.restore();

    if (!activeSecret) return;

    ctx.save();

    // Draw mission objectives
    secretObjects.forEach(o => {

        if (o.collected) return;

        const bob = Math.sin(time + o.x) * 3;

        ctx.fillStyle = activeSecret.color;
        ctx.globalAlpha = 0.2;

        ctx.beginPath();
        ctx.arc(
            o.x + 12,
            o.y + 15 + bob,
            18, 0, Math.PI * 2
        );
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.font = "22px Arial";

        ctx.fillText(
            activeSecret.icon,
            o.x + 12,
            o.y + 23 + bob
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px Arial";

        ctx.fillText(
            "[T]",
            o.x + 12,
            o.y - 8
        );
    });

    // Secret mission HUD
const hud = document.getElementById("hud");

const scale = canvas.height / canvas.clientHeight;

const hudBottom = hud
    ? hud.offsetHeight * scale + 10
    : 100;

ctx.translate(0, hudBottom - 15);

ctx.fillStyle = "rgba(15,15,25,0.95)";
ctx.fillRect(170, 15, 460, 145);

ctx.strokeStyle = activeSecret.color;
ctx.lineWidth = 2;
ctx.strokeRect(170, 15, 460, 145);

ctx.textAlign = "center";

// Mission name
ctx.fillStyle = activeSecret.color;
ctx.font = "bold 18px Arial";
ctx.fillText(activeSecret.name, 400, 37);

// Primary goal
ctx.fillStyle = "#ffdd44";
ctx.font = "bold 12px Arial";
ctx.fillText("GOAL:", 400, 56);

ctx.fillStyle = "#ffffff";
ctx.font = "12px Arial";
ctx.fillText(activeSecret.primaryGoal, 400, 74);

// Interaction instructions
ctx.fillStyle = "#cccccc";
ctx.font = "11px Arial";
ctx.fillText(
    "Press T or INTERACT when close to an objective.",
    400, 91
);

// Mission progress
ctx.fillStyle = "#ffffff";
ctx.font = "bold 12px Arial";
ctx.fillText(
    activeSecret.objective + ": " +
    secretProgress + "/" + activeSecret.count,
    400, 109
);

// Progress bar
ctx.fillStyle = "#333333";
ctx.fillRect(200, 118, 400, 10);

ctx.fillStyle = activeSecret.color;
ctx.fillRect(
    200, 118,
    400 * secretProgress / activeSecret.count,
    10
);

// Exit requirements
ctx.fillStyle =
    secretProgress >= activeSecret.count
        ? "#77ff77"
        : "#cccccc";

ctx.font = "11px Arial";

ctx.fillText(
    secretProgress >= activeSecret.count
        ? "Goal complete! Defeat remaining enemies and reach the exit."
        : "Complete the goal and defeat all enemies to unlock the exit.",
    400, 146
);

    ctx.restore();
}

function applyDifficultyObstacles(level) {

    if (selectedDifficulty === "veryEasy") {

        spikes = [];
        specialObstacles = [];
        lasers = [];
        crushers = [];

    } else if (selectedDifficulty === "easy") {

        spikes = spikes.filter((s, i) =>
            (i + level) % 2 === 0
        );

        specialObstacles = specialObstacles.filter((o, i) =>
            (i + level) % 2 === 0
        );

        lasers = lasers.filter((o, i) =>
            (i + level) % 2 === 0
        );

        crushers = crushers.filter((o, i) =>
            (i + level + 1) % 2 === 0
        );
    }
}

function loadLevel(lvl, respawn = false) {
    activeSecret = null;
secretObjects = [];
secretProgress = 0;
secretPortal = null;
    windSlashes = [];
    lvl = clamp(lvl, 1, 250);
    gameState.level = lvl;

    setTutorialArrow(null);

    if (lvl === 1 && !respawn) {
    tutorial.step = 0;
    tutorial.startX = 40;
    tutorial.jumped = false;
    tutorial.attacked = false;
}

    questParticles.length = 0;
questFloatingText.length = 0;
defeatRings.length = 0;

    player.x = 40;
    player.y = 400;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.jumpsUsed = 0;
    player.isAttacking = false;
    player.attackTimer = 0;
    player.abilityActive = 0;
    player.shieldActive = false;
    player.isDashing = false;

    if (respawn) {
        player.hp = player.maxHp;
    }

    keys.left = false;
    keys.right = false;
    player.isCrouching = false;

    platforms = [];
    movingPlatforms = [];
    spikes = [];
    monsters = [];
    arrows = [];
    hazards = [];
    specialObstacles = [];
    lasers = [];
    crushers = [];

    boss = null;
    swordPickup = null;

    const style = lvl % 4;
    const difficulty = Math.floor(lvl / 10);
    const bossLevel = lvl % 10 === 0;
    const challengeLevel = lvl % 10 === 5;
    
    // BOSS ARENA
    if (bossLevel) {
        platforms.push(
            { x: 0, y: 550, width: 800, height: 50 },
            { x: 100, y: 410, width: 150, height: 15 },
            { x: 550, y: 410, width: 150, height: 15 }
        );

        if (!gameState.defeatedInLevel.includes(`boss:${lvl}`)) {
    boss = createBoss(lvl);
} else {
    boss = null;
}
        setMusicTrack("boss");

if (boss) {
    const iceBossMultiplier =
        lvl === 150 ? 1 / 1.2 :
        lvl >= 101 && lvl < 150 ? 1.2 : 1;

    const bossHealthReduction =
    lvl > 50 && lvl % 50 !== 0 ? 0.75 : 1;

boss.hp = Math.round(
    boss.hp *
    getDifficulty().bossHealth *
    iceBossMultiplier *
    bossHealthReduction
);

    boss.maxHp = boss.hp;
}

const oldBanner = document.getElementById("quest-boss-banner");

if (oldBanner) oldBanner.remove();

if (boss) {

const bossBanner = document.createElement("div");

bossBanner.id = "quest-boss-banner";

const warning = document.createElement("h2");
warning.textContent = "⚠ BOSS BATTLE ⚠";

const bossName = document.createElement("p");
bossName.textContent = boss.name;

bossBanner.append(warning, bossName);

document.getElementById("game-container")
    .appendChild(bossBanner);

setTimeout(() => bossBanner.remove(), 2200);

}

        portal.x = 730;
        portal.y = platforms[0].y - portal.height;
    }

    // CHALLENGE LEVELS: 5, 15, 25, 35, 45
else if (challengeLevel) {

    platforms.push(
    { x: 0, y: 550, width: 130, height: 22 },
    { x: 200, y: 490, width: 100, height: 22 },
    { x: 370, y: 400, width: 120, height: 22 },
    { x: 560, y: 480, width: 100, height: 22 },
    { x: 710, y: 550, width: 90, height: 22 }
);

    // Horizontal moving platform
    movingPlatforms.push({
        x: 135,
        y: 520,
        width: 60,
        height: 15,
        startX: 135,
        endX: 195,
        speed: 1.4 + difficulty * 0.03,
        dir: 1,
        axis: "X"
    });

    // Vertical moving platform
    movingPlatforms.push({
        x: 305,
        y: 460,
        width: 60,
        height: 15,
        startY: 400,
        endY: 500,
        speed: 1.5 + difficulty * 0.03,
        dir: 1,
        axis: "Y"
    });

    // Second horizontal moving platform
    movingPlatforms.push({
        x: 495,
        y: 440,
        width: 60,
        height: 15,
        startX: 495,
        endX: 555,
        speed: 1.6,
        dir: 1,
        axis: "X"
    });

    // Spikes
    spikes.push(
        { x: 250, y: 474, width: 20, height: 16 },
        { x: 410, y: 384, width: 20, height: 16 },
        { x: 600, y: 464, width: 20, height: 16 }
    );

    portal.y = 480;
}

    
    // NORMAL LEVELS
    else {
        const layouts = [
            // 1. Training grounds
            [[0,550,200], [255,500,280], [590,550,210]],

            // 2. Ascending staircase
            [[0,550,150], [210,490,150],
             [420,430,160], [640,370,160]],

            // 3. Descending staircase
            [[0,550,150], [205,460,150],
             [410,500,160], [630,550,170]],

            // 4. Floating islands
            [[0,550,130], [190,510,120],
             [370,470,120], [550,430,100],
             [700,490,100]],

            // 5. Central valley
            [[0,550,160], [215,470,140],
             [410,550,140], [610,480,190]],

            // 6. Mountain peak
            [[0,550,140], [190,480,130],
             [370,400,130], [550,470,100],
             [700,550,100]],

            // 7. Long bridge
            [[0,550,150], [210,490,380],
             [650,550,150]],

            // 8. Broken bridge
            [[0,550,170], [230,500,100],
             [390,500,100], [550,500,100],
             [710,550,90]],

            // 9. High and low
            [[0,550,140], [195,460,150],
             [400,530,150], [605,440,195]],

            // 10. Twin peaks
            [[0,550,130], [180,460,140],
             [370,520,110], [530,430,120],
             [700,510,100]],

            // 11. Wide battleground
            [[0,550,180], [240,520,320],
             [620,550,180]],

            // 12. Final ascent
            [[0,550,140], [190,510,120],
             [360,450,120], [530,390,120],
             [700,330,100]]
        ];

        const layoutIndex = lvl === 1
            ? 0
            : (lvl - 1) % layouts.length;

        const layout = layouts[layoutIndex];

        layout.forEach(([x, y, width]) => {
            platforms.push({
                x, y, width,
                height: 22
            });
        });

        // Add moving platforms between selected islands
        if (lvl !== 1) {
            const a = platforms[0];
            const b = platforms[1];

            movingPlatforms.push({
                x: a.x + a.width,
                y: Math.min(a.y, b.y) + 25,
                width: 55,
                height: 15,
                startX: a.x + a.width - 15,
                endX: b.x - 35,
                speed: 1.3 + difficulty * 0.03,
                dir: 1,
                axis: "X"
            });
        }

        // Place spikes on intermediate platforms
        if (lvl !== 1) {
            platforms.slice(1, -1).forEach((p, i) => {
                if ((lvl + i) % 3 !== 0) {
                    spikes.push({
                        x: p.x + p.width / 2 - 10,
                        y: p.y - 16,
                        width: 20,
                        height: 16
                    });
                }
            });
        }

        // Exit always sits on the final platform
        const last = platforms[platforms.length - 1];
        portal.y = last.y - portal.height;

        // Starting sword
        if (lvl === 1 && !player.hasPickedUpSword) {
            swordPickup = {
                x: 110,
                y: 525,
                width: 25,
                height: 25
            };
        }
    }



    portal.x = 730;

    if (!bossLevel) {
        setMusicTrack("exploration");
        generateEnemies(lvl);
        generateObstacles(lvl);
    }

    if (
    lvl >= 151 && lvl <= 200 &&
    !bossLevel && platforms.length > 1
) {
        const p = platforms[1];

        lasers.push({
            x: p.x + 10,
            y: p.y - 65,
            width: p.width - 20,
            height: 6,
            timer: 0,
            active: true
        });
    }

    applyDifficultyObstacles(lvl);

    if (
    lvl >= 151 && lvl <= 200 &&
    !bossLevel && platforms.length > 1
) {
        const p = platforms[1];

        crushers.push({
            x: p.x + p.width / 2 - 22,
            y: 80,
            width: 44,
            height: 44,
            startY: 80,
            targetY: p.y - 44,
            state: "idle",
            timer: 0
        });
    }

    // Tutorial spikes
if (lvl === 1 && selectedDifficulty !== "veryEasy") {
    spikes.push({
        x: 660,
        y: 534,
        width: 20,
        height: 16
    });
}

    spawnSecretPortal();
    spawnTreasureChest();
    checkpoint = {
        level: lvl,
        gold: gameState.gold
    };

    updateHUD();
    updateShopButtons();
    saveGame();
}

// ============================================
// PART 5/10 - ENEMY SYSTEM
// ============================================

const indexRegistry = {

    "Forest Destroyer": {
    name: "Forest Destroyer",
    type: "Final Boss",
    gems: 10
},

"Inferno Destroyer": {
    name: "Inferno Destroyer",
    type: "Final Boss",
    gems: 15
},

"Glacial Destroyer": {
    name: "Glacial Destroyer",
    type: "Final Boss",
    gems: 20
},

"Mechanical Destroyer": {
    name: "Mechanical Destroyer",
    type: "Final Boss",
    gems: 25
},

"Supreme Shadow Lord": {
    name: "Supreme Shadow Lord",
    type: "Ultimate Boss",
    gems: 50
},

        lavaGolem: { name: "Lava Golem", type: "Enemy", gems: 4 },
    magmaSlime: { name: "Magma Slime", type: "Enemy", gems: 2 },
    frostKnight: { name: "Frost Knight", type: "Enemy", gems: 4 },
    snowBeast: { name: "Snow Beast", type: "Enemy", gems: 4 },
    combatRobot: { name: "Combat Robot", type: "Enemy", gems: 5 },
    securityBot: { name: "Security Bot", type: "Enemy", gems: 3 },
    mechanicalSpider: { name: "Mechanical Spider", type: "Enemy", gems: 4 },
    shadowBeast: { name: "Shadow Beast", type: "Enemy", gems: 6 },

    iceGolem: { name: "Ice Golem", type: "Enemy", gems: 4 },
    fireBeast: { name: "Fire Beast", type: "Enemy", gems: 3 },
    necromancer: { name: "Necromancer", type: "Enemy", gems: 5 },
    vampire: { name: "Vampire", type: "Enemy", gems: 5 },
    slime: { name: "Slime", type: "Enemy", gems: 1 },
    skeleton: { name: "Skeleton", type: "Enemy", gems: 1 },
    bat: { name: "Bat", type: "Flying Enemy", gems: 1 },
    archer: { name: "Archer", type: "Enemy", gems: 2 },
    ghost: { name: "Ghost", type: "Flying Enemy", gems: 2 },
    demon: { name: "Demon", type: "Flying Enemy", gems: 2 },
    golem: { name: "Golem", type: "Enemy", gems: 3 },
    darkKnight: { name: "Dark Knight", type: "Enemy", gems: 3 },
    saw: { name: "Moving Saw", type: "Obstacle", gems: 2 },
    fire: { name: "Fire Trap", type: "Obstacle", gems: 2 },
    acid: { name: "Lava Pool", type: "Obstacle", gems: 2 },
    boulder: { name: "Falling Boulder", type: "Obstacle", gems: 3 },
    electric: { name: "Electric Trap", type: "Obstacle", gems: 3 },
    disappear: { name: "Disappearing Platform", type: "Obstacle", gems: 3 },
    "Fire Demon": { name: "Fire Demon Boss", type: "Boss", gems: 5 },
    "Skeleton King": { name: "Skeleton King", type: "Boss", gems: 5 },
    "Frost Titan": { name: "Frost Titan", type: "Boss", gems: 6 },
    "War Machine": { name: "War Machine", type: "Boss", gems: 7 },
    "Shadow Lord": { name: "Shadow Lord", type: "Boss", gems: 8 },
    "THE FINAL DESTROYER": { name: "The Final Destroyer", type: "Final Boss", gems: 25 }
};

function showQuestCompletedPopup(quest) {
    let container =
        document.getElementById("quest-popup-container");

    if (!container) {
        container = document.createElement("div");
        container.id = "quest-popup-container";
        document.body.appendChild(container);
    }

    const popup = document.createElement("div");

    popup.className = "quest-completed-popup";

    popup.innerHTML = `
        <div class="quest-popup-title">
            ★ QUEST COMPLETED ★
        </div>

        <h3>${quest.icon} ${quest.name}</h3>

        <p>🪙 ${quest.gold} Gold |
           💎 ${quest.gems} Gems</p>

        <small>Claim your reward in Quests!</small>
    `;

    container.appendChild(popup);

    playSoundEffect("victory");

    setTimeout(() => {
        popup.remove();
    }, 5000);
}

function updateQuestBadge() {
    const button = document.getElementById("quests-btn");

    if (!button) return;

    const worldReward = worldQuests.some(quest =>
        getQuestProgress(quest) >= 50 &&
        !gameState.claimedWorldQuests[quest.id]
    );

    const enemyReward = enemyQuests.some(quest =>
        getEnemyQuestProgress(quest) >= quest.target &&
        !gameState.claimedWorldQuests[quest.id]
    );

    button.classList.toggle(
        "has-discovery",
        worldReward || enemyReward
    );
}

function updateDiscoveryBadge() {

    const button = document.getElementById("gems-btn");

    if (!button) return;

    const hasUnclaimed = Object.keys(indexRegistry).some(
        id => gameState.indexDiscovered[id] &&
              !gameState.indexClaimed[id]
    );

    button.classList.toggle(
        "has-discovery",
        hasUnclaimed
    );
}

function discoverIndex(id) {

    if (!indexRegistry[id]) return;
    if (gameState.indexDiscovered[id]) return;

    gameState.indexDiscovered[id] = true;

    updateDiscoveryBadge();
    saveGame();
}

function claimIndexEntry(id) {
    const entry = indexRegistry[id];
    if (!entry || !gameState.indexDiscovered[id] || gameState.indexClaimed[id]) return;

    gameState.indexClaimed[id] = true;
    gameState.gems += getGemReward(entry.gems, true);

    const gemCounter = document.getElementById("hud-gems");

if (gemCounter) {
    gemCounter.animate([
        {
            transform: "scale(1)",
            color: "#c48aff"
        },
        {
            transform: "scale(1.7)",
            color: "#ffffff",
            textShadow: "0 0 20px #b44dff"
        },
        {
            transform: "scale(1)",
            color: "#c48aff"
        }
    ], {
        duration: 650
    });
}

const gemNotice = document.createElement("div");

gemNotice.className = "gem-reward-notice";
gemNotice.textContent =
    "💎 +" + getGemReward(entry.gems, true) + " Gems";

document.getElementById("game-container")
    .appendChild(gemNotice);

setTimeout(() => gemNotice.remove(), 1800);

    updateHUD();
    updateIndexDisplay();
    saveGame();
}

function claimAllDiscoveryRewards() {
    let totalGems = 0;

    for (const [id, entry] of Object.entries(indexRegistry)) {

        if (
            gameState.indexDiscovered[id] &&
            !gameState.indexClaimed[id]
        ) {
            gameState.indexClaimed[id] = true;
            totalGems += getGemReward(entry.gems, true);
        }
    }

    if (totalGems === 0) return;

    gameState.gems += totalGems;

    const gemNotice = document.createElement("div");

    gemNotice.className = "gem-reward-notice";
    gemNotice.textContent = "💎 +" + totalGems + " Gems";

    document.getElementById("game-container")
        .appendChild(gemNotice);

    setTimeout(() => gemNotice.remove(), 1800);

    playSoundEffect("pickup");

    updateHUD();
    updateShopButtons();
    updateIndexDisplay();
    saveGame();
}

function updateIndexDisplay() {

    updateDiscoveryBadge();

    const list = document.getElementById("index-list");
    if (!list) return;

    const entries = Object.entries(indexRegistry);

    const sections = [
        {
            title: "⚠️ Obstacles",
            className: "obstacles-section",
            items: entries.filter(
                ([id, entry]) => entry.type === "Obstacle"
            )
        },
        {
            title: "⚔️ Enemies",
            className: "enemies-section",
            items: entries.filter(
                ([id, entry]) => entry.type.includes("Enemy")
            )
        },
        {
            title: "💀 Bosses",
            className: "bosses-section",
            items: entries.filter(
                ([id, entry]) => entry.type.includes("Boss")
            )
        }
    ];

    list.innerHTML = sections.map(section => {

        const sortedItems = [...section.items].sort(
            (a, b) => a[1].gems - b[1].gems
        );

        const discoveredCount = sortedItems.filter(
            ([id]) => gameState.indexDiscovered[id]
        ).length;

        return `
            <div class="gem-section ${section.className}">

                <h3 class="gem-section-title">
                    ${section.title}

                    <small>
                        ${discoveredCount}/${sortedItems.length}
                    </small>
                </h3>

                ${sortedItems.map(([id, entry]) => {

                    const discovered =
                        gameState.indexDiscovered[id] === true;

                    const claimed =
                        gameState.indexClaimed[id] === true;

                    if (!discovered) {
                        return `
                            <div class="index-entry locked">
                                <span>Unknown ${entry.type}</span>
                                <button disabled>
                                    Undiscovered
                                </button>
                            </div>
                        `;
                    }

                    const buttonText = claimed
                        ? "Claimed"
                        : `Claim ${getGemReward(entry.gems, true)} Gems`;

                    return `
                        <div class="index-entry">
                            <span>
                                <strong>${entry.name}</strong>
                                <br>${entry.type}
                            </span>

                            <button data-index-id="${id}"
                                ${claimed ? "disabled" : ""}>
                                ${buttonText}
                            </button>
                        </div>
                    `;

                }).join("")}

            </div>
        `;

    }).join("");

        const totalClaimableGems = entries.reduce(
        (total, [id, entry]) => {
            return total + (
                gameState.indexDiscovered[id] &&
                !gameState.indexClaimed[id]
                    ? getGemReward(entry.gems, true)
                    : 0
            );
        },
        0
    );

    const claimAllButton = document.createElement("button");

    claimAllButton.id = "claim-all-discovery";

    claimAllButton.textContent = totalClaimableGems > 0
        ? `💎 Claim All (${totalClaimableGems} Gems)`
        : "No Rewards to Claim";

    claimAllButton.disabled = totalClaimableGems === 0;

    claimAllButton.addEventListener(
        "click",
        claimAllDiscoveryRewards
    );

    list.prepend(claimAllButton);

    list.querySelectorAll("[data-index-id]").forEach(button => {
        button.addEventListener("click", () => {
            claimIndexEntry(button.dataset.indexId);
        });
    });
}

function renderIndex() {
    updateIndexDisplay();
}

const enemyTypes = {

        lavaGolem: {
        hp: 240, speed: 0.4, damage: 35,
        reward: 25, color: "#ff5500"
    },

    magmaSlime: {
        hp: 85, speed: 0.8, damage: 20,
        reward: 12, color: "#ff8800"
    },

    frostKnight: {
        hp: 180, speed: 0.75, damage: 32,
        reward: 22, color: "#aaddff"
    },

    snowBeast: {
        hp: 200, speed: 0.9, damage: 35,
        reward: 25, color: "#eeeeff"
    },

    combatRobot: {
        hp: 250, speed: 0.65, damage: 40,
        reward: 30, color: "#8899aa"
    },

    securityBot: {
        hp: 140, speed: 1.1, damage: 30,
        reward: 22, color: "#44ccff"
    },

    mechanicalSpider: {
        hp: 160, speed: 1.3, damage: 35,
        reward: 28, color: "#555566"
    },

    shadowBeast: {
        hp: 300, speed: 1.2, damage: 50,
        reward: 40, color: "#7722bb"
    },
    slime: {
        hp: 35, speed: 0.55, damage: 8,
        reward: 4, color: "#72e34b"
    },
    skeleton: {
        hp: 65, speed: 0.75, damage: 15,
        reward: 8, color: "#eeeecc"
    },
    bat: {
        hp: 25, speed: 0.65, damage: 8,
        reward: 6, color: "#9933cc"
    },
    archer: {
        hp: 40, speed: 0.5, damage: 12,
        reward: 8, color: "#aa6622"
    },
    ghost: {
        hp: 50, speed: 0.8, damage: 15,
        reward: 8, color: "#99ddff"
    },
    demon: {
        hp: 100, speed: 0.65, damage: 25,
        reward: 10, color: "#ff4422"
    },
    golem: {
        hp: 180, speed: 0.35, damage: 30,
        reward: 20, color: "#777777"
    },
    darkKnight: {
        hp: 140, speed: 0.85, damage: 25,
        reward: 15, color: "#552277"
    },
        iceGolem: {
        hp: 220, speed: 0.3, damage: 35,
        reward: 25, color: "#55ddff"
    },
    fireBeast: {
        hp: 130, speed: 1.0, damage: 28,
        reward: 18, color: "#ff5500"
    },
    necromancer: {
        hp: 90, speed: 0.45, damage: 22,
        reward: 20, color: "#aa44ff"
    },
    vampire: {
        hp: 115, speed: 0.9, damage: 30,
        reward: 20, color: "#990022"
    }
};

function createEnemy(type, x, y) {
    const d = enemyTypes[type];
    const iceWorldMultiplier =
    gameState.level >= 101 &&
    gameState.level <= 150 ? 1.5 : 1;

const hp = Math.round(
    (d.hp + Math.min(gameState.level, 25) * 2) *
    getDifficulty().enemyHealth *
    iceWorldMultiplier
);

    const canFly = ["bat", "ghost", "demon"].includes(type);
    const flyingHeight = {
        bat: random(300, 390),
        ghost: random(330, 430),
        demon: random(360, 440)
    }[type];

    return {
        type,
        x,
        y: canFly ? flyingHeight : y,
        width: ["golem", "iceGolem"].includes(type) ? 38 : 26,
height: ["golem", "iceGolem"].includes(type) ? 48 : 32,
        hp: type === "skeleton" && selectedDifficulty === "medium"
    ? 75 : hp,

maxHp: type === "skeleton" && selectedDifficulty === "medium"
    ? 75 : hp,
        speed: d.speed,
        damage: d.damage,
        reward: Math.max(1, Math.round(d.reward * 0.75)),
        minX: Math.max(0, x - 60),
        maxX: Math.min(770, x + 60),
        dir: 1,
        attackCooldown: random(20, 90),
        floatOffset: random(0, 6),
        flash: 0
    };
}

function generateEnemies(lvl) {

    const world = Math.floor((lvl - 1) / 50);

    const worldEnemies = [
    // Enchanted Forest
    ["slime", "skeleton", "archer", "golem"],

    // Volcano
    ["demon", "fireBeast", "lavaGolem", "magmaSlime"],

    // Ice Castle
    ["iceGolem", "frostKnight", "snowBeast"],

    // Robot Factory
    ["combatRobot", "securityBot", "mechanicalSpider"],

    // Shadow Realm
    ["bat", "ghost", "darkKnight", "necromancer", "vampire", "shadowBeast"]
];

    const types = worldEnemies[world];
    const worldLevel = ((lvl - 1) % 50) + 1;

const count = Math.min(
    5, 1 + Math.floor(worldLevel / 8)
);

    for (let i = 0; i < count; i++) {
        const type = types[(lvl + i * 3) % types.length];

        const x = 300 + i * 85;
        const enemyId = `${lvl}:${i}:${type}`;

        if (!gameState.defeatedInLevel.includes(enemyId)) {
            const enemy = createEnemy(type, x, 500 - (i % 2) * 25);

            // Flying enemies keep their flying height
            if (!["bat", "ghost", "demon"].includes(type)) {
                // Find the closest platform
                const platform = platforms.reduce((closest, p) => {
                    const distance = Math.max(
                        p.x - x,
                        0,
                        x - (p.x + p.width)
                    );

                    if (!closest || distance < closest.distance) {
                        return { platform: p, distance };
                    }

                    return closest;
                }, null).platform;

                // Place enemy on top of the platform
                enemy.x = clamp(
                    x,
                    platform.x,
                    platform.x + platform.width - enemy.width
                );

                enemy.y = platform.y - enemy.height;
            }

            enemy.levelEnemyId = enemyId;
            monsters.push(enemy);
        }
    }
}


const defeatRings = [];

function enemyDefeatEffect(m) {

    const world = Math.floor(
        (gameState.level - 1) / 50
    );

    const colors = [
        "#88dd55",
        "#ff7722",
        "#77ddff",
        "#33eeff",
        "#bb66ff"
    ];

    const color = colors[world] || "#ffffff";

    const x = m.x + m.width / 2;
    const y = m.y + m.height / 2;

    questBurst(x, y, color, 10);
    questBurst(x, y, "#ffdd55", 6);

    defeatRings.push({
        x, y, color,
        radius: 5,
        life: 20
    });
}

function drawDefeatRings() {

    ctx.save();
    ctx.shadowBlur = 0;

    for (let i = defeatRings.length - 1; i >= 0; i--) {

        const r = defeatRings[i];

        r.radius += 1.8;
        r.life--;

        ctx.globalAlpha = Math.max(0, r.life / 20);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (r.life <= 0) {
            defeatRings.splice(i, 1);
        }
    }

    ctx.restore();
}


function removeDefeatedEnemies() {

    // Protect tutorial enemies until the sword is collected
if (gameState.level === 1 && !player.hasPickedUpSword) {
    for (const m of monsters) {
        m.hp = m.maxHp;
    }
    return;
}

    for (let i = monsters.length - 1; i >= 0; i--) {
        if (monsters[i].hp <= 0) {
            initGameMusic();
            playSoundEffect("coin");
            discoverIndex(monsters[i].type);
if (monsters[i].levelEnemyId && !gameState.defeatedInLevel.includes(monsters[i].levelEnemyId)) {
    gameState.defeatedInLevel.push(monsters[i].levelEnemyId);
}

gameState.gold += getGoldReward(
    monsters[i].reward, true
);

recordEnemyQuestKill(monsters[i].type);
saveGame();
            
            enemyDefeatEffect(monsters[i]);

questText(
    monsters[i].x + monsters[i].width / 2,
    monsters[i].y - 15,
    "+$" + monsters[i].reward,
    "#ffda33"
);
            monsters.splice(i, 1);
            
            updateHUD();
        }
    }

    
}


function updateGroundEnemy(m) {

    const followsPlayer = [
        "skeleton",
        "darkKnight"
    ].includes(m.type);

    const surfaces = platforms.concat(movingPlatforms);

    const distance = player.x - m.x;
    const feet = m.y + m.height;

    const ground = surfaces.find(p =>
        Math.abs(feet - p.y) < 2 &&
        m.x + m.width > p.x &&
        m.x < p.x + p.width
    );

    m.vy = m.vy || 0;
    m.jumpCooldown = Math.max(
        0, (m.jumpCooldown || 0) - 1
    );

    if (followsPlayer) {

        m.dir = distance >= 0 ? 1 : -1;

        if (ground) {

            const edge = m.dir === 1
                ? ground.x + ground.width
                : ground.x;

            const center = m.x + m.width / 2;

            const nearEdge =
                Math.abs(center - edge) < 30;

            const target = surfaces.find(p => {

                if (p === ground) return false;

                const gap = m.dir === 1
                    ? p.x - edge
                    : edge - (p.x + p.width);

                const rise = ground.y - p.y;

                return (
                    gap >= 0 &&
                    gap <= 85 &&
                    rise <= 100 &&
                    rise >= -100
                );
            });

            if (
                nearEdge &&
                target &&
                m.jumpCooldown === 0
            ) {
                m.jumpPrepare = (m.jumpPrepare || 0) + 1;

if (m.jumpPrepare < 45) {
    return;
}

m.vy = -9;
m.jumpCooldown = 150;
m.jumpDirection = m.dir;
                m.jumpPrepare = 0;
            } else {
                m.jumpPrepare = 0;
            }
        } else {
            m.jumpPrepare = 0;
        }

        if (!ground || m.vy < 0) {

            m.x += (m.jumpDirection || m.dir)
                * Math.max(m.speed, 2.4);

        } else if (Math.abs(distance) > 25) {

            m.x += m.speed * m.dir;
        }

    } else {

        // Patrolling enemies stay on platforms.
        const nextX = m.x + m.speed * m.dir;

        if (ground && (
            nextX < ground.x ||
            nextX + m.width > ground.x + ground.width ||
            nextX < m.minX ||
            nextX > m.maxX
        )) {
            m.dir *= -1;
        } else {
            m.x = nextX;
        }
    }

    // Gravity
    const previousFeet = m.y + m.height;

    m.vy = Math.min(m.vy + 0.32, 7);
    m.y += m.vy;

    // Land on platforms
    if (m.vy >= 0) {

        let landing = null;

        for (const p of surfaces) {

            if (
                m.x + m.width > p.x &&
                m.x < p.x + p.width &&
                previousFeet <= p.y + 1 &&
                m.y + m.height >= p.y
            ) {
                if (!landing || p.y < landing.y) {
                    landing = p;
                }
            }
        }

        if (landing) {
            m.y = landing.y - m.height;
            m.vy = 0;
            m.jumpDirection = 0;
        }
    }

    // Recover enemies that fall out of the map
    if (m.y > canvas.height + 50) {

        const p = platforms[1] || platforms[0];

        if (p) {
            m.x = p.x + p.width / 2 - m.width / 2;
            m.y = p.y - m.height;
            m.vy = 0;
            m.jumpDirection = 0;
        }
    }
}


function updateMonsters() {
    
    for (const m of monsters) {

        // Keep tutorial enemies stationary and harmless
if (
    gameState.level === 1 &&
    !isTutorialFinished()
) {
    m.vy = 0;

    if (m.flash > 0) m.flash--;

    continue;
}

        const distance = player.x - m.x;

        if (["bat", "ghost", "demon"].includes(m.type)) {
            m.floatOffset += m.type === "bat" ? 0.07 : 0.04;

            m.dir = distance >= 0 ? 1 : -1;
            m.x += m.speed * m.dir;

            const targetY = m.type === "bat"
                ? player.y - 100
                : player.y - 80;
            const hoverY = Math.sin(m.floatOffset) * (m.type === "bat" ? 8 : 5);

            m.y += clamp(targetY + hoverY - m.y, -1.2, 1.2);
        }


else {
    updateGroundEnemy(m);
}


        const projectileTypes = {
    archer: {
        type: "arrow",
        speed: 5,
        cooldown: 100
    },
    demon: {
        type: "fire",
        speed: 4,
        cooldown: 140
    },
    frostKnight: {
        type: "ice",
        speed: 5,
        cooldown: 130
    },
    securityBot: {
        type: "laser",
        speed: 7,
        cooldown: 150
    },
    necromancer: {
        type: "shadow",
        speed: 4,
        cooldown: 120
    }
};

const projectile = projectileTypes[m.type];

if (projectile && m.attackCooldown <= 0) {
    if (
        Math.abs(distance) < 350 &&
        Math.abs(
            player.y + player.height / 2 -
            (m.y + m.height / 2)
        ) < 45
    ) {
        arrows.push({
            x: m.x + m.width / 2,
            y: m.y + m.height / 2,
            width: projectile.type === "laser" ? 22 : 12,
            height: projectile.type === "arrow" ? 5 : 10,
            vx: distance > 0
                ? projectile.speed
                : -projectile.speed,
            damage: m.damage,
            enemyArrow: true,
            projectileType: projectile.type
        });

        m.attackCooldown = projectile.cooldown;
    }
}

        if (m.attackCooldown > 0) {
            m.attackCooldown--;
        }

        if (m.flash > 0) m.flash--;

        if (checkOverlap(getPlayerHitbox(), m)) {
            damagePlayer(m.damage);
        }
    }

    removeDefeatedEnemies();
}

// ============================================
// ENEMY RENDERING
// ============================================

function drawIceEnemy(m, flash) {

    const t = performance.now() / 300;
    const walk = Math.sin(t) * 1.5;
    const breathe = 0;
    const pulse = 1;

    ctx.save();
    ctx.scale(m.width / 30, m.height / 40);

    function poly(points, color, outline = "#183b60") {
        ctx.fillStyle = flash ? "#ffffff" : color;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1;

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    function glow(x, y, w, h, color) {
        ctx.shadowColor = color;
        ctx.shadowBlur = lowGraphicsMode ? 0 : 8;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
        ctx.shadowBlur = 0;
    }

    function crystal(x, y, w, h) {

        poly([
            [x, y - h],
            [x + w, y - h * 0.3],
            [x + w * 0.6, y + h * 0.3],
            [x - w * 0.6, y + h * 0.3],
            [x - w, y - h * 0.3]
        ], "#65c9f5");

        poly([
            [x, y - h],
            [x, y + h * 0.3],
            [x - w, y - h * 0.3]
        ], "#d6faff");
    }

    // Floating snow particles
    for (let i = 0; i < (lowGraphicsMode ? 2 : 7); i++) {

        const angle = t * 0.3 + i * Math.PI * 2 / 7;

        ctx.globalAlpha = 0.4 + pulse * 0.4;
        ctx.fillStyle = "#cceeff";

        ctx.beginPath();
        ctx.arc(
            Math.cos(angle) * (19 + i % 3),
            Math.sin(angle) * 22,
            1.2,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // =====================================
    // ICE GOLEM
    // =====================================

    if (m.type === "iceGolem") {

        ctx.translate(0, breathe);

        // Back crystals
        crystal(-11, -10, 5, 17);
        crystal(0, -13, 6, 22);
        crystal(11, -10, 5, 17);

        // Heavy legs
        for (const side of [-1, 1]) {

            const step = walk * side;

            poly([
                [side * 3, 8],
                [side * 12, 8],
                [side * 14, 19 + step],
                [side * 3, 19 + step]
            ], "#368bb9");

            crystal(side * 8, 16 + step, 4, 5);
        }

        // Massive crystal arms
        for (const side of [-1, 1]) {

            ctx.save();
            ctx.translate(side * 14, -6);
            ctx.rotate(walk * side * 0.06);

            crystal(0, -4, 7, 11);

            poly([
                [-6, -1],
                [6, -1],
                [8, 13],
                [0, 17],
                [-8, 13]
            ], "#419ed0");

            crystal(0, 10, 6, 7);

            ctx.restore();
        }

        // Crystal torso
        poly([
            [-12, -12],
            [12, -12],
            [16, 1],
            [10, 13],
            [-10, 13],
            [-16, 1]
        ], "#2875a8");

        poly([
            [-10, -9],
            [0, -3],
            [-7, 10],
            [-14, 1]
        ], "#86dfff");

        poly([
            [10, -9],
            [14, 1],
            [7, 10],
            [0, -3]
        ], "#4ba8df");

        // Pulsating energy core
        ctx.save();
        ctx.scale(pulse, pulse);
        ctx.shadowColor = "#00eeff";
        ctx.shadowBlur = lowGraphicsMode ? 0 : 14;

        poly([
            [0, -6],
            [5, 0],
            [0, 7],
            [-5, 0]
        ], "#c8ffff");

        ctx.restore();

        // Head
        poly([
            [-9, -19],
            [9, -19],
            [11, -10],
            [6, -6],
            [-6, -6],
            [-11, -10]
        ], "#68c6ed");

        glow(-7, -15, 5, 3, "#ffffff");
        glow(2, -15, 5, 3, "#ffffff");

        // Frozen jaw
        poly([
            [-6, -10],
            [6, -10],
            [4, -7],
            [-4, -7]
        ], "#163b59");
    }

    // =====================================
    // FROST KNIGHT
    // =====================================

    else if (m.type === "frostKnight") {

        // Animated cape
        poly([
            [-8, -12],
            [-16, 4],
            [-19 + walk, 20],
            [-5, 15],
            [3, -10]
        ], "#164b91");

        // Armored legs
        for (const side of [-1, 1]) {

            poly([
                [side * 2, 8],
                [side * 9, 8],
                [side * 10, 19 + walk * side],
                [side * 2, 19 + walk * side]
            ], "#679ac1");
        }

        // Chest armor
        poly([
            [-11, -9],
            [11, -9],
            [9, 9],
            [0, 13],
            [-9, 9]
        ], "#a5d9f5");

        poly([
            [-8, -7],
            [0, -2],
            [8, -7],
            [5, 5],
            [0, 9],
            [-5, 5]
        ], "#3978a8");

        glow(-2, 0, 4, 5, "#66eeff");

        // Spiked shoulder armor
        crystal(-12, -5, 5, 10);
        crystal(12, -5, 5, 10);

        // Helmet
        poly([
            [-10, -18],
            [0, -23],
            [10, -18],
            [10, -9],
            [0, -5],
            [-10, -9]
        ], "#b7e4ff");

        // Helmet horns
        crystal(-9, -17, 3, 9);
        crystal(9, -17, 3, 9);

        // Dark visor
        poly([
            [-8, -16],
            [8, -16],
            [5, -11],
            [-5, -11]
        ], "#102a46");

        glow(-6, -15, 4, 2, "#00eeff");
        glow(2, -15, 4, 2, "#00eeff");

        // Shield
        poly([
            [-19, -5],
            [-9, -7],
            [-7, 5],
            [-14, 13],
            [-21, 5]
        ], "#4088bc");

        crystal(-14, 2, 4, 7);

        // Animated sword arm
        ctx.save();
        ctx.translate(13, 1);
        ctx.rotate(Math.sin(t) * 0.15);

        ctx.fillStyle = "#709ab9";
        ctx.fillRect(-3, -5, 7, 12);

        // Sword handle
        ctx.fillStyle = "#193f65";
        ctx.fillRect(3, 3, 4, 10);

        ctx.fillStyle = "#b5eaff";
        ctx.fillRect(-2, 1, 14, 3);

        // Ice blade
        ctx.shadowColor = "#44ddff";
        ctx.shadowBlur = lowGraphicsMode ? 0 : 10;

        poly([
            [2, 1],
            [1, -15],
            [5, -30],
            [10, -15],
            [8, 1]
        ], "#bafaff");

        poly([
            [5, -30],
            [5, 1],
            [1, -15]
        ], "#4dbfea");

        ctx.restore();
    }

    // =====================================
    // SNOW BEAST
    // =====================================

    else if (m.type === "snowBeast") {

        ctx.translate(0, breathe);

        // Large feet
        for (const side of [-1, 1]) {

            const step = walk * side;

            poly([
                [side * 3, 8],
                [side * 12, 8],
                [side * 15, 18 + step],
                [side * 2, 18 + step]
            ], "#b9d9ed");

            // Foot claws
            for (let i = 0; i < 3; i++) {

                const x = side * 8 + i * 3 - 3;

                poly([
                    [x - 1, 17 + step],
                    [x + 2, 17 + step],
                    [x, 21 + step]
                ], "#427ea9");
            }
        }

        // Shaggy fur body
        poly([
            [-12, -10],
            [-17, -3],
            [-13, 1],
            [-17, 5],
            [-12, 9],
            [-14, 13],
            [-5, 16],
            [0, 13],
            [5, 16],
            [14, 13],
            [12, 9],
            [17, 5],
            [13, 1],
            [17, -3],
            [12, -10]
        ], "#e6f5ff");

        // Chest fur
        poly([
            [-8, -5],
            [8, -5],
            [10, 5],
            [4, 12],
            [0, 8],
            [-4, 12],
            [-10, 5]
        ], "#aacfe7");

        // Long swinging arms
        for (const side of [-1, 1]) {

            ctx.save();
            ctx.translate(side * 13, -5);
            ctx.rotate(walk * side * 0.09);

            poly([
                [-5, -4],
                [5, -4],
                [8, 4],
                [5, 8],
                [7, 13],
                [0, 17],
                [-7, 13],
                [-5, 8],
                [-8, 4]
            ], "#d8efff");

            // Sharp ice claws
            for (let i = 0; i < 3; i++) {

                const x = -4 + i * 4;

                poly([
                    [x - 2, 12],
                    [x + 2, 12],
                    [x, 21]
                ], "#64b9e8");
            }

            ctx.restore();
        }

        // Frozen horns
        crystal(-10, -17, 4, 12);
        crystal(10, -17, 4, 12);

        // Head
        poly([
            [-11, -18],
            [-6, -23],
            [0, -20],
            [6, -23],
            [11, -18],
            [13, -10],
            [7, -5],
            [-7, -5],
            [-13, -10]
        ], "#f0faff");

        // Dark face
        poly([
            [-9, -16],
            [9, -16],
            [7, -8],
            [0, -5],
            [-7, -8]
        ], "#355d80");

        // Glowing eyes
        glow(-7, -15, 4, 3, "#00ddff");
        glow(3, -15, 4, 3, "#00ddff");

        // Animated mouth
        ctx.fillStyle = "#102030";
        ctx.fillRect(-6, -9, 12, 4 + pulse);

        // Fangs
        for (const x of [-5, 3]) {

            poly([
                [x, -9],
                [x + 3, -9],
                [x + 1.5, -4]
            ], "#ffffff");
        }

        // Frost breath
        for (let i = 0; i < 5; i++) {

            const drift = (t * 2 + i * 5) % 25;

            ctx.globalAlpha = (1 - drift / 25) * 0.5;
            ctx.fillStyle = "#bceeff";

            ctx.beginPath();
            ctx.arc(
                9 + drift,
                -7 + Math.sin(t + i) * 3,
                2 + drift * 0.1,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }

        ctx.globalAlpha = 1;
    }

    ctx.restore();
}

function drawRobotEnemy(m, flash) {

    const t = gameState.frame * 0.075 + m.x * 0.025;
    const walk = Math.sin(t) * 1.5;
    const pulse = 1;

    ctx.save();
    ctx.scale(m.width / 30, m.height / 40);

    // =====================================
    // SHARED ROBOT DRAWING FUNCTIONS
    // =====================================

    const metal = ctx.createLinearGradient(-18, -20, 18, 20);

    metal.addColorStop(0, "#dce5ee");
    metal.addColorStop(0.35, "#8899aa");
    metal.addColorStop(0.7, "#536474");
    metal.addColorStop(1, "#293440");

    function armor(points, color = metal) {

        ctx.fillStyle = flash ? "#ffffff" : color;
        ctx.strokeStyle = "#202b36";
        ctx.lineWidth = 1.2;

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    function glow(x, y, w, h, color) {

        ctx.save();

        ctx.shadowColor = color;
        ctx.shadowBlur = lowGraphicsMode ? 0 : 9 * pulse;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);

        ctx.restore();
    }

    function circle(x, y, radius, color) {

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    function joint(x, y, radius = 3) {

        circle(x, y, radius, "#202933");
        circle(x, y, radius * 0.65, "#aab9c7");
        circle(x, y, radius * 0.3, "#465564");
    }

    function piston(x1, y1, x2, y2) {

        ctx.lineCap = "round";

        ctx.strokeStyle = "#25313d";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = "#b8c6d4";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    function reactor(x, y, radius, color) {

        circle(x, y, radius + 3, "#202a35");
        circle(x, y, radius + 1, "#788999");

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 0.5);

        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;

        for (let i = 0; i < 4; i++) {

            ctx.rotate(Math.PI / 2);

            ctx.beginPath();
            ctx.arc(0, 0, radius + 1, 0, 0.8);
            ctx.stroke();
        }

        ctx.restore();

        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = lowGraphicsMode ? 0 : 12 * pulse;

        circle(x, y, radius * pulse, color);
        circle(x, y, radius * 0.35, "#ffffff");

        ctx.restore();
    }

    // =====================================
    // COMBAT ROBOT
    // =====================================

    if (m.type === "combatRobot") {

        const energy = "#ff3333";

        // Animated hydraulic legs
        for (const side of [-1, 1]) {

            const step = walk * side;

            piston(
                side * 7, 8,
                side * 9, 17 + step
            );

            joint(side * 8, 13 + step / 2);

            armor([
                [side * 3, 12],
                [side * 12, 12],
                [side * 14, 20 + step],
                [side * 3, 20 + step]
            ]);

            glow(
                side * 8 - 2,
                16 + step,
                4, 2, energy
            );
        }

        // Mechanical shoulder joints
        joint(-15, -7, 5);
        joint(15, -7, 5);

        // Heavy armored torso
        armor([
            [-15, -12],
            [15, -12],
            [13, 7],
            [8, 12],
            [-8, 12],
            [-13, 7]
        ]);

        // Chest plating
        armor([
            [-12, -9],
            [-5, -5],
            [-7, 6],
            [-12, 3]
        ], "#455566");

        armor([
            [12, -9],
            [5, -5],
            [7, 6],
            [12, 3]
        ], "#455566");

        // Rotating reactor core
        reactor(0, 0, 5, energy);

        // Left mechanical arm
        ctx.save();
        ctx.translate(-16, -5);
        ctx.rotate(walk * 0.06);

        armor([
            [-5, -5],
            [4, -5],
            [5, 8],
            [-5, 8]
        ]);

        joint(0, 9);

        armor([
            [-5, 8],
            [5, 8],
            [6, 15],
            [-6, 15]
        ], "#394957");

        glow(-3, 11, 6, 2, energy);

        ctx.restore();

        // Animated plasma cannon
        ctx.save();
        ctx.translate(16, -5);
        ctx.rotate(Math.sin(t * 0.7) * 0.12);

        armor([
            [-4, -5],
            [5, -5],
            [7, 5],
            [-4, 5]
        ]);

        armor([
            [-3, 3],
            [15, 3],
            [17, 11],
            [-3, 11]
        ], "#405060");

        // Cannon barrels
        ctx.fillStyle = "#19232d";
        ctx.fillRect(12, 4, 7, 3);
        ctx.fillRect(12, 8, 7, 3);

        glow(17, 4, 3, 3, energy);
        glow(17, 8, 3, 3, energy);

        // Charging energy
        circle(7, 7, 2 * pulse, energy);

        ctx.restore();

        // Armored helmet
        armor([
            [-11, -22],
            [11, -22],
            [13, -13],
            [8, -9],
            [-8, -9],
            [-13, -13]
        ]);

        // Black visor
        ctx.fillStyle = "#111820";
        ctx.fillRect(-10, -19, 20, 6);

        glow(-8, -17, 7, 2, energy);
        glow(1, -17, 7, 2, energy);

        // Helmet vents
        for (let i = 0; i < 3; i++) {

            ctx.fillStyle = "#273440";
            ctx.fillRect(-5 + i * 4, -12, 2, 3);
        }

        // Shoulder warning lights
        glow(-19, -10, 4, 2, energy);
        glow(15, -10, 4, 2, energy);

        // Armor bolts
        joint(-10, -5, 1.5);
        joint(10, -5, 1.5);
        joint(-8, 7, 1.5);
        joint(8, 7, 1.5);
    }

    // =====================================
    // SECURITY BOT
    // =====================================

    else if (m.type === "securityBot") {

        const energy = "#00ddff";

        // Lightweight mechanical legs
        for (const side of [-1, 1]) {

            const step = walk * side;

            piston(
                side * 5, 8,
                side * 8, 18 + step
            );

            joint(side * 7, 13 + step / 2);

            armor([
                [side * 3, 15 + step],
                [side * 10, 15 + step],
                [side * 12, 20 + step],
                [side * 3, 20 + step]
            ]);
        }

        // Sleek patrol armor
        armor([
            [-12, -10],
            [12, -10],
            [10, 6],
            [5, 12],
            [-5, 12],
            [-10, 6]
        ]);

        armor([
            [-9, -7],
            [0, -3],
            [9, -7],
            [6, 7],
            [0, 10],
            [-6, 7]
        ], "#344b5e");

        // Cyan power core
        reactor(0, 1, 4, energy);

        // Animated mechanical arms
        for (const side of [-1, 1]) {

            ctx.save();
            ctx.translate(side * 13, -5);
            ctx.rotate(walk * side * 0.08);

            joint(0, 0, 4);

            armor([
                [-4, -2],
                [4, -2],
                [4, 8],
                [-4, 8]
            ]);

            joint(0, 8, 2.5);

            armor([
                [-4, 8],
                [4, 8],
                [5, 15],
                [-5, 15]
            ], "#42596c");

            glow(-3, 11, 6, 2, energy);

            ctx.restore();
        }

        // Futuristic helmet
        armor([
            [-10, -23],
            [10, -23],
            [14, -18],
            [12, -10],
            [-12, -10],
            [-14, -18]
        ]);

        // Wide digital visor
        ctx.fillStyle = "#081923";
        ctx.fillRect(-11, -19, 22, 7);

        glow(-9, -17, 18, 3, energy);

        // Moving scanner
        const scanner = Math.sin(t * 1.5) * 8;

        glow(scanner - 1, -19, 2, 7, "#ffffff");

        // Animated targeting laser
        ctx.save();

        ctx.globalAlpha = 0.3 + pulse * 0.3;
        ctx.strokeStyle = "#ff3333";
        ctx.lineWidth = 0.8;

        ctx.beginPath();
        ctx.moveTo(11, -15);
        ctx.lineTo(
            29,
            -15 + Math.sin(t * 0.8) * 8
        );
        ctx.stroke();

        ctx.restore();

        // Communications antenna
        ctx.strokeStyle = "#9cabbc";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(7, -23);
        ctx.lineTo(10, -30);
        ctx.stroke();

        circle(
            10, -30, 2,
            Math.sin(t * 2) > 0
                ? "#ff3333"
                : "#552222"
        );

        // Side vents
        for (let i = 0; i < 3; i++) {

            glow(-10, -4 + i * 3, 2, 1, energy);
            glow(8, -4 + i * 3, 2, 1, energy);
        }
    }

    // =====================================
    // MECHANICAL SPIDER
    // =====================================

    else if (m.type === "mechanicalSpider") {

        const energy = "#ff9900";

        // Eight individually animated legs
        for (const side of [-1, 1]) {

            for (let i = 0; i < 4; i++) {

                const step =
                    Math.sin(t + i * Math.PI / 2 +
                    (side === -1 ? Math.PI : 0)) * 4;

                const startX = side * 9;
                const startY = -9 + i * 5;

                const kneeX = side * (19 + i % 2 * 3);
                const kneeY = startY - 9 + step;

                const footX = side * (25 + i % 2 * 3);
                const footY = 15 + step;

                // Upper mechanical leg
                piston(
                    startX, startY,
                    kneeX, kneeY
                );

                // Lower mechanical leg
                piston(
                    kneeX, kneeY,
                    footX, footY
                );

                joint(kneeX, kneeY, 3);

                // Glowing leg joints
                circle(
                    kneeX,
                    kneeY,
                    1.2,
                    energy
                );

                // Sharp metal feet
                armor([
                    [footX - 2, footY - 3],
                    [footX + 2, footY - 3],
                    [footX + side * 3, footY + 4]
                ], "#bac8d6");
            }
        }

        ctx.translate(0, Math.sin(t * 2) * 1.5);

        // Heavy armored abdomen
        armor([
            [-16, -9],
            [-10, -19],
            [10, -19],
            [16, -9],
            [13, 5],
            [7, 10],
            [-7, 10],
            [-13, 5]
        ]);

        // Segmented shell armor
        for (let i = 0; i < 3; i++) {

            armor([
                [-12 + i, -15 + i * 6],
                [12 - i, -15 + i * 6],
                [10 - i, -11 + i * 6],
                [-10 + i, -11 + i * 6]
            ], "#465666");
        }

        // Rotating orange reactor
        reactor(0, -8, 5, energy);

        // Armored head
        armor([
            [-10, 0],
            [10, 0],
            [12, 8],
            [6, 13],
            [-6, 13],
            [-12, 8]
        ], "#566777");

        // Four glowing red eyes
        glow(-8, 3, 4, 3, "#ff3333");
        glow(4, 3, 4, 3, "#ff3333");
        glow(-4, 8, 3, 2, "#ff5555");
        glow(1, 8, 3, 2, "#ff5555");

        // Animated mechanical mandibles
        for (const side of [-1, 1]) {

            ctx.save();
            ctx.translate(side * 6, 11);
            ctx.rotate(
                Math.sin(t * 2) * side * 0.2
            );

            armor([
                [-3, -2],
                [3, -2],
                [side * 5, 6],
                [0, 10],
                [-side * 2, 4]
            ]);

            ctx.restore();
        }

        // Electrical sparks
        ctx.save();

        ctx.strokeStyle = energy;
        ctx.shadowColor = energy;
        ctx.shadowBlur = lowGraphicsMode ? 0 : 6;
        ctx.lineWidth = 1;

        for (let i = 0; i < (lowGraphicsMode ? 1 : 4); i++) {

            const angle = t + i * Math.PI / 2;
            const x = Math.cos(angle) * 14;
            const y = Math.sin(angle) * 12 - 5;

            ctx.globalAlpha =
                Math.max(0, Math.sin(t * 3 + i));

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 3, y - 4);
            ctx.lineTo(x + 1, y - 6);
            ctx.lineTo(x + 5, y - 9);
            ctx.stroke();
        }

        ctx.restore();
    }

    ctx.restore();
}

function drawVolcanoEnemy(m, flash) {

const t = gameState.frame * 0.06;
const walk = Math.sin(t) * 1.5;
const breathe = 0;
const pulse = 1;

    ctx.save();
    ctx.scale(m.width / 30, m.height / 40);

    // =====================================
    // SHARED VOLCANO DRAWING FUNCTIONS
    // =====================================

const magma = "#ff7722";
const rock = "#483330";

    function poly(points, color, outline = "#301517") {

        ctx.fillStyle = flash ? "#ffffff" : color;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1;

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    function circle(x, y, radius, color) {

        ctx.fillStyle = color;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    function glow(x, y, w, h, color) {

        ctx.save();

        ctx.shadowColor = color;
        ctx.shadowBlur = lowGraphicsMode ? 0 : 10 * pulse;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);

        ctx.restore();
    }

    function crack(points) {

        ctx.save();

        ctx.strokeStyle = "#ff5500";
        ctx.shadowColor = "#ff5500";
        ctx.shadowBlur = lowGraphicsMode ? 0 : 7 * pulse;
        ctx.lineWidth = 2.5;

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.stroke();

        ctx.strokeStyle = "#ffdd55";
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ctx.restore();
    }

    function flame(x, y, w, h, offset = 0) {

    ctx.save();
    ctx.translate(x, y);
    ctx.shadowBlur = 0;

    // Outer flame
    ctx.fillStyle = "#ff5500";
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.lineTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.closePath();
    ctx.fill();

    // Inner flame
    ctx.fillStyle = "#ffcc44";
    ctx.beginPath();
    ctx.moveTo(-w * 0.45, 0);
    ctx.lineTo(0, -h * 0.6);
    ctx.lineTo(w * 0.45, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

    function core(x, y, size) {

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(pulse, pulse);

        ctx.shadowColor = "#ff6600";
        ctx.shadowBlur = lowGraphicsMode ? 0 : 14;

        poly([
            [0, -size],
            [size, 0],
            [0, size],
            [-size, 0]
        ], magma, "#ff9900");

        circle(0, 0, size * 0.3, "#ffffbb");

        ctx.restore();
    }

    // =====================================
    // RISING EMBER PARTICLES
    // =====================================

    

    // =====================================
    // DEMON
    // =====================================

    if (m.type === "demon") {

        ctx.translate(0, breathe);

        // Animated demonic wings
        for (const side of [-1, 1]) {

            ctx.save();
            ctx.translate(side * 8, -8);
            ctx.scale(side, 1);
            ctx.rotate(Math.sin(t) * 0.15);

            poly([
                [0, 0],
                [12, -16],
                [26, -23],
                [22, 7],
                [15, 0],
                [10, 12],
                [5, 3]
            ], "#661b20", "#a82b22");

            crack([
                [2, 0],
                [12, -12],
                [22, -19]
            ]);

            ctx.restore();
        }

        // Animated tail
        ctx.strokeStyle = "#9b2218";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(-8, 10);
        ctx.quadraticCurveTo(
            -30,
            18 + walk,
            -26,
            -5 + walk
        );
        ctx.stroke();

        flame(-26, -5 + walk, 4, 11);

        // Armored legs
        for (const side of [-1, 1]) {

            const step = walk * side;

            poly([
                [side * 3, 9],
                [side * 10, 9],
                [side * 13, 20 + step],
                [side * 3, 20 + step]
            ], rock);

            glow(
                side * 7 - 2,
                14 + step,
                4, 2, "#ff6600"
            );
        }

        // Obsidian chest armor
        poly([
            [-12, -10],
            [12, -10],
            [15, 1],
            [8, 13],
            [-8, 13],
            [-15, 1]
        ], rock);

        crack([
            [-10, -7],
            [-4, -2],
            [-8, 7]
        ]);

        crack([
            [10, -7],
            [4, -2],
            [8, 7]
        ]);

        core(0, 1, 5);

        // Swinging armored arms
        for (const side of [-1, 1]) {

            ctx.save();
            ctx.translate(side * 13, -6);
            ctx.rotate(walk * side * 0.08);

            poly([
                [-5, -5],
                [5, -5],
                [7, 6],
                [4, 14],
                [-5, 14],
                [-7, 6]
            ], "#87291e");

            // Burning shoulder spikes
            flame(0, -4, 5, 10, side);

            // Molten claws
            for (let i = 0; i < 3; i++) {

                const x = -4 + i * 4;

                poly([
                    [x - 1, 12],
                    [x + 2, 12],
                    [x, 19]
                ], magma);
            }

            ctx.restore();
        }

        // Burning horns
        for (const side of [-1, 1]) {

            poly([
                [side * 5, -17],
                [side * 15, -31],
                [side * 13, -18],
                [side * 9, -12]
            ], magma);

            flame(
                side * 14,
                -27,
                3,
                8,
                side
            );
        }

        // Demonic helmet
        poly([
            [-10, -21],
            [10, -21],
            [13, -12],
            [6, -6],
            [-6, -6],
            [-13, -12]
        ], rock);

        // Angry glowing eyes
        poly([
            [-9, -17],
            [-2, -14],
            [-3, -12],
            [-9, -14]
        ], "#ffdd33");

        poly([
            [9, -17],
            [2, -14],
            [3, -12],
            [9, -14]
        ], "#ffdd33");

        glow(-8, -15, 4, 2, "#ff9900");
        glow(4, -15, 4, 2, "#ff9900");

        // Mouth and fangs
        ctx.fillStyle = "#190808";
        ctx.fillRect(-6, -10, 12, 4);

        for (const x of [-5, 3]) {

            poly([
                [x, -10],
                [x + 3, -10],
                [x + 1, -5]
            ], "#ffcc88");
        }
    }

    // =====================================
    // FIRE BEAST
    // =====================================

    else if (m.type === "fireBeast") {

        ctx.translate(0, breathe);

        // Animated flaming tail
        ctx.strokeStyle = "#9b3018";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(-15, 3);
        ctx.quadraticCurveTo(
            -31,
            -3,
            -27,
            -17 + walk
        );
        ctx.stroke();

        flame(-27, -17 + walk, 6, 16);

        // Four animated legs
        for (let i = 0; i < 4; i++) {

            const x = -16 + i * 10;

            const step =
                Math.sin(t + i * Math.PI) * 4;

            poly([
                [x - 4, 4],
                [x + 4, 4],
                [x + 5, 17 + step],
                [x - 5, 17 + step]
            ], i % 2 === 0 ? "#65251b" : rock);

            // Molten claws
            for (let j = 0; j < 3; j++) {

                const clawX = x - 4 + j * 4;

                poly([
                    [clawX - 1, 16 + step],
                    [clawX + 2, 16 + step],
                    [clawX + 1, 21 + step]
                ], magma);
            }
        }

        // Muscular beast body
        poly([
            [-20, -8],
            [-10, -15],
            [9, -13],
            [20, -3],
            [16, 10],
            [-17, 10]
        ], "#852b1d");

        // Volcanic back armor
        for (let i = 0; i < 4; i++) {

            const x = -15 + i * 8;

            poly([
                [x - 5, -7],
                [x, -17],
                [x + 5, -8],
                [x + 3, 1],
                [x - 3, 1]
            ], rock);

            flame(x, -13, 4, 10, i);
        }

        // Glowing rib markings
        for (let i = 0; i < 3; i++) {

            const x = -12 + i * 7;

            crack([
                [x, -4],
                [x + 3, 1],
                [x, 7]
            ]);
        }

        // Animated fiery mane
        for (let i = 0; i < 6; i++) {

            const angle =
                -Math.PI / 2 + i * Math.PI / 5;

            ctx.save();

            ctx.translate(
                13 + Math.cos(angle) * 8,
                -10 + Math.sin(angle) * 8
            );

            ctx.rotate(angle + Math.PI / 2);

            flame(
                0,
                0,
                5,
                13 + Math.sin(t + i) * 3,
                i
            );

            ctx.restore();
        }

        // Beast head
        poly([
            [5, -19],
            [18, -22],
            [25, -12],
            [29, -5],
            [23, 3],
            [9, 0],
            [3, -10]
        ], rock);

        // Burning horn
        poly([
            [10, -18],
            [5, -31],
            [17, -21]
        ], magma);

        // Glowing eye
        glow(16, -14, 6, 3, "#ffee33");

        // Animated lower jaw
        const jaw = 3 + Math.sin(t * 2) * 2;

        poly([
            [14, -3],
            [28, -3],
            [25, jaw + 3],
            [15, jaw + 1]
        ], "#541c17");

        // Sharp teeth
        for (let i = 0; i < 3; i++) {

            const x = 17 + i * 4;

            poly([
                [x, -3],
                [x + 3, -3],
                [x + 1, 2]
            ], "#fff0bb");
        }

        // Cosmetic fire breath
        ctx.save();

        for (let i = 0; i < 6; i++) {

            const drift = (t * 4 + i * 4) % 22;

            ctx.globalAlpha =
                (1 - drift / 22) * 0.65;

            circle(
                28 + drift,
                Math.sin(t + i) * 3,
                1 + drift * 0.12,
                i % 2 === 0
                    ? "#ff6600"
                    : "#ffcc33"
            );
        }

        ctx.restore();
    }

    // =====================================
    // LAVA GOLEM
    // =====================================

    else if (m.type === "lavaGolem") {

        ctx.translate(0, breathe * 0.6);

        // Massive volcanic legs
        for (const side of [-1, 1]) {

            const step = walk * side * 0.7;

            poly([
                [side * 3, 9],
                [side * 12, 9],
                [side * 15, 20 + step],
                [side * 3, 20 + step]
            ], rock);

            crack([
                [side * 7, 10],
                [side * 10, 15 + step],
                [side * 6, 20 + step]
            ]);
        }

        // Burning back spikes
        for (let i = 0; i < 3; i++) {

            const x = -10 + i * 10;

            poly([
                [x - 5, -12],
                [x, -27 - i % 2 * 4],
                [x + 5, -12]
            ], rock);

            flame(x, -22, 4, 12, i);
        }

        // Heavy rock arms
        for (const side of [-1, 1]) {

            ctx.save();
            ctx.translate(side * 15, -7);
            ctx.rotate(walk * side * 0.06);

            // Shoulder boulder
            poly([
                [-7, -7],
                [5, -8],
                [9, -1],
                [6, 7],
                [-6, 7],
                [-9, 0]
            ], rock);

            flame(0, -6, 5, 10, side);

            // Giant molten fists
            poly([
                [-6, 5],
                [6, 5],
                [9, 12],
                [7, 19],
                [-7, 19],
                [-9, 12]
            ], rock);

            crack([
                [-4, 7],
                [2, 11],
                [-2, 15],
                [5, 19]
            ]);

            for (let i = 0; i < 3; i++) {

                glow(
                    -5 + i * 4,
                    16,
                    2, 2,
                    "#ff8800"
                );
            }

            ctx.restore();
        }

        // Large volcanic torso
        poly([
            [-14, -13],
            [10, -14],
            [17, -4],
            [14, 9],
            [6, 14],
            [-10, 13],
            [-17, 3]
        ], rock);

        // Individual obsidian plates
        poly([
            [-13, -10],
            [-4, -8],
            [-7, 1],
            [-14, 3]
        ], "#54403a");

        poly([
            [13, -10],
            [4, -8],
            [7, 1],
            [14, 3]
        ], "#4a332e");

        // Animated molten veins
        crack([
            [-13, -10],
            [-5, -3],
            [-11, 5],
            [-5, 12]
        ]);

        crack([
            [13, -10],
            [5, -3],
            [11, 5],
            [5, 12]
        ]);

        // Pulsating magma reactor
        circle(0, 0, 8, "#170b08");

        core(0, 0, 6);

        // Rock head
        poly([
            [-10, -24],
            [8, -25],
            [13, -16],
            [8, -8],
            [-9, -8],
            [-13, -16]
        ], rock);

        crack([
            [0, -24],
            [-3, -19],
            [1, -16]
        ]);

        // Glowing molten eyes
        glow(-8, -19, 6, 3, "#ffcc33");
        glow(2, -19, 6, 3, "#ffcc33");

        // Lava-filled mouth
        ctx.fillStyle = "#190a08";
        ctx.fillRect(-7, -12, 14, 4);

        glow(-5, -11, 10, 1.5, "#ff6600");
    }

    // =====================================
    // MAGMA SLIME
    // =====================================

    else if (m.type === "magmaSlime") {

        // Squash and stretch animation
        const squash = Math.sin(t * 1.5) * 0.12;

        ctx.translate(0, 20);
        ctx.scale(1 + squash, 1 - squash);
        ctx.translate(0, -20);

        // Glowing molten body
        ctx.save();

        ctx.shadowColor = "#ff5500";
        ctx.shadowBlur = lowGraphicsMode ? 0 : 12 * pulse;

        ctx.fillStyle = flash ? "#ffffff" : magma;
        ctx.strokeStyle = "#ff8822";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(-16, 18);

        ctx.bezierCurveTo(
            -21, 7,
            -14, -13,
            -7, -13 + breathe
        );

        ctx.quadraticCurveTo(
            0, -20 + breathe,
            7, -13
        );

        ctx.bezierCurveTo(
            15, -13,
            21, 7,
            16, 18
        );

        ctx.quadraticCurveTo(10, 23, 5, 18);
        ctx.quadraticCurveTo(0, 24, -5, 18);
        ctx.quadraticCurveTo(-10, 23, -16, 18);

        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();

        // Hot liquid center
        ctx.fillStyle = "#ffbb22";

        ctx.beginPath();
        ctx.ellipse(
            0,
            10,
            12,
            7 + breathe,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Floating magma bubbles
        for (let i = 0; i < 6; i++) {

            const rise = (t * 2 + i * 6) % 24;

            const x =
                Math.sin(t * 0.5 + i * 3) * 10;

            const radius = 1.5 + i % 3;

            ctx.globalAlpha = 1 - rise / 24;

            circle(
                x,
                16 - rise,
                radius,
                "#c83c08"
            );

            circle(
                x - radius * 0.3,
                15 - rise,
                radius * 0.4,
                "#ffdd66"
            );
        }

        ctx.globalAlpha = 1;

        // Small flames on top
        flame(-8, -10, 4, 9, 1);
        flame(0, -15, 5, 12, 2);
        flame(8, -10, 4, 9, 3);

        // Animated blinking eyes
        const blink =
            gameState.frame % 150 < 7
                ? 0.8
                : 4.5;

        for (const x of [-7, 7]) {

            ctx.fillStyle = "#35100b";

            ctx.beginPath();
            ctx.ellipse(
                x,
                0,
                3.5,
                blink,
                0,
                0,
                Math.PI * 2
            );
            ctx.fill();

            if (blink > 1) {

                circle(
                    x + 0.5,
                    -1,
                    1.4,
                    "#fff5bb"
                );
            }
        }

        // Animated mouth
        ctx.fillStyle = "#55160b";

        ctx.beginPath();
        ctx.ellipse(
            0,
            7,
            4,
            1.5 + pulse,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Small erupting lava droplets
        for (let i = 0; i < 4; i++) {

            const progress =
                ((t + i * 3) % 12) / 12;

            const x =
                Math.sin(i * 3) * progress * 19;

            const y =
                -12 -
                Math.sin(progress * Math.PI) * 17;

            ctx.globalAlpha = 1 - progress;

            circle(
                x,
                y,
                2 * (1 - progress) + 0.5,
                "#ff9922"
            );
        }

        ctx.globalAlpha = 1;
    }

    ctx.restore();
}

const lowGraphicsMode = true;

function drawEnemiesDetailed(enemyList = monsters) {
    enemyList.forEach(m => {
        const cx = m.x + m.width / 2;
        const cy = m.y + m.height / 2;
        const flash = m.flash > 0;

        ctx.save();
        ctx.translate(cx, cy);

        if (m.dir === -1) {
            ctx.scale(-1, 1);
        }

        ctx.lineWidth = 3;
        ctx.lineCap = "round";

        // Slime: soft dripping body and rounded eyes.
        if (["iceGolem", "frostKnight", "snowBeast"].includes(m.type)) {

    drawIceEnemy(m, flash);

}

else if (
    ["demon", "fireBeast", "lavaGolem", "magmaSlime"]
        .includes(m.type)
) {
    drawVolcanoEnemy(m, flash);
}

else if (m.type === "lavaGolem") {

    // Volcanic rock body
    ctx.fillStyle = flash ? "#ffffff" : "#332222";
    ctx.fillRect(-13, -10, 26, 24);
    ctx.fillRect(-9, -22, 18, 15);
    ctx.fillRect(-20, -8, 8, 22);
    ctx.fillRect(12, -8, 8, 22);

    // Glowing lava cracks
    ctx.strokeStyle = "#ff6600";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.lineTo(3, 0);
    ctx.lineTo(-4, 7);
    ctx.lineTo(7, 14);
    ctx.stroke();

    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(-6, -17, 4, 4);
    ctx.fillRect(3, -17, 4, 4);

    ctx.fillStyle = "#332222";
    ctx.fillRect(-11, 13, 8, 9);
    ctx.fillRect(3, 13, 8, 9);

}

else if (m.type === "magmaSlime") {

    ctx.fillStyle = flash ? "#ffffff" : "#ff5500";

    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffbb00";
    ctx.beginPath();
    ctx.ellipse(0, 7, 10, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#222222";
    ctx.fillRect(-7, -3, 4, 5);
    ctx.fillRect(3, -3, 4, 5);

}

else if (m.type === "frostKnight") {

    // Frozen armor
    ctx.fillStyle = flash ? "#ffffff" : "#77bbee";
    ctx.fillRect(-10, -7, 20, 19);

    ctx.fillStyle = "#cceeff";
    ctx.fillRect(-9, -19, 18, 14);

    ctx.fillStyle = "#224466";
    ctx.fillRect(-7, -15, 14, 4);

    // Ice sword
    ctx.fillStyle = "#aaffff";
    ctx.beginPath();
    ctx.moveTo(13, 10);
    ctx.lineTo(18, -22);
    ctx.lineTo(23, 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#6699bb";
    ctx.fillRect(-9, 12, 7, 8);
    ctx.fillRect(2, 12, 7, 8);

}

else if (m.type === "snowBeast") {

    ctx.fillStyle = flash ? "#ffffff" : "#ddeeff";

    ctx.beginPath();
    ctx.ellipse(0, 3, 14, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -13, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(-19, -4, 9, 19);
    ctx.fillRect(10, -4, 9, 19);

    ctx.fillStyle = "#2277bb";
    ctx.fillRect(-6, -15, 4, 4);
    ctx.fillRect(2, -15, 4, 4);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-11, 13, 8, 8);
    ctx.fillRect(3, 13, 8, 8);

}

else if (
    ["combatRobot", "securityBot", "mechanicalSpider"]
        .includes(m.type)
) {
    drawRobotEnemy(m, flash);
}

else if (m.type === "shadowBeast") {

    ctx.fillStyle = flash ? "#ffffff" : "#180b28";

    ctx.beginPath();
    ctx.moveTo(-15, 16);
    ctx.lineTo(-13, -10);
    ctx.lineTo(-18, -23);
    ctx.lineTo(-4, -15);
    ctx.lineTo(4, -15);
    ctx.lineTo(18, -23);
    ctx.lineTo(13, -10);
    ctx.lineTo(15, 16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#cc55ff";
    ctx.fillRect(-9, -9, 6, 3);
    ctx.fillRect(3, -9, 6, 3);

    ctx.strokeStyle = "#8833cc";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.lineTo(0, 10);
    ctx.lineTo(8, 4);
    ctx.stroke();

}

else if (m.type === "slime") {
            ctx.fillStyle = flash ? "#ffffff" : "#72e34b";
            ctx.strokeStyle = "#3e902d";
            ctx.beginPath();
            ctx.moveTo(-13, 12);
            ctx.quadraticCurveTo(-16, -4, -9, -11);
            ctx.quadraticCurveTo(0, -18, 10, -10);
            ctx.quadraticCurveTo(16, -3, 13, 12);
            ctx.quadraticCurveTo(7, 16, 2, 12);
            ctx.quadraticCurveTo(-4, 18, -13, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#111111";
            ctx.fillRect(-7, -4, 4, 5);
            ctx.fillRect(4, -4, 4, 5);
            ctx.fillStyle = "rgba(255,255,255,.55)";
            ctx.fillRect(-8, -9, 5, 3);
        }

        // Skeleton: skull, rib cage, arm bones, and jaw.
        else if (m.type === "skeleton") {
            ctx.strokeStyle = flash ? "#ffffff" : "#eeeecc";
            ctx.fillStyle = flash ? "#ffffff" : "#eeeecc";

            ctx.beginPath();
            ctx.arc(0, -8, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#333333";
            ctx.fillRect(-5, -11, 3, 4);
            ctx.fillRect(2, -11, 3, 4);

            ctx.fillStyle = ctx.strokeStyle;
            ctx.fillRect(-4, -2, 8, 3);
            ctx.fillRect(-6, 1, 12, 2);

            ctx.strokeStyle = flash ? "#ffffff" : "#eeeecc";
            ctx.beginPath();
            ctx.moveTo(-8, 3); ctx.lineTo(-13, 11);
            ctx.moveTo(8, 3); ctx.lineTo(13, 11);
            ctx.moveTo(0, 3); ctx.lineTo(0, 14);
            ctx.moveTo(-7, 7); ctx.quadraticCurveTo(0, 11, 7, 7);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-5, 14); ctx.lineTo(-7, 20);
            ctx.moveTo(5, 14); ctx.lineTo(7, 20);
            ctx.stroke();
        }

        // Bat: angular wings, ears, and hanging feet.
        else if (m.type === "bat") {
            const wingLift = Math.sin(gameState.frame * .12) * 1.5;
            ctx.fillStyle = flash ? "#ffffff" : "#9933cc";
            ctx.strokeStyle = "#552277";

            ctx.beginPath();
            ctx.moveTo(-5, -7);
            ctx.lineTo(-16, -12 - wingLift);
            ctx.lineTo(-13, -2);
            ctx.lineTo(-20, 5);
            ctx.lineTo(-7, 3);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(5, -7);
            ctx.lineTo(16, -12 - wingLift);
            ctx.lineTo(13, -2);
            ctx.lineTo(20, 5);
            ctx.lineTo(7, 3);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.ellipse(0, 0, 7, 9, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffcc44";
            ctx.fillRect(-4, -3, 3, 3);
            ctx.fillRect(1, -3, 3, 3);

            ctx.strokeStyle = "#9933cc";
            ctx.beginPath();
            ctx.moveTo(-3, 8); ctx.lineTo(-5, 14);
            ctx.moveTo(3, 8); ctx.lineTo(5, 14);
            ctx.stroke();
        }

        // Archer: hood, tunic, quiver, bow, and bow arm.
        else if (m.type === "archer") {
            ctx.fillStyle = flash ? "#ffffff" : "#aa6622";
            ctx.fillRect(-7, -3, 14, 20);

            ctx.fillStyle = flash ? "#ffffff" : "#77441a";
            ctx.beginPath();
            ctx.arc(0, -8, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#111111";
            ctx.fillRect(-5, -9, 3, 3);
            ctx.fillRect(2, -9, 3, 3);

            ctx.strokeStyle = "#5a2e12";
            ctx.beginPath();
            ctx.arc(11, 1, 10, -Math.PI / 2, Math.PI / 2);
            ctx.moveTo(11, -9); ctx.lineTo(11, 11);
            ctx.moveTo(-7, 3); ctx.lineTo(11, 1);
            ctx.stroke();

            ctx.fillStyle = "#ddddaa";
            ctx.fillRect(-11, 2, 4, 14);
            ctx.fillRect(-13, 2, 8, 3);

            ctx.strokeStyle = "#333333";
            ctx.beginPath();
            ctx.moveTo(-4, 17); ctx.lineTo(-7, 22);
            ctx.moveTo(4, 17); ctx.lineTo(7, 22);
            ctx.stroke();
        }

        // Ghost: translucent floaty body with curling tail.
        else if (m.type === "ghost") {
            ctx.fillStyle = flash ? "#ffffff" : "rgba(153,221,255,.82)";
            ctx.strokeStyle = "#66aacc";
            ctx.beginPath();
            ctx.moveTo(-11, 12);
            ctx.lineTo(-11, -5);
            ctx.quadraticCurveTo(-11, -15, 0, -16);
            ctx.quadraticCurveTo(12, -15, 11, -5);
            ctx.lineTo(11, 12);
            ctx.quadraticCurveTo(5, 7, 2, 14);
            ctx.quadraticCurveTo(-4, 7, -11, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#223344";
            ctx.fillRect(-6, -8, 4, 5);
            ctx.fillRect(3, -8, 4, 5);
            ctx.beginPath();
            ctx.ellipse(0, 1, 4, 3, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Demon: red muscular body, horns, tail, and glowing eyes.
        else if (m.type === "demon") {
            ctx.fillStyle = flash ? "#ffffff" : "#c73524";
            ctx.beginPath();
            ctx.ellipse(0, 3, 10, 13, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(0, -10, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#3a1818";
            ctx.beginPath();
            ctx.moveTo(-6, -16); ctx.lineTo(-13, -23); ctx.lineTo(-8, -12);
            ctx.moveTo(6, -16); ctx.lineTo(13, -23); ctx.lineTo(8, -12);
            ctx.fill();

            ctx.fillStyle = "#ffcc00";
            ctx.fillRect(-5, -12, 3, 3);
            ctx.fillRect(2, -12, 3, 3);

            ctx.strokeStyle = "#ff4422";
            ctx.beginPath();
            ctx.moveTo(9, 8);
            ctx.quadraticCurveTo(20, 16, 15, 20);
            ctx.stroke();

            ctx.strokeStyle = "#88220f";
            ctx.beginPath();
            ctx.moveTo(-9, 4); ctx.lineTo(-16, 11);
            ctx.moveTo(9, 4); ctx.lineTo(16, 11);
            ctx.stroke();
        }

        // Golem: blocky stone form with seams and heavy arms.
        else if (m.type === "golem") {
            ctx.fillStyle = flash ? "#ffffff" : "#777777";
            ctx.strokeStyle = "#444444";

            ctx.beginPath();
            ctx.moveTo(-14, -14);
            ctx.lineTo(14, -14);
            ctx.lineTo(12, 18);
            ctx.lineTo(-12, 18);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#555555";
            ctx.fillRect(-19, -6, 7, 19);
            ctx.fillRect(12, -6, 7, 19);

            ctx.fillStyle = "#111111";
            ctx.fillRect(-7, -8, 4, 4);
            ctx.fillRect(3, -8, 4, 4);

            ctx.strokeStyle = "#555555";
            ctx.beginPath();
            ctx.moveTo(0, -14); ctx.lineTo(0, 18);
            ctx.moveTo(-12, 2); ctx.lineTo(12, 2);
            ctx.stroke();
        }

        // Dark Knight: armored helmet, cape, sword, and shield.
        else if (m.type === "darkKnight") {
            ctx.fillStyle = flash ? "#ffffff" : "#552277";
            ctx.beginPath();
            ctx.moveTo(-10, -14); ctx.lineTo(10, -14);
            ctx.lineTo(8, 18); ctx.lineTo(-8, 18);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = flash ? "#ffffff" : "#301447";
            ctx.fillRect(-8, -15, 16, 10);

            ctx.fillStyle = "#ff8844";
            ctx.fillRect(-5, -11, 3, 2);
            ctx.fillRect(2, -11, 3, 2);

            ctx.strokeStyle = "#c9b5d8";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(9, -4); ctx.lineTo(16, 16);
            ctx.stroke();

            ctx.fillStyle = "#3b2350";
            ctx.fillRect(-17, 0, 8, 12);

            ctx.strokeStyle = "#8c70a6";
            ctx.lineWidth = 2;
            ctx.strokeRect(-17, 0, 8, 12);

            ctx.fillStyle = "#240c35";
            ctx.beginPath();
            ctx.moveTo(-7, 8); ctx.lineTo(-14, 20); ctx.lineTo(5, 16);
            ctx.fill();
        }

                // New enemy designs
        else if (["iceGolem", "fireBeast", "necromancer", "vampire"].includes(m.type)) {
            const colors = {
                iceGolem: "#55ddff",
                fireBeast: "#ff5500",
                necromancer: "#aa44ff",
                vampire: "#990022"
            };

            ctx.fillStyle = flash ? "#ffffff" : colors[m.type];

            if (m.type === "iceGolem") {
                ctx.beginPath();
                ctx.moveTo(-14, -15);
                ctx.lineTo(14, -15);
                ctx.lineTo(18, 15);
                ctx.lineTo(-18, 15);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "#ffffff";
                ctx.fillRect(-7, -9, 4, 4);
                ctx.fillRect(4, -9, 4, 4);
            }

            else if (m.type === "fireBeast") {
                ctx.beginPath();
                ctx.ellipse(0, 3, 13, 17, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#ffff00";
                ctx.fillRect(-7, -10, 4, 4);
                ctx.fillRect(3, -10, 4, 4);

                ctx.fillStyle = "#ffcc00";
                ctx.beginPath();
                ctx.moveTo(-10, -13);
                ctx.lineTo(-17, -25);
                ctx.lineTo(-3, -15);
                ctx.moveTo(10, -13);
                ctx.lineTo(17, -25);
                ctx.lineTo(3, -15);
                ctx.fill();
            }

            else if (m.type === "necromancer") {
                ctx.beginPath();
                ctx.moveTo(-14, 17);
                ctx.lineTo(-9, -12);
                ctx.lineTo(0, -19);
                ctx.lineTo(9, -12);
                ctx.lineTo(14, 17);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.arc(0, -9, 7, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#ff00ff";
                ctx.fillRect(-5, -11, 3, 3);
                ctx.fillRect(2, -11, 3, 3);

                ctx.strokeStyle = "#cc88ff";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(15, -12);
                ctx.lineTo(15, 18);
                ctx.stroke();
            }

            else if (m.type === "vampire") {
                ctx.beginPath();
                ctx.moveTo(-10, -8);
                ctx.lineTo(0, -17);
                ctx.lineTo(10, -8);
                ctx.lineTo(14, 18);
                ctx.lineTo(-14, 18);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "#ffcccc";
                ctx.beginPath();
                ctx.arc(0, -10, 8, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#ff0000";
                ctx.fillRect(-5, -12, 3, 3);
                ctx.fillRect(2, -12, 3, 3);
            }
        }

        ctx.restore();

        // Enemy health bar
        ctx.fillStyle = "#222222";
        ctx.fillRect(m.x - 2, m.y - 8, m.width + 4, 4);

        ctx.fillStyle = "#ff3333";
        ctx.fillRect(
            m.x - 2,
            m.y - 8,
            (m.width + 4) * clamp(m.hp / m.maxHp, 0, 1),
            4
        );
    });
}


const enemySpriteCache = new Map();
const enemySpriteSize = 192;

function getEnemySprite(m) {

    const key = [
        m.type,
        m.width,
        m.height,
        m.flash > 0
    ].join(":");

    if (enemySpriteCache.has(key)) {
        return enemySpriteCache.get(key);
    }

    const sprite = document.createElement("canvas");

    sprite.width = enemySpriteSize;
    sprite.height = enemySpriteSize;

    const originalContext = ctx;

    try {
        ctx = sprite.getContext("2d");

        drawEnemiesDetailed([{
            ...m,
            x: enemySpriteSize / 2 - m.width / 2,
            y: enemySpriteSize / 2 - m.height / 2,
            dir: 1,
            hp: 0,
            maxHp: 1
        }]);

        // Remove the cached health bar.
        ctx.clearRect(
            enemySpriteSize / 2 - m.width / 2 - 2,
            enemySpriteSize / 2 - m.height / 2 - 8,
            m.width + 4,
            4
        );

    } finally {
        ctx = originalContext;
    }

    enemySpriteCache.set(key, sprite);

    return sprite;
}

function drawEnemies() {

    for (const m of monsters) {

        const sprite = getEnemySprite(m);

        const cx = m.x + m.width / 2;
        const cy = m.y + m.height / 2;

        const canFly = ["bat", "ghost", "demon"].includes(m.type);

const bob = canFly
    ? Math.sin(gameState.frame * 0.08 + m.x * 0.03) * 1.2
    : 0;

        ctx.save();

        ctx.translate(cx, cy + bob);

        if (m.dir === -1) {
            ctx.scale(-1, 1);
        }

        ctx.drawImage(
            sprite,
            -enemySpriteSize / 2,
            -enemySpriteSize / 2
        );

        ctx.restore();

                // Skeleton jump warning
        if (
            m.type === "skeleton" &&
            m.jumpPrepare > 0
        ) {
            ctx.save();

            ctx.font = "bold 28px Arial";
            ctx.textAlign = "center";
            ctx.fillStyle = "#ff2222";
            ctx.strokeStyle = "#440000";
            ctx.lineWidth = 3;
            ctx.shadowBlur = 0;

            ctx.strokeText("!", cx, m.y - 17);
            ctx.fillText("!", cx, m.y - 17);

            ctx.restore();
        }

        // Enemy HP text
ctx.save();

ctx.font = "bold 12px Arial";
ctx.textAlign = "center";
ctx.textBaseline = "bottom";
ctx.fillStyle = "#ffffff";
ctx.strokeStyle = "#000000";
ctx.lineWidth = 3;
ctx.shadowBlur = 0;

const hpText = "HP: " + Math.max(0, Math.ceil(m.hp));

ctx.strokeText(hpText, cx, m.y - 11);
ctx.fillText(hpText, cx, m.y - 11);

ctx.restore();

        // Live enemy health bar.
        ctx.fillStyle = "#222222";
        ctx.fillRect(
            m.x - 2, m.y - 8,
            m.width + 4, 4
        );

        ctx.fillStyle = "#ff3333";
        ctx.fillRect(
            m.x - 2,
            m.y - 8,
            (m.width + 4) *
                clamp(m.hp / m.maxHp, 0, 1),
            4
        );
    }
}


// ============================================
// PART 6/10 - OBSTACLE SYSTEM
// ============================================

function generateObstacles(lvl) {

    const world = Math.floor((lvl - 1) / 50);

    // Find a suitable platform for an obstacle

function findObstaclePosition(
    width, height, preferredX = 300,
    travelLeft = 0, travelRight = 0
) {

    const gap = 5;
    const candidates = [];

    for (const p of platforms) {

        if (p.y < 400 || p.y > 550) continue;

        const minX = p.x + gap + travelLeft;
        const maxX = p.x + p.width - width
            - gap - travelRight;

        for (let x = minX; x <= maxX; x++) {

            const pos = {
                x: x,
                y: p.y - height,
                width: width,
                height: height
            };

            const area = {
                x: x - gap - travelLeft,
                y: pos.y - gap,
                width: width + gap * 2
                    + travelLeft + travelRight,
                height: height + gap * 2
            };

            // Keep spikes clear.
            if (spikes.some(s =>
                checkOverlap(area, s)
            )) continue;

            // Keep the player's starting area safe.
if (area.x < 120) continue;

// Keep the exit portal clear.
if (area.x + area.width > portal.x - 30) continue;

            // Prevent overlapping obstacles.
            if (specialObstacles.some(o => {

                const left = o.type === "saw"
                    ? o.startX : o.x;

                const right = o.type === "saw"
                    ? o.endX + o.width
                    : o.x + o.width;

                return checkOverlap(area, {
                    x: left,
                    y: o.y,
                    width: right - left,
                    height: o.height
                });

            })) continue;

            candidates.push(pos);
        }
    }

    candidates.sort((a, b) =>
        Math.abs(a.x + width / 2 - preferredX) -
        Math.abs(b.x + width / 2 - preferredX)
    );

    return candidates[0] || null;
}


    // Level 6+: Moving saw
    if (world === 3) {
        const pos = findObstaclePosition(35, 35, 380, 37, 67);

        if (pos) {
            discoverIndex("saw");
            specialObstacles.push({
                type: "saw",
                ...pos,
                startX: pos.x - 35,
                endX: pos.x + 65,
                speed: 2,
                dir: 1,
                damage: 20
            });
        }
    }

    // Level 12+: Fire
    if (world === 1) {
        const pos = findObstaclePosition(55, 20, 450);

        if (pos) {
            discoverIndex("fire");
            specialObstacles.push({
                type: "fire",
                ...pos,
                timer: 0,
                active: true,
                damage: 15
            });
        }
    }

    // Volcano World: Lava Pool
if (world === 1) {
    const pos = findObstaclePosition(65, 10, 520);

    if (pos) {
        discoverIndex("acid");
        specialObstacles.push({
            type: "lava",
            ...pos,
            damage: 20
        });
    }
}

    // Level 25+: Falling boulder
    if (world === 0 && lvl >= 25) {
        const pos = findObstaclePosition(40, 40, 620);

        if (pos) {
            discoverIndex("boulder");
            specialObstacles.push({
                type: "boulder",
                ...pos,
                y: -60,
                startY: -60,
                speed: 4,
                triggered: false,
                damage: 25
            });
        }
    }

    // Level 35+: Electric trap
    if (world === 3) {
        const pos = findObstaclePosition(100, 10, 180);

        if (pos) {
            discoverIndex("electric");
            specialObstacles.push({
                type: "electric",
                ...pos,
                timer: 0,
                active: false,
                damage: 20
            });
        }
    }

    // Level 50+: Disappearing platform
    if (world === 4) {
        const pos = findObstaclePosition(100, 15, 360);

        if (pos) {
            discoverIndex("disappear");
            specialObstacles.push({
                type: "disappear",
                ...pos,
                timer: 0,
                active: true,
                damage: 0
            });
        }
    }
}


function updateSpecialObstacles() {
    for (const o of specialObstacles) {
        if (o.type === "saw") {
            o.x += o.speed * o.dir;

            if (o.x >= o.endX || o.x <= o.startX) {
                o.dir *= -1;
            }
        }

        if (o.type === "fire" || o.type === "electric") {
            o.timer++;

            if (o.timer >= 100) {
                o.active = !o.active;
                o.timer = 0;
            }
        }

        if (o.type === "boulder") {
            if (!o.triggered && Math.abs(player.x - o.x) < 80) {
                o.triggered = true;
            }

            if (o.triggered) {
                o.y += o.speed;

                if (o.y > canvas.height) {
                    o.y = o.startY;
                    o.triggered = false;
                }
            }
        }

        if (o.type === "disappear") {
            o.timer++;

            if (o.timer > 120) {
                o.active = !o.active;
                o.timer = 0;
            }
        }

        const dangerous =
            o.type === "saw" ||
            o.type === "lava" ||
            (o.type === "fire" && o.active) ||
            (o.type === "electric" && o.active) ||
            (o.type === "boulder" && o.triggered);

        if (dangerous && checkOverlap(getPlayerHitbox(), o)) {
            damagePlayer(o.damage);
            if (gameState.gameOver) return;
        }
    }
}

function drawSpecialObstacles() {
    specialObstacles.forEach(o => {
        ctx.save();

        if (o.type === "saw") {
            const cx = o.x + o.width / 2;
            const cy = o.y + o.height / 2;
            const radius = o.width / 2;
            const spin = gameState.frame * 0.18;

            ctx.translate(cx, cy);
            ctx.rotate(spin);

            ctx.fillStyle = "#777b80";
            ctx.beginPath();
            for (let i = 0; i < 16; i++) {
                const angle = i * Math.PI / 8;
                const tooth = i % 2 === 0 ? radius + 7 : radius;
                const px = Math.cos(angle) * tooth;
                const py = Math.sin(angle) * tooth;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#c8ccd0";
            ctx.beginPath();
            ctx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#45484d";
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
        }

    
else if (o.type === "fire") {

    ctx.save();

    ctx.translate(o.x, o.y);
    ctx.scale(o.width / 100, o.height / 50);
    ctx.shadowBlur = 0;

    if (o.active) {

        // Dark outer flames
        ctx.fillStyle = "#cc3311";
        ctx.beginPath();
        ctx.moveTo(0, 50);
        ctx.bezierCurveTo(0, 30, 20, 25, 15, 10);
        ctx.quadraticCurveTo(30, 15, 30, 32);
        ctx.bezierCurveTo(45, 20, 35, 10, 48, 0);
        ctx.bezierCurveTo(42, 18, 70, 20, 65, 33);
        ctx.quadraticCurveTo(85, 20, 80, 8);
        ctx.bezierCurveTo(100, 20, 100, 40, 100, 50);
        ctx.closePath();
        ctx.fill();

        // Orange middle flames
        ctx.fillStyle = "#ff7711";
        ctx.beginPath();
        ctx.moveTo(8, 50);
        ctx.quadraticCurveTo(0, 35, 23, 22);
        ctx.quadraticCurveTo(35, 45, 48, 15);
        ctx.quadraticCurveTo(45, 30, 70, 38);
        ctx.quadraticCurveTo(90, 30, 88, 23);
        ctx.quadraticCurveTo(100, 40, 92, 50);
        ctx.closePath();
        ctx.fill();

        // Yellow inner flames
        ctx.fillStyle = "#ffda44";
        ctx.beginPath();
        ctx.moveTo(22, 50);
        ctx.quadraticCurveTo(15, 38, 35, 32);
        ctx.quadraticCurveTo(32, 44, 45, 40);
        ctx.quadraticCurveTo(60, 30, 55, 24);
        ctx.quadraticCurveTo(80, 40, 78, 50);
        ctx.closePath();
        ctx.fill();

        // Hottest part of the fire
        ctx.fillStyle = "#fff3aa";
        ctx.beginPath();
        ctx.moveTo(38, 50);
        ctx.quadraticCurveTo(30, 44, 50, 39);
        ctx.quadraticCurveTo(65, 44, 62, 50);
        ctx.closePath();
        ctx.fill();

    } else {

        // Inactive burnt surface
        ctx.fillStyle = "#553322";
        ctx.fillRect(0, 45, 100, 5);

        ctx.fillStyle = "#aa4411";
        ctx.fillRect(10, 45, 15, 2);
        ctx.fillRect(45, 45, 15, 2);
        ctx.fillRect(75, 45, 15, 2);
    }

    ctx.restore();
}


    

else if (o.type === "lava") {

    ctx.save();

    ctx.translate(o.x, o.y);
    ctx.scale(o.width / 100, o.height / 24);
    ctx.shadowBlur = 0;

    // Bright molten rock
    ctx.fillStyle = "#ff5910";
    ctx.fillRect(0, 0, 100, 24);

    function crust(points) {

        ctx.fillStyle = "#70291d";
        ctx.strokeStyle = "#ffb51c";
        ctx.lineWidth = 1.2;

        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);

        for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i][0], points[i][1]);
        }

        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // Broken volcanic crust
    crust([
        [0, 0], [10, 0], [16, 6],
        [11, 13], [0, 10]
    ]);

    crust([
        [23, 0], [34, 0], [42, 6],
        [35, 13], [25, 10]
    ]);

    crust([
        [48, 0], [59, 0], [67, 6],
        [60, 12], [51, 9]
    ]);

    crust([
        [75, 0], [88, 0], [100, 4],
        [100, 13], [87, 16], [78, 10]
    ]);

    crust([
        [0, 19], [12, 15], [22, 20],
        [30, 15], [40, 18], [49, 14],
        [60, 20], [70, 15], [80, 20],
        [90, 17], [100, 20],
        [100, 24], [0, 24]
    ]);

    // Hot molten cracks
    ctx.strokeStyle = "#ffed68";
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.moveTo(16, 6);
    ctx.lineTo(20, 12);
    ctx.lineTo(12, 15);

    ctx.moveTo(42, 6);
    ctx.lineTo(46, 10);
    ctx.lineTo(49, 14);

    ctx.moveTo(67, 6);
    ctx.lineTo(73, 12);
    ctx.lineTo(70, 15);

    ctx.stroke();

    // Bright surface
    ctx.fillStyle = "#ffb72b";
    ctx.fillRect(0, 0, 100, 1.5);

    // Slow flowing lava animation
const flow = performance.now() * 0.025;

ctx.save();

// Keep the animation inside the lava
ctx.beginPath();
ctx.rect(0, 0, 100, 24);
ctx.clip();

for (let i = 0; i < 3; i++) {

    const fx = ((flow + i * 34) % 112) - 12;
    const fy = 11 + i * 2 + Math.sin(flow * 0.1 + i) * 1.5;

    ctx.fillStyle = "#ffbb22";
    ctx.fillRect(fx, fy, 12, 2);

    ctx.fillStyle = "#ffed68";
    ctx.fillRect(fx + 3, fy, 5, 1);
}

ctx.restore();

    ctx.restore();
}



        else if (o.type === "boulder" && o.triggered) {
            const cx = o.x + o.width / 2;
            const cy = o.y + o.height / 2;
            ctx.fillStyle = "#686865";
            ctx.strokeStyle = "#3f403e";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(o.x + 8, o.y + 3);
            ctx.lineTo(o.x + o.width - 4, o.y + 7);
            ctx.lineTo(o.x + o.width, o.y + o.height - 8);
            ctx.lineTo(o.x + 10, o.y + o.height);
            ctx.lineTo(o.x, o.y + 12);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = "#92928d";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - 8, cy - 12); ctx.lineTo(cx + 2, cy - 4);
            ctx.lineTo(cx - 4, cy + 8);
            ctx.moveTo(cx + 9, cy - 8); ctx.lineTo(cx + 4, cy + 4);
            ctx.stroke();
        }

        else if (o.type === "electric") {
            if (o.active) {
                ctx.strokeStyle = "#aaffff";
                ctx.lineWidth = 5;
                ctx.shadowColor = "#00ffff";
                ctx.shadowBlur = 15;
                ctx.beginPath();
                let px = o.x;
                let py = o.y + o.height / 2;
                ctx.moveTo(px, py);
                for (let x = o.x + 12; x < o.x + o.width; x += 12) {
                    py = o.y + o.height / 2 + (gameState.frame % 4 === 0 ? 5 : -5) * ((x / 12) % 2);
                    ctx.lineTo(x, py);
                }
                ctx.lineTo(o.x + o.width, o.y + o.height / 2);
                ctx.stroke();
                ctx.shadowBlur = 0;
            } else {
                ctx.fillStyle = "#334455";
                ctx.fillRect(o.x, o.y, o.width, o.height);
            }
        }

        else if (o.type === "disappear" && o.active) {
            ctx.fillStyle = "#bb66ff";
            ctx.fillRect(o.x, o.y, o.width, o.height);
        }

        ctx.restore();
    });
}

// ============================================
// LASERS AND CRUSHERS
// ============================================

function updateLasers() {
    lasers.forEach(l => {
        l.timer++;

        if (l.timer > 90) {
            l.active = !l.active;
            l.timer = 0;
        }

        if (l.active && checkOverlap(getPlayerHitbox(), l)) {
            executeRespawnReset();
        }
    });
}

function updateCrushers() {
    crushers.forEach(c => {
        if (c.state === "idle") {
            c.timer++;

            if (c.timer > 80) {
                c.state = "dropping";
            }
        }

        else if (c.state === "dropping") {
            c.y += 5;

            if (c.y >= c.targetY) {
                c.y = c.targetY;
                c.state = "grounded";
                c.timer = 0;
            }
        }

        else if (c.state === "grounded") {
            c.timer++;

            if (c.timer > 40) {
                c.state = "rising";
            }
        }

        else if (c.state === "rising") {
            c.y -= 1.5;

            if (c.y <= c.startY) {
                c.y = c.startY;
                c.state = "idle";
                c.timer = 0;
            }
        }

        if (c.state !== "dropping") {
            matchPlatformCollision(player, c);
        }

        if (
            c.state === "dropping" &&
            checkOverlap(getPlayerHitbox(), c)
        ) {
            executeRespawnReset();
        }
    });
}

// ============================================
// PART 7/10 - COMBAT SYSTEM
// ============================================

function matchPlatformCollision(actor, box) {
    if (!checkOverlap(actor, box)) return;

    const dx = Math.min(
        actor.x + actor.width,
        box.x + box.width
    ) - Math.max(actor.x, box.x);

    const dy = Math.min(
        actor.y + actor.height,
        box.y + box.height
    ) - Math.max(actor.y, box.y);

    if (dx < dy) {
        if (actor.x + actor.width / 2 < box.x + box.width / 2) {
            actor.x -= dx;
        } else {
            actor.x += dx;
        }
    } else {
        if (actor.y + actor.height / 2 < box.y + box.height / 2) {
            actor.y -= dy;
            actor.vy = 0;

            if (actor === player) {
                player.grounded = true;
                player.jumpsUsed = 0;
            }
        } else {
            actor.y += dy;
            actor.vy = 0;
        }
    }
}

function triggerAttack() {

    // Require the sword before attacking
if (gameState.level === 1 && !player.hasPickedUpSword) {
    return;
}

    if (player.isAttacking) return;

    if (gameState.level === 1 && tutorial.step === 3) {
    tutorial.attacked = true;
}

    initGameMusic();
    playSoundEffect("sword");

    player.isAttacking = true;
    player.attackTimer =
    gameState.gemOwned["gem-rapid-strikes"] ? 6 : 12;
const sword = getEquippedSword();

const attackDamage = Math.ceil(
    player.damage *
    getDifficulty().playerDamage *
    (player.hasPickedUpSword ? sword.damage : 1) *
    (player.shieldActive ? 1.10 :
     player.isCrouching ? 0.5 : 1)
);

const reach =
    (player.hasPickedUpSword ? 80 : 45) *
    (player.hasPickedUpSword ? sword.range : 1);

    const hitbox = {
        x: player.facing === "right"
            ? player.x + player.width
            : player.x - reach,
        y: player.y,
        width: reach,
        height: player.height
    };

    monsters.forEach(m => {
        if (checkOverlap(hitbox, m)) {
            m.hp -= attackDamage;
            questBurst(
    m.x + m.width / 2,
    m.y + m.height / 2,
    "#fff0a0",
    12
);

questText(
    m.x + m.width / 2,
    m.y - 10,
    "-" + attackDamage,
    "#ff5555"
);
            m.flash = 5;
        }
    });

    if (boss && checkOverlap(hitbox, boss) && (!boss.finalBoss || boss.vulnerable)) {
        boss.hp -= attackDamage;

        questBurst(
    boss.x + boss.width / 2,
    boss.y + boss.height / 2,
    "#ffbb33",
    20
);

questText(
    boss.x + boss.width / 2,
    boss.y - 15,
    "-" + attackDamage,
    "#ff5555"
);

        if (boss.hp <= 0) {
            defeatBoss();
        }
    }

    removeDefeatedEnemies();
    updateHUD();
    saveGame();
}

function triggerBowShot() {
    if (!player.hasBow || player.shootCooldown > 0) return;

    initGameMusic();
    playSoundEffect("bow");

    const bow = getEquippedBow();

    player.shootCooldown =
        gameState.gemOwned["gem-rapid-strikes"] ? 11 : 22;

    const direction =
        player.facing === "right" ? 1 : -1;

    arrows.push({
        x: player.x + (direction > 0 ? 20 : -18),
        y: player.y + 18,
        width: 18,
        height: 5,
        vx: direction * 11,

        damage: Math.ceil(
            Math.max(20, Math.round(player.damage * 0.8))
            * getDifficulty().playerDamage
            * bow.damage
            * (player.shieldActive ? 1.10 :
               player.isCrouching ? 0.5 : 1)
        ),

        bowId: bow.id,
        bowColor: bow.color,
        enemyArrow: false
    });
}

function updateArrows() {
    for (let i = arrows.length - 1; i >= 0; i--) {
        const a = arrows[i];

        a.x += a.vx * (
    a.enemyArrow ? getHazardSpeed() : 1
);

        let hit = false;

        if (a.x < -30 || a.x > canvas.width + 30) {
            hit = true;
        }

        for (const p of platforms) {
            if (checkOverlap(a, p)) {
                hit = true;
                break;
            }
        }

        if (!hit && a.enemyArrow) {
            if (checkOverlap(a, getPlayerHitbox())) {
                initGameMusic();
                playSoundEffect("hit");
                damagePlayer(a.damage);
                hit = true;
            }
        }

        else if (!hit) {
            for (const m of monsters) {
                if (checkOverlap(a, m)) {
                    m.hp -= a.damage;
                    questBurst(m.x + m.width / 2, m.y, "#ffffff", 8);

questText(
    m.x + m.width / 2,
    m.y - 10,
    "-" + a.damage,
    "#ff5555"
);
                    m.flash = 5;
                    hit = true;
                    break;
                }
            }

            if (!hit && boss && checkOverlap(a, boss) && (!boss.finalBoss || boss.vulnerable)) {
                boss.hp -= a.damage;
                questBurst(boss.x + boss.width / 2, boss.y, "#ffbb33", 12);

questText(
    boss.x + boss.width / 2,
    boss.y - 10,
    "-" + a.damage,
    "#ff5555"
);
                hit = true;

                if (boss.hp <= 0) {
                    defeatBoss();
                }
            }
        }

        if (hit) arrows.splice(i, 1);
    }

    removeDefeatedEnemies();
}

function updateSwordPickup() {
    if (!swordPickup) return;

    if (checkOverlap(player, swordPickup)) {
        initGameMusic();
        playSoundEffect("pickup");
        player.hasPickedUpSword = true;
        player.damage += 50;
        player.equippedWeapon = "melee";

        swordPickup = null;

        updateHUD();
        saveGame();
    }
}

// ============================================
// PLAYER DAMAGE
// ============================================

function damagePlayer(amount) {

    if (
    gameState.gameOver ||
    player.shieldActive ||
    player.invulnerability > 0
) return;

    initGameMusic();
    playSoundEffect("damage");

    const shieldMultiplier = player.isCrouching ? 0.25 : 1;

const mediumBossBattle =
    boss && getDifficulty() === difficultySettings.medium;

const bossDamageMultiplier =
    (mediumBossBattle ? 0.6 : 1) *
    (boss && gameState.level === 100 ? 0.75 : 1);

player.hp -= Math.max(1, Math.round(
    amount *
    getDifficulty().enemyDamage *
    shieldMultiplier *
    bossDamageMultiplier *
    (1 - getDamageReduction())
));

    player.damageFlashTimer = 20;

    // Temporary invulnerability
    player.invulnerability = mediumBossBattle ? 90 : 45;

    if (player.hp <= 0) {
        player.hp = 0;
        triggerDefeat();
    }

    updateHUD();
    saveGame();
}

// ============================================
// MOVING PLATFORMS
// ============================================

function updateMovingPlatforms() {
    movingPlatforms.forEach(mp => {
        const platformSpeedMultiplier =
    selectedDifficulty === "veryEasy" ? 0.2 : 1;

const step =
    mp.speed * mp.dir * platformSpeedMultiplier;

        if (mp.axis === "X") {
            mp.x += step;

            if (mp.x > mp.endX || mp.x < mp.startX) {
                mp.dir *= -1;
            }
        } else {
            mp.y += step;

            if (mp.y > mp.endY || mp.y < mp.startY) {
                mp.dir *= -1;
            }
        }

        if (
            player.x + player.width > mp.x &&
            player.x < mp.x + mp.width &&
            player.y + player.height <= mp.y + 14 &&
            player.y + player.height >= mp.y &&
            player.vy >= 0
        ) {
            player.y = mp.y - player.height;
            player.vy = 0;
            player.grounded = true;
            player.jumpsUsed = 0;

            if (mp.axis === "X") {
                player.x += step;
            }
        }
    });
}

// ============================================
// PART 8/10 - BOSS SYSTEM
// ============================================

function defeatBoss() {
    if (!boss) return;

    // Discover the boss only after defeating it
    discoverIndex(boss.name);

    gameState.gold += getGoldReward(
    boss.finalBoss ? 350 :
    boss.isDestroyer ? 140 : 18,
    true
);

                      const bossId = `boss:${gameState.level}`;

if (!gameState.defeatedInLevel.includes(bossId)) {
    gameState.defeatedInLevel.push(bossId);
}

    boss = null;
    hazards = [];
    windSlashes = [];

    updateHUD();
    saveGame();
}

let windSlashes = [];

function spawnWindSlash() {

    const direction =
        player.x < boss.x ? -1 : 1;

    windSlashes.push({
        x: boss.x + boss.width / 2 - 12,
        y: boss.y + boss.height - 65,
        width: 24,
        height: 60,
        vx: direction * 6,
        direction: direction,
        damage: boss.damage,
        life: 160
    });

    playSoundEffect("sword");
}

function updateWindSlashes() {

    for (let i = windSlashes.length - 1; i >= 0; i--) {

        const w = windSlashes[i];

        w.x += w.vx;
        w.life--;

        if (checkOverlap(getPlayerHitbox(), w)) {

            damagePlayer(w.damage);

            windSlashes.splice(i, 1);
            continue;
        }

        if (
            w.x < -80 ||
            w.x > canvas.width + 80 ||
            w.life <= 0
        ) {
            windSlashes.splice(i, 1);
        }
    }
}

function drawWindSlashes() {

    for (const w of windSlashes) {

        ctx.save();

        ctx.translate(
            w.x + w.width / 2,
            w.y + w.height / 2
        );

        ctx.scale(w.direction, 1);

        // Wind trail
        for (let i = 3; i >= 1; i--) {

            ctx.globalAlpha = 0.12 / i;
            ctx.fillStyle = "#aaffcc";

            ctx.beginPath();
            ctx.moveTo(-i * 12 - 18, -30);
            ctx.quadraticCurveTo(
                35 - i * 12, 0,
                -i * 12 - 18, 30
            );
            ctx.quadraticCurveTo(
                10 - i * 12, 0,
                -i * 12 - 18, -30
            );
            ctx.fill();
        }

        ctx.globalAlpha = 1;

        // Main crescent
        ctx.fillStyle = "#aaffcc";
        ctx.shadowColor = "#88ffbb";
        ctx.shadowBlur = 4;

        ctx.beginPath();
        ctx.moveTo(-18, -30);
        ctx.quadraticCurveTo(42, 0, -18, 30);
        ctx.quadraticCurveTo(15, 0, -18, -30);
        ctx.fill();

        // Bright cutting edge
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(-18, -30);
        ctx.quadraticCurveTo(42, 0, -18, 30);
        ctx.stroke();

        ctx.restore();
    }
}

function updateFireDemon(b) {

    const enraged = b.hp <= b.maxHp * 0.5;

    const cycleLength = enraged ? 300 : 420;
    const phase = b.attackClock % cycleLength;

    const damage = Math.ceil(
        b.damage * (enraged ? 1.35 : 1)
    );

    b.enraged = enraged;

    // METEOR SHOWER
    if (phase === 30 || phase === 55 ||
        (enraged && phase === 80)) {

        for (let i = 0; i < 3; i++) {

            hazards.push({
                type: "meteor",
                x: clamp(
                    player.x + (i - 1) * 100,
                    0, canvas.width - 42
                ),
                y: -50 - i * 40,
                width: 42,
                height: 42,
                vy: enraged ? 8 : 6,
                damage: damage,
                falling: true
            });
        }
    }

    // LAVA ERUPTION
    if (phase === 110 ||
        (enraged && phase === 140)) {

        for (let i = 0; i < 3; i++) {

            hazards.push({
                type: "lavaPillar",
                x: clamp(
                    player.x - 25 + (i - 1) * 100,
                    0, canvas.width - 50
                ),
                y: 400,
                width: 50,
                height: 150,
                delay: 40,
                life: 110,
                damage: Math.ceil(damage * 1.25)
            });
        }
    }

    // FIREBALL BARRAGE
    if (phase === 180 ||
        phase === 195 ||
        phase === 210) {

        const x = b.x + b.width / 2;
        const y = b.y + 55;

        const dx = player.x + player.width / 2 - x;
        const dy = player.y + player.height / 2 - y;

        const distance = Math.hypot(dx, dy) || 1;
        const speed = enraged ? 7 : 5;

        hazards.push({
            type: "fireball",
            x: x - 15,
            y: y - 15,
            width: 30,
            height: 30,
            vx: dx / distance * speed,
            vy: dy / distance * speed,
            delay: 0,
            life: 180,
            damage: damage
        });
    }

    // THERMAL SHOCKWAVE
    if (phase === 260 ||
        (!enraged && phase === 340)) {

        for (const dir of [-1, 1]) {

            hazards.push({
                type: "thermalWave",
                x: b.x + b.width / 2 - 30,
                y: 515,
                width: 60,
                height: 35,
                vx: dir * (enraged ? 7 : 5),
                vy: 0,
                delay: 25,
                life: 200,
                damage: Math.ceil(damage * 1.5)
            });
        }
    }
}

function getInfernoPhase(b) {

    const health = b.hp / b.maxHp;

    return health <= 0.30 ? 3 :
           health <= 0.65 ? 2 : 1;
}

function updateInfernoDestroyer(b) {

    const phase = getInfernoPhase(b);

    const clock = b.attackClock;

    const damage = Math.ceil(
        b.damage * (1 + (phase - 1) * 0.25)
    );

    const speed = 4 + phase;

    const bx = b.x + b.width / 2;
    const by = b.y + 75;

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const ground = b.y + b.height;

    // Prevent excessive hazards and lag
    function spawn(hazard) {
        if (hazards.length < 45) {
            hazards.push(hazard);
        }
    }

    // Phase transformation
    if (b.infernoPhase !== phase) {

        b.infernoPhase = phase;

        const names = [
            "VOLCANIC AWAKENING",
            "MOLTEN FURY",
            "EXTINCTION"
        ];

        questText(
            400, 180,
            names[phase - 1],
            "#ffcc44"
        );

        questBurst(bx, by, "#ff6600", 20);

        playSoundEffect("ability");
    }

    function fireball(angle, velocity, homing = false) {

        spawn({
            type: "fireball",
            x: bx - 15,
            y: by - 15,
            width: 30,
            height: 30,
            vx: Math.cos(angle) * velocity,
            vy: Math.sin(angle) * velocity,
            homing: homing,
            delay: 0,
            life: 180,
            damage: damage
        });
    }

    function eruption(x, width, height, delay) {

        spawn({
            type: "lavaPillar",
            x: clamp(x, 0, canvas.width - width),
            y: ground - height,
            width: width,
            height: height,
            delay: delay,
            life: delay + 65,
            damage: Math.ceil(damage * 1.25)
        });
    }

    // 1. METEOR APOCALYPSE
    if (clock % (180 - phase * 25) === 0) {

        for (let i = 0; i < phase + 3; i++) {

            spawn({
                type: "meteor",
                x: random(0, canvas.width - 45),
                y: -60 - i * 55,
                width: 45,
                height: 45,
                vy: 5 + phase,
                falling: true,
                damage: damage
            });
        }
    }

    // 2. LAVA GEYSERS
    if (clock % (210 - phase * 25) === 30) {

        for (let i = -phase; i <= phase; i++) {

            eruption(
                px - 25 + i * 110,
                50,
                150 + phase * 20,
                50
            );
        }
    }

    // 3. INFERNO BARRAGE
    if (clock % (90 - phase * 15) === 0) {

        const angle = Math.atan2(py - by, px - bx);

        for (let i = -phase; i <= phase; i++) {

            fireball(
                angle + i * 0.16,
                speed
            );
        }
    }

    // 4. THERMAL TSUNAMI
    if (clock % (260 - phase * 30) === 60) {

        for (const dir of [-1, 1]) {

            spawn({
                type: "thermalWave",
                x: bx - 40,
                y: ground - 45 - phase * 10,
                width: 80,
                height: 45 + phase * 10,
                vx: dir * speed,
                vy: 0,
                delay: 40,
                life: 240,
                damage: Math.ceil(damage * 1.4)
            });
        }
    }

    // PHASE 2 AND 3 ATTACKS
    if (phase >= 2) {

        // 5. MAGMA RAIN
        if (clock % 200 === 90) {

            for (let i = 0; i < 8; i++) {

                spawn({
                    type: "meteor",
                    x: i * canvas.width / 8,
                    y: -30 - i * 35,
                    width: 22,
                    height: 22,
                    vy: 7,
                    falling: true,
                    damage: Math.ceil(damage * 0.65)
                });
            }
        }

        // 6. HEAT-SEEKING FIREBALLS
        if (clock % 190 === 20) {

            const angle = Math.atan2(py - by, px - bx);

            fireball(angle - 0.5, 4, true);
            fireball(angle + 0.5, 4, true);
        }

        // 7. VOLCANIC BOMBS
        if (clock % 240 === 100) {

            for (let i = 0; i < 3; i++) {

                spawn({
                    type: "volcanicBomb",
                    x: clamp(
                        px - 50 + (i - 1) * 140,
                        0, canvas.width - 100
                    ),
                    y: ground - 100,
                    width: 100,
                    height: 100,
                    delay: 65,
                    life: 95,
                    damage: Math.ceil(damage * 1.5)
                });
            }
        }

        // 8. BURNING GROUND
        if (clock % 180 === 75) {

            eruption(
                random(0, canvas.width - 120),
                120,
                18,
                35
            );
        }
    }

    // PHASE 3 EXCLUSIVE ATTACKS
    if (phase === 3) {

        // 9. SOLAR BEAM
        if (clock % 240 === 120) {

            spawn({
                type: "solarBeam",
                x: 0,
                y: clamp(py - 25, 0, ground - 50),
                width: canvas.width,
                height: 50,
                delay: 75,
                life: 110,
                damage: Math.ceil(damage * 1.6)
            });

            questText(
                bx, b.y - 30,
                "SOLAR BEAM!",
                "#ffff88"
            );
        }

        // 10. RING OF FIRE
        if (clock % 150 === 45) {

            for (let i = 0; i < 12; i++) {

                fireball(
                    i * Math.PI * 2 / 12,
                    6
                );
            }
        }

        // 11. SUPERNOVA
        if (clock % 360 === 250) {

            spawn({
                type: "supernova",
                x: bx - 180,
                y: by - 180,
                width: 360,
                height: 360,
                delay: 90,
                life: 125,
                damage: damage * 2
            });

            questText(
                bx, b.y - 40,
                "SUPERNOVA!",
                "#ffffaa"
            );
        }
    }
}

function updateFrostTitan(b) {

    const enraged = b.hp <= b.maxHp * 0.5;
    const clock = b.attackClock;

    const damage = Math.ceil(
        b.damage * (enraged ? 1.4 : 1)
    );

    const bx = b.x + b.width / 2;
    const by = b.y + 65;

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const ground = b.y + b.height;

    if (enraged && !b.frostEnraged) {

        b.frostEnraged = true;

        questText(
            400, 180,
            "FROZEN FURY!",
            "#aaffff"
        );

        questBurst(bx, by, "#88ddff", 25);
        playSoundEffect("ability");
    }

    function spawn(hazard) {
        if (hazards.length < 30) {
            hazards.push(hazard);
        }
    }

    function iceShard(angle, speed) {

        spawn({
            type: "iceShard",
            x: bx - 12,
            y: by - 12,
            width: 24,
            height: 24,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            delay: 0,
            life: 160,
            damage: damage
        });
    }

    // 1. ICICLE STORM
    if (clock % (enraged ? 100 : 160) === 20) {

        const count = enraged ? 7 : 4;

        for (let i = 0; i < count; i++) {

            spawn({
                type: "icicle",
                x: clamp(
                    px - 15 + (i - (count - 1) / 2) * 85,
                    0, canvas.width - 30
                ),
                y: -60 - i * 35,
                width: 30,
                height: 55,
                vy: enraged ? 8 : 5,
                falling: true,
                damage: damage
            });
        }
    }

    // 2. FROZEN ERUPTION
    if (clock % (enraged ? 145 : 210) === 60) {

        for (let i = -2; i <= 2; i++) {

            const height = enraged ? 160 : 110;

            spawn({
                type: "icePillar",
                x: clamp(
                    px - 25 + i * 105,
                    0, canvas.width - 50
                ),
                y: ground - height,
                width: 50,
                height: height,
                delay: 50,
                life: 120,
                damage: Math.ceil(damage * 1.25)
            });
        }
    }

    // 3. FROST BARRAGE
    if (clock % (enraged ? 75 : 125) === 10) {

        const angle = Math.atan2(py - by, px - bx);
        const spread = enraged ? 2 : 1;

        for (let i = -spread; i <= spread; i++) {

            iceShard(
                angle + i * 0.22,
                enraged ? 7 : 5
            );
        }
    }

    // 4. AVALANCHE
    if (clock % (enraged ? 190 : 260) === 100) {

        for (const dir of [-1, 1]) {

            spawn({
                type: "iceWave",
                x: bx - 35,
                y: ground - 50,
                width: 70,
                height: 50,
                vx: dir * (enraged ? 7 : 4),
                vy: 0,
                delay: 35,
                life: 240,
                damage: Math.ceil(damage * 1.3)
            });
        }
    }

    // 5. ABSOLUTE ZERO BEAM
    if (clock % (enraged ? 240 : 360) === 180) {

        spawn({
            type: "frostBeam",
            x: 0,
            y: clamp(py - 22, 0, ground - 45),
            width: canvas.width,
            height: 45,
            delay: 70,
            life: 110,
            damage: Math.ceil(damage * 1.5)
        });

        questText(
            bx, b.y - 25,
            "ABSOLUTE ZERO!",
            "#aaffff"
        );
    }

    // ENRAGED EXCLUSIVE ATTACKS
    if (enraged) {

        // 6. FROZEN NOVA
        if (clock % 200 === 40) {

            for (let i = 0; i < 10; i++) {

                iceShard(
                    i * Math.PI * 2 / 10,
                    5
                );
            }
        }

        // 7. BLIZZARD
        if (clock % 30 === 0) {

            for (let i = 0; i < 2; i++) {

                spawn({
                    type: "icicle",
                    x: random(0, canvas.width - 18),
                    y: -40,
                    width: 18,
                    height: 30,
                    vy: 7,
                    falling: true,
                    damage: Math.ceil(damage * 0.6)
                });
            }
        }
    }
}

function updateGlacialDestroyer(b) {

    const ratio = b.hp / b.maxHp;
    const phase = ratio <= 0.30 ? 3 :
                  ratio <= 0.65 ? 2 : 1;

    const clock = b.attackClock;

    const damage = Math.ceil(
        b.damage * [1, 1.3, 1.6][phase - 1]
    );

    const bx = b.x + b.width / 2;
    const by = b.y + 75;

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const ground = b.y + b.height;

    if (b.glacialPhase !== phase) {

        b.glacialPhase = phase;

        const names = [
            "GLACIAL AWAKENING",
            "ETERNAL WINTER",
            "ABSOLUTE EXTINCTION"
        ];

        questText(400, 180, names[phase - 1], "#ccffff");
        questBurst(bx, by, "#88ddff", 25);
        playSoundEffect("ability");
    }

    function spawn(hazard) {
        if (hazards.length < 45) {
            hazards.push(hazard);
        }
    }

    function shard(angle, speed, homing = false) {

        spawn({
            type: "iceShard",
            x: bx - 14,
            y: by - 14,
            width: 28,
            height: 28,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            homing: homing,
            delay: 0,
            life: 200,
            damage: damage
        });
    }

    function pillar(x, width, height, delay, power = 1) {

        spawn({
            type: "icePillar",
            x: clamp(x, 0, canvas.width - width),
            y: ground - height,
            width: width,
            height: height,
            delay: delay,
            life: delay + 65,
            damage: Math.ceil(damage * power)
        });
    }

    // 1. ICICLE APOCALYPSE

    if (clock % [150, 115, 85][phase - 1] === 20) {

        const count = 4 + phase * 2;

        for (let i = 0; i < count; i++) {

            spawn({
                type: "icicle",
                x: clamp(
                    px + (i - (count - 1) / 2) * 80,
                    0, canvas.width - 35
                ),
                y: -60 - i * 35,
                width: 35,
                height: 70,
                vy: 5 + phase,
                falling: true,
                damage: damage
            });
        }
    }

    // 2. GLACIAL ERUPTION

    if (clock % [240, 190, 150][phase - 1] === 65) {

        for (let i = -3; i <= 3; i++) {

            pillar(
                px - 25 + i * 105,
                50,
                100 + phase * 30,
                50,
                1.25
            );
        }
    }

    // 3. FROST BARRAGE

    if (clock % [130, 100, 75][phase - 1] === 10) {

        const angle = Math.atan2(py - by, px - bx);

        for (let i = -phase; i <= phase; i++) {

            shard(
                angle + i * 0.19,
                4 + phase
            );
        }
    }

    // 4. MEGA AVALANCHE

    if (clock % [280, 220, 170][phase - 1] === 100) {

        for (const dir of [-1, 1]) {

            spawn({
                type: "iceWave",
                x: bx - 45,
                y: ground - 65,
                width: 90,
                height: 65,
                vx: dir * (4 + phase),
                vy: 0,
                delay: 40,
                life: 240,
                damage: Math.ceil(damage * 1.4)
            });
        }
    }

    if (phase >= 2) {

        // 5. ETERNAL BLIZZARD

        if (clock % (phase === 3 ? 20 : 35) === 0) {

            for (let i = 0; i < phase; i++) {

                spawn({
                    type: "icicle",
                    x: random(0, canvas.width - 20),
                    y: -40,
                    width: 20,
                    height: 40,
                    vy: 5 + phase,
                    falling: true,
                    damage: Math.ceil(damage * 0.5)
                });
            }
        }

        // 6. SEEKING CRYSTALS

        if (clock % (phase === 3 ? 120 : 180) === 40) {

            const angle = Math.atan2(py - by, px - bx);

            for (let i = -1; i <= 1; i++) {

                shard(angle + i * 0.6, 3, true);
            }
        }

        // 7. FROST BOMBS

        if (clock % 210 === 90) {

            for (let i = -1; i <= 1; i++) {

                spawn({
                    type: "frostBomb",
                    x: clamp(
                        px - 45 + i * 160,
                        0, canvas.width - 90
                    ),
                    y: ground - 90,
                    width: 90,
                    height: 90,
                    delay: 65,
                    life: 95,
                    damage: Math.ceil(damage * 1.5)
                });
            }
        }

        // 8. ABSOLUTE ZERO

        if (clock % (phase === 3 ? 230 : 340) === 150) {

            spawn({
                type: "frostBeam",
                x: 0,
                y: clamp(py - 25, 0, ground - 50),
                width: canvas.width,
                height: 50,
                delay: 65,
                life: 105,
                damage: Math.ceil(damage * 1.5)
            });

            questText(
                bx, b.y - 30,
                "ABSOLUTE ZERO!",
                "#ccffff"
            );
        }

        // 9. FROZEN RING

        if (clock % (phase === 3 ? 150 : 220) === 70) {

            const count = phase === 3 ? 16 : 10;

            for (let i = 0; i < count; i++) {

                shard(
                    i * Math.PI * 2 / count,
                    4 + phase
                );
            }
        }
    }

    if (phase === 3) {

        // 10. GLACIAL COLLAPSE

        if (clock % 190 === 35) {

            for (let i = 0; i < 5; i++) {

                spawn({
                    type: "icicle",
                    x: clamp(
                        px - 40 + (i - 2) * 150,
                        0, canvas.width - 80
                    ),
                    y: -100 - i * 50,
                    width: 80,
                    height: 100,
                    vy: 8,
                    falling: true,
                    damage: Math.ceil(damage * 1.5)
                });
            }
        }

        // 11. FROZEN PRISON

        if (clock % 260 === 110) {

            pillar(px - 125, 55, 220, 60, 1.4);
            pillar(px + 90, 55, 220, 60, 1.4);
        }

        // 12. ICE AGE

        if (clock % 360 === 250) {

            questText(
                400, 160,
                "ICE AGE!",
                "#ffffff"
            );

            spawn({
                type: "frostBomb",
                x: bx - 175,
                y: ground - 260,
                width: 350,
                height: 260,
                delay: 100,
                life: 145,
                damage: damage * 2
            });

            playSoundEffect("ability");
        }
    }
}

function updateWarMachine(b) {

    const rage = b.hp <= b.maxHp * 0.5;
    const clock = b.attackClock;

    const damage = Math.ceil(
        b.damage * (rage ? 1.5 : 1)
    );

    const bx = b.x + b.width / 2;
    const by = b.y + 65;

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const ground = b.y + b.height;

    if (rage && !b.systemOverdrive) {

        b.systemOverdrive = true;

        questText(
            400, 180,
            "SYSTEM OVERDRIVE!",
            "#ff3333"
        );

        questBurst(bx, by, "#ff4400", 30);
        playSoundEffect("ability");
    }

    function spawn(hazard) {
        if (hazards.length < 35) {
            hazards.push(hazard);
        }
    }

    function projectile(angle, speed, type, homing = false) {

        spawn({
            type: type,
            x: bx - 10,
            y: by - 10,
            width: 20,
            height: 20,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            homing: homing,
            delay: 0,
            life: 180,
            damage: damage
        });
    }

    const aim = Math.atan2(py - by, px - bx);

    // 1. MISSILE BARRAGE

    if (clock % (rage ? 100 : 160) === 20) {

        const count = rage ? 7 : 4;

        for (let i = 0; i < count; i++) {

            spawn({
                type: "missile",
                x: clamp(
                    px + (i - (count - 1) / 2) * 90,
                    0, canvas.width - 30
                ),
                y: -60 - i * 45,
                width: 30,
                height: 55,
                vy: rage ? 9 : 6,
                falling: true,
                damage: damage
            });
        }
    }

    // 2. PLASMA CANNON

    if (clock % (rage ? 80 : 130) === 10) {

        const spread = rage ? 2 : 1;

        for (let i = -spread; i <= spread; i++) {

            projectile(
                aim + i * 0.22,
                rage ? 7 : 5,
                "robotPlasma"
            );
        }
    }

    // 3. LASER SWEEP

    if (clock % (rage ? 190 : 280) === 90) {

        spawn({
            type: "robotLaser",
            x: 0,
            y: clamp(py - 15, 0, ground - 30),
            width: canvas.width,
            height: 30,
            delay: 60,
            life: 100,
            damage: Math.ceil(damage * 1.5)
        });

        questText(bx, b.y - 25,
            "LASER CHARGING!", "#ff3333");
    }

    // 4. HOMING ROCKETS

    if (clock % (rage ? 125 : 200) === 50) {

        for (let i = -1; i <= 1; i++) {

            projectile(
                aim + i * 0.6,
                3,
                "robotRocket",
                true
            );
        }
    }

    // 5. ELECTRIC SHOCKWAVE

    if (clock % (rage ? 170 : 250) === 100) {

        for (const dir of [-1, 1]) {

            spawn({
                type: "robotShockwave",
                x: bx - 35,
                y: ground - 40,
                width: 70,
                height: 40,
                vx: dir * (rage ? 7 : 4),
                vy: 0,
                delay: 35,
                life: 240,
                damage: Math.ceil(damage * 1.2)
            });
        }
    }

    // 6. MECHANICAL CRUSHERS

    if (clock % (rage ? 150 : 240) === 75) {

        for (let i = -1; i <= 1; i++) {

            spawn({
                type: "robotCrusher",
                x: clamp(
                    px - 35 + i * 130,
                    0, canvas.width - 70
                ),
                y: -100 - Math.abs(i) * 60,
                width: 70,
                height: 100,
                vy: rage ? 9 : 6,
                falling: true,
                damage: Math.ceil(damage * 1.4)
            });
        }
    }

    // 7. TESLA STRIKE

    if (clock % (rage ? 140 : 210) === 60) {

        for (let i = -2; i <= 2; i++) {

            spawn({
                type: "robotTesla",
                x: clamp(
                    px - 20 + i * 100,
                    0, canvas.width - 40
                ),
                y: ground - 130,
                width: 40,
                height: 130,
                delay: 50,
                life: 110,
                damage: damage
            });
        }
    }

    // 8. ORBITAL LASER

    if (clock % (rage ? 180 : 300) === 130) {

        for (let i = -1; i <= 1; i++) {

            spawn({
                type: "robotLaser",
                x: clamp(
                    px - 20 + i * 150,
                    0, canvas.width - 40
                ),
                y: 0,
                width: 40,
                height: ground,
                delay: 75,
                life: 110,
                damage: Math.ceil(damage * 1.4)
            });
        }
    }

    if (rage) {

        // 9. OVERLOAD BURST

        if (clock % 190 === 40) {

            for (let i = 0; i < 12; i++) {

                projectile(
                    i * Math.PI * 2 / 12,
                    6,
                    "robotPlasma"
                );
            }

            questBurst(bx, by, "#ff3333", 20);
        }

        // 10. GATLING CANNON

        if (clock % 240 < 65 &&
            clock % 8 === 0) {

            projectile(
                aim + random(-0.12, 0.12),
                10,
                "robotBullet"
            );
        }
    }
}

function updateMechanicalDestroyer(b) {

    const percent = b.hp / b.maxHp;
    const phase = percent > 0.65 ? 1 :
                  percent > 0.30 ? 2 : 3;

    const clock = b.attackClock;

    const damage = Math.ceil(
        b.damage * [1, 1.35, 1.75][phase - 1]
    );

    const color = ["#00ddff", "#ff9900", "#ff2222"][phase - 1];

    const bx = b.x + b.width / 2;
    const by = b.y + 80;

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const ground = b.y + b.height;
    const W = canvas.width;

    const aim = Math.atan2(py - by, px - bx);

    if (b.mechanicalPhase !== phase) {

        b.mechanicalPhase = phase;

        questText(
            W / 2, 150,
            [
                "COMBAT PROTOCOL",
                "MAXIMUM OVERDRIVE",
                "EXTINCTION PROTOCOL"
            ][phase - 1],
            color
        );

        questBurst(bx, by, color, 40);
        playSoundEffect("ability");
    }

    function spawn(h) {

        if (hazards.length < 50) {
            hazards.push({
                damage: damage,
                delay: 0,
                life: 240,
                ...h
            });
        }
    }

    function attack(interval, offset) {

        const speed = [1, 0.8, 0.65][phase - 1];

        return clock % Math.floor(interval * speed)
            === offset;
    }

    function projectile(angle, speed,
        type = "robotPlasma", homing = false,
        bounce = false) {

        spawn({
            type: type,
            x: bx - 10,
            y: by - 10,
            width: 20,
            height: 20,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            homing: homing,
            bounce: bounce,
            life: 180
        });
    }

    function laser(x, y, w, h, delay = 65) {

        spawn({
            type: "robotLaser",
            x: x,
            y: y,
            width: w,
            height: h,
            delay: delay,
            life: delay + 40,
            damage: Math.ceil(damage * 1.4)
        });
    }

    function missiles(count) {

        for (let i = 0; i < count; i++) {

            spawn({
                type: "missile",
                x: random(0, W - 30),
                y: -60 - i * 45,
                width: 30,
                height: 55,
                falling: true,
                vy: 6 + phase * 2
            });
        }
    }

    function nova(count, speed) {

        for (let i = 0; i < count; i++) {

            projectile(
                i * Math.PI * 2 / count,
                speed
            );
        }
    }

    // 1. MISSILE APOCALYPSE

    if (attack(180, 20)) {

        missiles(5 + phase * 3);
    }

    // 2. HOMING ROCKET SWARM

    if (attack(210, 45)) {

        for (let i = -phase; i <= phase; i++) {

            projectile(
                aim + i * 0.45,
                3,
                "robotRocket",
                true
            );
        }
    }

    // 3. PLASMA BARRAGE

    if (attack(140, 10)) {

        for (let i = -phase; i <= phase; i++) {

            projectile(
                aim + i * 0.18,
                5 + phase
            );
        }
    }

    // 4. DUAL GATLING CANNONS

    if (
        clock % 220 < 30 + phase * 15 &&
        clock % (10 - phase * 2) === 0
    ) {

        projectile(
            aim - 0.10,
            9 + phase,
            "robotBullet"
        );

        projectile(
            aim + 0.10,
            9 + phase,
            "robotBullet"
        );
    }

    // 5. DEATH RAY

    if (attack(340, 90)) {

        questText(bx, b.y - 30,
            "DEATH RAY CHARGING!", color);

        laser(
            0,
            clamp(py - 25, 0, ground - 50),
            W,
            50,
            75
        );
    }

    // 6. ORBITAL STRIKE

    if (attack(300, 110)) {

        for (let i = -phase; i <= phase; i++) {

            laser(
                clamp(px + i * 130 - 20, 0, W - 40),
                0,
                40,
                ground,
                80
            );
        }
    }

    // 7. TESLA STORM

    if (attack(240, 65)) {

        for (let i = 0; i < 4 + phase; i++) {

            spawn({
                type: "robotTesla",
                x: random(0, W - 45),
                y: ground - 180,
                width: 45,
                height: 180,
                delay: 55,
                life: 120
            });
        }
    }

    // 8. MECHANICAL CRUSHERS

    if (attack(260, 80)) {

        for (let i = -phase; i <= phase; i++) {

            spawn({
                type: "robotCrusher",
                x: clamp(px + i * 125 - 40, 0, W - 80),
                y: -120 - Math.abs(i) * 70,
                width: 80,
                height: 120,
                falling: true,
                vy: 6 + phase,
                damage: Math.ceil(damage * 1.5)
            });
        }
    }

    // 9. EMP BLAST

    if (attack(330, 100)) {

        const radius = 100 + phase * 40;

        questText(bx, by, "EMP BLAST!", color);

        spawn({
            type: "robotTesla",
            x: bx - radius,
            y: ground - radius,
            width: radius * 2,
            height: radius,
            delay: 65,
            life: 110,
            damage: Math.ceil(damage * 1.3)
        });
    }

    // 10. ELECTRIC TSUNAMI

    if (attack(250, 55)) {

        for (const dir of [-1, 1]) {

            spawn({
                type: "robotShockwave",
                x: bx - 45,
                y: ground - 65,
                width: 90,
                height: 65,
                vx: dir * (4 + phase * 2),
                vy: 0,
                delay: 45,
                life: 240
            });
        }
    }

    // PHASE 2 AND PHASE 3 ATTACKS

    if (phase >= 2) {

        // 11. PROXIMITY MINES

        if (attack(250, 35)) {

            for (let i = 0; i < 5; i++) {

                spawn({
                    type: "robotMine",
                    x: random(0, W - 34),
                    y: ground - 24,
                    width: 34,
                    height: 24,
                    delay: 60,
                    life: 360,
                    damage: Math.ceil(damage * 1.2)
                });
            }
        }

        // 12. PLASMA NOVA

        if (attack(230, 40)) {

            nova(phase === 3 ? 16 : 12, 6);

            questBurst(bx, by, color, 25);
        }

        // 13. RICOCHET LASERS

        if (attack(260, 70)) {

            for (let i = 0; i < 6; i++) {

                projectile(
                    i * Math.PI / 3,
                    7,
                    "robotPlasma",
                    false,
                    true
                );
            }
        }

        // 14. LASER GRID

        if (attack(420, 140)) {

            questText(bx, by,
                "LASER GRID ACTIVATED!", color);

            for (let i = 1; i <= 3; i++) {

                laser(
                    W * i / 4 - 15,
                    0,
                    30,
                    ground,
                    90
                );
            }

            laser(
                0,
                ground - 130,
                W,
                25,
                110
            );

            laser(
                0,
                ground - 280,
                W,
                25,
                110
            );
        }
    }

    // PHASE 3 EXCLUSIVE ATTACKS

    if (phase === 3) {

        // 15. REACTOR MELTDOWN

        if (clock % 35 === 0) {

            projectile(
                random(0, Math.PI * 2),
                random(5, 9)
            );

            spawn({
                type: "robotTesla",
                x: random(0, W - 50),
                y: ground - 90,
                width: 50,
                height: 90,
                delay: 40,
                life: 90
            });

            questBurst(bx, by, "#ff3300", 8);
        }

        // 16. TOTAL ANNIHILATION

        if (clock % 480 === 180) {

            questText(
                W / 2, 130,
                "TOTAL ANNIHILATION!",
                "#ff2222"
            );

            missiles(12);
            nova(12, 7);

            for (let i = 1; i <= 4; i++) {

                laser(
                    W * i / 5 - 20,
                    0,
                    40,
                    ground,
                    100
                );
            }

            questBurst(bx, by, "#ff2222", 40);
            playSoundEffect("ability");
        }
    }
}

function updateShadowLord(b) {

    const enraged = b.hp <= b.maxHp * 0.5;
    const clock = b.attackClock;

    const damage = Math.ceil(
        b.damage * (enraged ? 1.5 : 1)
    );

    const color = enraged ? "#ff2255" : "#aa33ff";

    const bx = b.x + b.width / 2;
    const by = b.y + b.height * 0.35;

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    const ground = b.y + b.height;
    const W = canvas.width;

    const aim = Math.atan2(py - by, px - bx);

    if (enraged && !b.shadowEnraged) {

        b.shadowEnraged = true;

        questText(
            W / 2, 150,
            "THE DARKNESS AWAKENS!",
            color
        );

        questBurst(bx, by, color, 40);
        playSoundEffect("ability");
    }

    function spawn(h) {

        if (hazards.length < 40) {

            hazards.push({
                damage: damage,
                delay: 0,
                life: 200,
                color: color,
                ...h
            });
        }
    }

    function projectile(angle, speed,
        type = "darkOrb", homing = false) {

        spawn({
            type: type,
            x: bx - 12,
            y: by - 12,
            width: 24,
            height: 24,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            homing: homing
        });
    }

    // 1. SHADOW BARRAGE

    if (clock % (enraged ? 65 : 110) === 10) {

        for (let i = -2; i <= 2; i++) {

            projectile(
                aim + i * 0.22,
                enraged ? 7 : 5
            );
        }
    }

    // 2. VOID SEEKERS

    if (clock % (enraged ? 120 : 190) === 30) {

        for (let i = -1; i <= 1; i++) {

            projectile(
                aim + i * 0.6,
                3,
                "darkOrb",
                true
            );
        }
    }

    // 3. SHADOW SCYTHE

    if (clock % (enraged ? 100 : 170) === 45) {

        for (const dir of [-1, 1]) {

            spawn({
                type: "darkScythe",
                x: bx - 30,
                y: ground - 85,
                width: 60,
                height: 85,
                vx: dir * (enraged ? 8 : 5),
                vy: 0,
                delay: 35
            });
        }
    }

    // 4. DARK ERUPTION

    if (clock % (enraged ? 95 : 155) === 60) {

        const count = enraged ? 2 : 1;

        for (let i = -count; i <= count; i++) {

            spawn({
                type: "darkPillar",
                x: clamp(px + i * 100 - 22, 0, W - 44),
                y: ground - 140,
                width: 44,
                height: 140,
                delay: 55,
                life: 115
            });
        }
    }

    // 5. SOUL RAIN

    if (clock % (enraged ? 100 : 180) === 20) {

        for (let i = 0; i < (enraged ? 8 : 5); i++) {

            spawn({
                type: "darkOrb",
                x: random(0, W - 28),
                y: -30 - i * 45,
                width: 28,
                height: 28,
                vx: 0,
                vy: enraged ? 8 : 6
            });
        }
    }

    // 6. ABYSSAL BEAM

    if (clock % (enraged ? 220 : 340) === 100) {

        questText(
            bx, b.y - 30,
            "ABYSSAL BEAM!",
            color
        );

        spawn({
            type: "darkBeam",
            x: 0,
            y: clamp(py - 20, 0, ground - 40),
            width: W,
            height: 40,
            delay: 75,
            life: 115,
            damage: Math.ceil(damage * 1.4)
        });
    }

    // 7. SHADOW NOVA

    if (clock % (enraged ? 160 : 250) === 80) {

        const count = enraged ? 12 : 8;

        for (let i = 0; i < count; i++) {

            projectile(
                i * Math.PI * 2 / count,
                5
            );
        }

        questBurst(bx, by, color, 25);
    }

    // 8. PHANTOM BLADES

    if (clock % (enraged ? 90 : 150) === 35) {

        for (let i = -1; i <= 1; i++) {

            projectile(
                aim + i * 0.3,
                enraged ? 8 : 6,
                "darkBlade"
            );
        }
    }

    // 9. DARK VORTEX

    if (clock % (enraged ? 180 : 280) === 90) {

        const size = enraged ? 130 : 90;

        spawn({
            type: "darkVortex",
            x: clamp(px - size / 2, 0, W - size),
            y: ground - size,
            width: size,
            height: size,
            delay: 70,
            life: 190,
            damage: Math.ceil(damage * 1.2)
        });
    }

    // 10. SHADOW APOCALYPSE

    if (enraged && clock % 420 === 180) {

        questText(
            W / 2, 130,
            "SHADOW APOCALYPSE!",
            "#ff2255"
        );

        for (let i = 0; i < 12; i++) {

            projectile(
                i * Math.PI / 6,
                6
            );
        }

        for (let i = 1; i <= 4; i++) {

            spawn({
                type: "darkPillar",
                x: W * i / 5 - 25,
                y: ground - 180,
                width: 50,
                height: 180,
                delay: 75,
                life: 140
            });
        }

        questBurst(bx, by, color, 40);
        playSoundEffect("ability");
    }
}

function updateBossMelee(b) {

    const meleeRange = 25;
    const easierBoss =
    gameState.level % 50 === 0 &&
    gameState.level < 250;

const meleeCooldown = Math.ceil(
    (getDifficulty() === difficultySettings.medium
        ? 120
        : (gameState.level === 250 ? 60 : 75))
    * (easierBoss ? 1.25 : 1)
* (gameState.level === 200 ? 4 / 3 : 1)
* (b.name === "War Machine" &&
   gameState.level % 50 !== 0 ? 1.25 : 1)
);

    b.meleeCooldown = Math.max(
        0, (b.meleeCooldown || 0) - 1
    );

    b.meleeAnimation = Math.max(
        0, (b.meleeAnimation || 0) - 1
    );

    const meleeHitbox = {
        x: b.x - meleeRange,
        y: b.y - meleeRange,
        width: b.width + meleeRange * 2,
        height: b.height + meleeRange * 2
    };

    if (!checkOverlap(getPlayerHitbox(), meleeHitbox)) return;

    if (b.meleeCooldown > 0) return;

    if (player.invulnerability > 0) return;

    if (player.shieldActive) return;

    b.meleeCooldown = meleeCooldown;
    b.meleeAnimation = 20;

    // Deal the boss's actual attack damage
    damagePlayer(b.damage);

    // Melee impact effects
    questBurst(
        player.x + player.width / 2,
        player.y + player.height / 2,
        b.color || "#ff3333",
        15
    );

    playSoundEffect("hit");
}

function updateBoss() {
    if (!boss) return;

    updateBossMelee(boss);

    if (gameState.gameOver) return;

    boss.attackSlowFrame =
    (boss.attackSlowFrame || 0) + 1;

    // Slow down end-of-world bosses, except level 250
if (
    gameState.level % 50 === 0 &&
    gameState.level < 250
) {
    if (boss.attackSlowFrame % 5 === 0) {
        updateBossHazards();
        return;
    }
}

const mediumDifficulty =
    getDifficulty() === difficultySettings.medium;

if (mediumDifficulty) {

    if (boss.attackSlowFrame % 2 === 0) {
        updateBossHazards();
        return;
    }

} else if (gameState.level !== 250) {

    if (boss.attackSlowFrame % 5 === 0) {
        updateBossHazards();
        return;
    }
}

// Slow regular Machine boss special attacks
if (
    boss.name === "War Machine" &&
    gameState.level % 50 !== 0
) {
    boss.machineAttackFrame =
        (boss.machineAttackFrame || 0) + 1;

    if (boss.machineAttackFrame % 5 === 0) {
        updateBossHazards();
        return;
    }
}

// Slow Mechanical Destroyer special attacks
if (gameState.level === 200) {
    boss.mechanicalSlowFrame =
        (boss.mechanicalSlowFrame || 0) + 1;

    if (boss.mechanicalSlowFrame % 4 === 0) {
        updateBossHazards();
        return;
    }
}

// Slow Inferno Destroyer attacks by 40%
if (boss.name === "Inferno Destroyer") {
    boss.infernoSlowFrame =
        (boss.infernoSlowFrame || 0) + 1;

    if (boss.infernoSlowFrame % 5 < 2) {
        updateBossHazards();
        return;
    }
}

    boss.attackClock++;

    const clock = boss.attackClock;

    if (boss.name === "Shadow Lord") {

    updateShadowLord(boss);
    updateBossHazards();

    return;
}

    if (boss.name === "Mechanical Destroyer") {

    updateMechanicalDestroyer(boss);
    updateBossHazards();

    return;
}

    if (boss.name === "War Machine") {

    updateWarMachine(boss);
    updateBossHazards();

    return;
}

    if (boss.name === "Glacial Destroyer") {

    updateGlacialDestroyer(boss);
    updateBossHazards();

    return;
}

    if (boss.name === "Frost Titan") {

    updateFrostTitan(boss);
    updateBossHazards();

    return;
}

    if (boss.name === "Inferno Destroyer") {

    updateInfernoDestroyer(boss);
    updateBossHazards();

    return;
}

    if (boss.name === "Fire Demon") {

    updateFireDemon(boss);
    updateBossHazards();

    return;
}

    // Skeleton King's sword slash
if (boss.name === "Skeleton King") {

    if (clock % 110 === 12) {
        spawnWindSlash();
    }
}

    // Earlier Final Destroyers summon flying Void Orbs
if (boss.summonsMinions) {
    boss.summonCooldown++;

    if (boss.summonCooldown >= 150) {
        boss.summonCooldown = 0;

        for (let i = 0; i < 3; i++) {
            hazards.push({
                type: "voidOrb",
                x: boss.x + random(-40, 40),
                y: boss.y + random(40, 180),
                width: 34,
                height: 34,
                speed: 2.5 + gameState.level / 100,
                damage: 75 + gameState.level / 5,
                life: 300
            });
        }

        playSoundEffect("ability");
    }
}

    if (boss.finalBoss) {
        const cycle = clock % 300;

        if (cycle === 0 || cycle === 60 || cycle === 140 || cycle === 180) {
            initGameMusic();
            playSoundEffect(cycle === 180 ? "ability" : "hit");
        }

        if (cycle < 180) {
            boss.vulnerable = false;

            if (cycle < 60) {
                boss.abilityName = "Razor Claw Slash";
                if (clock % 30 === 0) {
                    const side = player.x < boss.x ? -1 : 1;
                    hazards.push({
                        type: "claw", x: clamp(player.x + side * 20, 0, 720), y: 500,
                        width: 100, height: 50, delay: 20, damage: boss.damage
                    });
                }
            } else if (cycle < 140) {
                boss.abilityName = "Void Inhale";
                const bx = boss.x + boss.width / 2;
                const direction = bx > player.x ? 1 : -1;
                player.x += direction * 2.2;
                player.x = clamp(player.x, 0, canvas.width - player.width);

                if (clock % 35 === 0) {
                    hazards.push({ type: "inhale", x: boss.x - 60, y: boss.y + 50, width: 220, height: 140, delay: 0, damage: Math.round(boss.damage * 0.8) });
                }
            } else {
                boss.abilityName = "Shadow Burial";
                if (clock % 90 === 0) {
    boss.abilityName = "VOID SUMMONING";

    for (let i = 0; i < 3; i++) {
        hazards.push({
            type: "voidOrb",
            x: boss.x + 20 + i * 30,
            y: boss.y + 100,
            width: 32,
            height: 32,
            speed: 3.5,
            damage: 55,
            life: 240
        });
    }

    playSoundEffect("ability");
}
                if (clock % 20 === 0) {
                    hazards.push({
                        type: "spike", x: random(20, 740), y: 520,
                        width: 60, height: 30, delay: 18, damage: boss.damage
                    });
                }

                if (clock % 45 === 0) {
                    hazards.push({
                        type: "shadowOrb",
                        falling: true,
                        x: random(40, 720),
                        y: -30,
                        width: 40, height: 40, vy: 7, damage: Math.round(boss.damage * 1.1)
                    });
                }
            }
        } else {
            boss.vulnerable = true;
            boss.abilityName = "VULNERABLE";
        }

        updateBossHazards();
        return;
    }

    const bossAttacks = {
    "Skeleton King": {
        falling: "bone",
        ground: null
    },
    "Forest Destroyer": {
        falling: "log",
        ground: "thorns"
    },
    "Fire Demon": {
        falling: "meteor",
        ground: "fire"
    },
    "Inferno Destroyer": {
        falling: "meteor",
        ground: "fire"
    },
    "Frost Titan": {
        falling: "icicle",
        ground: "ice"
    },
    "Glacial Destroyer": {
        falling: "icicle",
        ground: "ice"
    },
    "War Machine": {
        falling: "missile",
        ground: "electric"
    },
    "Mechanical Destroyer": {
        falling: "missile",
        ground: "electric"
    },
    "Shadow Lord": {
        falling: "shadowOrb",
        ground: "shadow"
    }
};

const attacks = bossAttacks[boss.name];

if (attacks) {

    const powerful = boss.isDestroyer;
    const size = powerful ? 55 : 35;

    // Falling attacks
    if (clock % (powerful ? 110 : 170) === 0) {

        hazards.push({
            type: attacks.falling,
            x: clamp(player.x, 0, canvas.width - size),
            y: -size,
            width: size,
            height: size,
            vy: powerful ? 8 : 5,
            damage: boss.damage,
            falling: true
        });
    }

    // Ground attacks
    if (
        attacks.ground &&
        clock % (powerful ? 85 : 110) === 0
    ) {

        hazards.push({
            type: attacks.ground,
            x: clamp(player.x, 0, canvas.width - size),
            y: 550 - size,
            width: size,
            height: size,
            delay: 35,
            life: 100,
            damage: boss.damage
        });
    }
}

// Robot laser attacks
if (boss.attack === "laser" && clock % 140 === 0) {

    hazards.push({
        type: "laser",
        x: 0,
        y: 400,
        width: canvas.width,
        height: 8,
        delay: 35,
        life: 65,
        damage: boss.damage
    });
}

    updateBossHazards();

}

function updateBossHazards() {
    for (let i = hazards.length - 1; i >= 0; i--) {
        const h = hazards[i];

        if (h.life !== undefined && h.type !== "voidOrb") {

    h.life--;

    if (h.life <= 0) {
        hazards.splice(i, 1);
        continue;
    }
}

       if (
    h.type === "fireball" ||
    h.type === "thermalWave" ||
    h.type === "iceShard" ||
    h.type === "iceWave" ||
    h.type === "robotPlasma" ||
    h.type === "robotRocket" ||
    h.type === "robotShockwave" ||
    h.type === "robotBullet" ||
    h.type === "darkOrb" ||
    h.type === "darkScythe" ||
    h.type === "darkBlade"
) {

    if (h.delay > 0) {
        h.delay--;
    } else {
        if (h.homing) {

    const dx =
        player.x + player.width / 2 -
        (h.x + h.width / 2);

    const dy =
        player.y + player.height / 2 -
        (h.y + h.height / 2);

    const distance = Math.hypot(dx, dy) || 1;

    h.vx += dx / distance * 0.12;
    h.vy += dy / distance * 0.12;

    const velocity = Math.hypot(h.vx, h.vy) || 1;

    if (velocity > 5) {
        h.vx = h.vx / velocity * 5;
        h.vy = h.vy / velocity * 5;
    }
}

h.x += h.vx;
h.y += h.vy;

if (h.bounce) {

    if (h.x < 0 ||
        h.x + h.width > canvas.width) {

        h.vx *= -1;

        h.x = clamp(
            h.x, 0, canvas.width - h.width
        );
    }

    if (h.y < 0 ||
        h.y + h.height > canvas.height) {

        h.vy *= -1;

        h.y = clamp(
            h.y, 0, canvas.height - h.height
        );
    }
}
    }

    if (
        h.x + h.width < -100 ||
        h.x > canvas.width + 100 ||
        h.y + h.height < -100
    ) {
        hazards.splice(i, 1);
        continue;
    }

} else if (h.type === "voidOrb") {
    const dx = player.x + player.width / 2 - (h.x + h.width / 2);
    const dy = player.y + player.height / 2 - (h.y + h.height / 2);
    const distance = Math.hypot(dx, dy) || 1;

    h.x += (dx / distance) * h.speed;
    h.y += (dy / distance) * h.speed;

    h.life--;

    if (h.life <= 0) {
        hazards.splice(i, 1);
        continue;
    }
} else if (
    h.falling ||
    h.type === "anvil" ||
    h.type === "teeth"
) {
    h.y += h.vy;
} else if (h.type === "inhale") {
            h.delay = 0;
        } else if (h.delay > 0) {
            h.delay--;
        }

        if (
    h.falling ||
    h.type === "voidOrb" ||
    h.type === "anvil" ||
    h.type === "teeth" ||
    h.delay === 0
) {
            if (checkOverlap(getPlayerHitbox(), h)) {
                damagePlayer(h.damage);
                hazards.splice(i, 1);

                if (gameState.gameOver) return;
                continue;
            }
        }

        if (h.y > canvas.height + 50) {
            hazards.splice(i, 1);
        }
    }
}

// ============================================
// BOSS RENDERING
// ============================================

function drawThemedDestroyer(b) {

    const x = b.x + b.width / 2;
    const y = b.y;

    const pulse = Math.sin(gameState.frame * 0.08);

    ctx.save();
    ctx.translate(x, y);

    // Heavy armored legs
    ctx.fillStyle = b.armor;

    ctx.fillRect(-38, 165, 28, 75);
    ctx.fillRect(10, 165, 28, 75);

    // Feet
    ctx.fillStyle = b.color;

    ctx.fillRect(-48, 230, 40, 20);
    ctx.fillRect(8, 230, 40, 20);

    // Main armored body
    ctx.fillStyle = b.color;
    ctx.strokeStyle = b.armor;
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.moveTo(-48, 70);
    ctx.lineTo(48, 70);
    ctx.lineTo(35, 170);
    ctx.lineTo(-35, 170);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Massive arms
    ctx.fillStyle = b.armor;

    ctx.fillRect(-75, 80, 25, 90);
    ctx.fillRect(50, 80, 25, 90);

    // Fists
    ctx.fillStyle = b.color;

    ctx.fillRect(-79, 155, 33, 35);
    ctx.fillRect(46, 155, 33, 35);

    // Head
    ctx.fillStyle = b.armor;

    ctx.beginPath();
    ctx.roundRect(-32, 10, 64, 60, 8);
    ctx.fill();

    // Eye sockets
    ctx.fillStyle = "#111111";

    ctx.fillRect(-25, 30, 50, 18);

    // Glowing eyes
    ctx.fillStyle = b.accent;

    ctx.fillRect(-20, 35, 14, 7);
    ctx.fillRect(6, 35, 14, 7);

    // Power core
    ctx.beginPath();
    ctx.arc(0, 112, 15 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();

    // FOREST DESTROYER
    if (b.theme === "forest") {

        // Branch antlers
        ctx.strokeStyle = "#59402a";
        ctx.lineWidth = 9;
        ctx.lineCap = "round";

        for (const side of [-1, 1]) {

            ctx.beginPath();
            ctx.moveTo(side * 22, 20);
            ctx.lineTo(side * 42, -15);
            ctx.lineTo(side * 55, -35);

            ctx.moveTo(side * 42, -15);
            ctx.lineTo(side * 65, -20);
            ctx.stroke();
        }

        // Leaves and moss
        ctx.fillStyle = "#66aa33";

        for (let i = 0; i < 6; i++) {

            ctx.beginPath();
            ctx.ellipse(
                -40 + i * 16,
                78,
                12, 6, i, 0, Math.PI * 2
            );
            ctx.fill();
        }

        // Bark patterns
        ctx.strokeStyle = "#30251a";
        ctx.lineWidth = 3;

        for (let i = -25; i <= 25; i += 12) {

            ctx.beginPath();
            ctx.moveTo(i, 135);
            ctx.lineTo(i + 5, 160);
            ctx.stroke();
        }
    }

    // INFERNO DESTROYER
    else if (b.theme === "fire") {

        // Flaming horns
        ctx.fillStyle = "#ff6600";

        for (const side of [-1, 1]) {

            ctx.beginPath();
            ctx.moveTo(side * 15, 15);
            ctx.lineTo(side * 40, -30);
            ctx.lineTo(side * 34, 25);
            ctx.closePath();
            ctx.fill();
        }

        // Molten cracks
        ctx.strokeStyle = "#ff8800";
        ctx.lineWidth = 4;

        for (const side of [-1, 1]) {

            ctx.beginPath();
            ctx.moveTo(side * 30, 80);
            ctx.lineTo(side * 12, 95);
            ctx.lineTo(side * 30, 125);
            ctx.lineTo(side * 15, 150);
            ctx.stroke();
        }

        // Animated shoulder flames
        ctx.fillStyle = "#ffbb00";

        for (const side of [-1, 1]) {

            ctx.beginPath();
            ctx.moveTo(side * 80, 85);
            ctx.lineTo(side * 65, 35 + pulse * 8);
            ctx.lineTo(side * 50, 85);
            ctx.closePath();
            ctx.fill();
        }
    }

    // GLACIAL DESTROYER
    else if (b.theme === "ice") {

        // Crystal crown
        ctx.fillStyle = "#aaffff";

        for (let i = -2; i <= 2; i++) {

            ctx.beginPath();
            ctx.moveTo(i * 13 - 7, 15);
            ctx.lineTo(i * 13, -25 + Math.abs(i) * 8);
            ctx.lineTo(i * 13 + 7, 15);
            ctx.closePath();
            ctx.fill();
        }

        // Frozen shoulder spikes
        for (const side of [-1, 1]) {

            ctx.beginPath();
            ctx.moveTo(side * 45, 90);
            ctx.lineTo(side * 65, 25);
            ctx.lineTo(side * 80, 90);
            ctx.closePath();
            ctx.fill();
        }

        // Ice crystals on armor
        ctx.strokeStyle = "#ddffff";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(-35, 85);
        ctx.lineTo(0, 150);
        ctx.lineTo(35, 85);
        ctx.stroke();
    }

    // MECHANICAL DESTROYER
    else if (b.theme === "robot") {

        // Shoulder cannons
        ctx.fillStyle = "#333344";

        ctx.fillRect(-83, 45, 30, 45);
        ctx.fillRect(53, 45, 30, 45);

        ctx.fillStyle = "#ff3333";

        ctx.fillRect(-78, 45, 20, 8);
        ctx.fillRect(58, 45, 20, 8);

        // Mechanical visor
        ctx.fillStyle = "#ff3333";
        ctx.fillRect(-23, 34, 46, 8);

        // Armor bolts
        ctx.fillStyle = "#222233";

        for (const side of [-1, 1]) {

            for (let i = 0; i < 3; i++) {

                ctx.beginPath();
                ctx.arc(
                    side * 35,
                    90 + i * 25,
                    4, 0, Math.PI * 2
                );
                ctx.fill();
            }
        }

        // Reactor housing
        ctx.strokeStyle = "#dddddd";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.arc(0, 112, 22, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.restore();

    // Boss name
    ctx.save();

    ctx.fillStyle = b.accent;
    ctx.font = "bold 16px Courier New";
    ctx.textAlign = "center";

    ctx.fillText(b.name, x, y - 48);


    










    ctx.restore();
}

function drawSkeletonKing(b) {

    const x = b.x + b.width / 2;
    const y = b.y;

    const time = gameState.frame * 0.065;

    const breathe = Math.sin(time) * 2;
    const capeWave = Math.sin(time * 1.5) * 8;
    const eyePulse = 0.7 + Math.sin(time * 2) * 0.3;

    const attackPhase = b.attackClock % 110;

    const swing = attackPhase < 25
        ? Math.sin(attackPhase / 25 * Math.PI) * 1.4
        : Math.sin(time) * 0.08;

    ctx.save();
    ctx.translate(x, y);

    // FLOWING ROYAL CAPE
    ctx.fillStyle = "#681b30";
    ctx.strokeStyle = "#36101c";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(-28, 55);
    ctx.quadraticCurveTo(
        -55, 120,
        -48 + capeWave, 190
    );
    ctx.quadraticCurveTo(
        0, 175 + capeWave,
        48 + capeWave, 190
    );
    ctx.quadraticCurveTo(55, 120, 28, 55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cape gold trim
    ctx.strokeStyle = "#c5a34b";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-28, 60);
    ctx.quadraticCurveTo(
        -55, 120,
        -48 + capeWave, 190
    );
    ctx.stroke();

    // SKELETAL LEGS
    ctx.strokeStyle = "#dedac4";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";

    for (const side of [-1, 1]) {

        ctx.beginPath();
        ctx.moveTo(side * 12, 130);
        ctx.lineTo(side * 20, 161);
        ctx.lineTo(side * 25, 190);
        ctx.stroke();

        // Knee joints
        ctx.fillStyle = "#f1ecd7";

        ctx.beginPath();
        ctx.arc(side * 20, 161, 6, 0, Math.PI * 2);
        ctx.fill();

        // Armored boots
        ctx.fillStyle = "#505950";

        ctx.fillRect(
            side * 25 - 10,
            183,
            20,
            17
        );

        ctx.fillStyle = "#c5a34b";

        ctx.fillRect(
            side * 25 - 10,
            183,
            20,
            3
        );
    }

    // ANIMATED UPPER BODY
    ctx.save();
    ctx.translate(0, breathe);

    // Spine
    ctx.strokeStyle = "#bcbba4";
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.moveTo(0, 47);
    ctx.lineTo(0, 133);
    ctx.stroke();

    // Detailed ribcage
    ctx.strokeStyle = "#e8e4cf";
    ctx.lineWidth = 5;

    for (let i = 0; i < 5; i++) {

        const ribY = 64 + i * 10;
        const ribWidth = 23 - i * 2;

        ctx.beginPath();
        ctx.moveTo(-ribWidth, ribY);
        ctx.quadraticCurveTo(
            0, ribY + 17,
            ribWidth, ribY
        );
        ctx.stroke();
    }

    // Pelvis
    ctx.fillStyle = "#d4d0b9";

    ctx.beginPath();
    ctx.moveTo(-20, 121);
    ctx.lineTo(20, 121);
    ctx.lineTo(13, 140);
    ctx.lineTo(-13, 140);
    ctx.closePath();
    ctx.fill();

    // Royal belt
    ctx.fillStyle = "#443b30";
    ctx.fillRect(-22, 120, 44, 8);

    ctx.fillStyle = "#d6b44d";
    ctx.fillRect(-7, 117, 14, 14);

    ctx.fillStyle = "#55bb44";
    ctx.fillRect(-3, 121, 6, 6);

    // RIGHT ARM
    ctx.strokeStyle = "#dedac4";
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.moveTo(25, 62);
    ctx.lineTo(43, 90 + Math.sin(time) * 3);
    ctx.lineTo(35, 116);
    ctx.stroke();

    // Right hand
    ctx.fillStyle = "#eee9d2";

    ctx.beginPath();
    ctx.arc(35, 116, 7, 0, Math.PI * 2);
    ctx.fill();

    // ANIMATED SWORD ARM
    ctx.save();
    ctx.translate(-25, 62);
    ctx.rotate(swing);

    ctx.strokeStyle = "#dedac4";
    ctx.lineWidth = 9;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-20, 27);
    ctx.lineTo(-14, 49);
    ctx.stroke();

    // Skeletal hand
    ctx.fillStyle = "#eee9d2";

    ctx.beginPath();
    ctx.arc(-14, 49, 7, 0, Math.PI * 2);
    ctx.fill();

    // Sword
    ctx.translate(-14, 49);
    ctx.rotate(-0.65);

    // Handle
    ctx.fillStyle = "#493524";
    ctx.fillRect(-4, -13, 8, 26);

    // Golden crossguard
    ctx.fillStyle = "#d6b44d";
    ctx.fillRect(-17, -18, 34, 7);

    // Giant silver blade
    ctx.fillStyle = "#c5d3d6";
    ctx.strokeStyle = "#718185";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-9, -18);
    ctx.lineTo(-9, -85);
    ctx.lineTo(0, -105);
    ctx.lineTo(9, -85);
    ctx.lineTo(9, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blade highlight
    ctx.fillStyle = "#f0ffff";
    ctx.fillRect(-2, -84, 4, 64);

    // Emerald pommel
    ctx.fillStyle = "#66cc44";

    ctx.beginPath();
    ctx.arc(0, 15, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // SHOULDER ARMOR
    for (const side of [-1, 1]) {

        ctx.save();
        ctx.scale(side, 1);

        ctx.fillStyle = "#505950";
        ctx.strokeStyle = "#c5a34b";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(13, 58);
        ctx.lineTo(27, 46);
        ctx.lineTo(43, 54);
        ctx.lineTo(46, 72);
        ctx.lineTo(25, 77);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    // SKULL
    ctx.fillStyle = "#e8e3cb";
    ctx.strokeStyle = "#92917e";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.ellipse(0, 29, 23, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated jaw
    const jaw = attackPhase < 25
        ? Math.sin(attackPhase / 25 * Math.PI) * 5
        : 0;

    ctx.fillStyle = "#d4d0b9";
    ctx.fillRect(-13, 42 + jaw, 26, 13);

    // Teeth
    ctx.strokeStyle = "#777766";
    ctx.lineWidth = 1.5;

    for (let i = -9; i <= 9; i += 6) {

        ctx.beginPath();
        ctx.moveTo(i, 43 + jaw);
        ctx.lineTo(i, 55 + jaw);
        ctx.stroke();
    }

    // Dark eye sockets
    ctx.fillStyle = "#171b17";

    ctx.beginPath();
    ctx.ellipse(-10, 28, 8, 7, 0.3, 0, Math.PI * 2);
    ctx.ellipse(10, 28, 8, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Pulsating emerald eyes
    ctx.globalAlpha = eyePulse;
    ctx.fillStyle = "#aaff55";

    ctx.fillRect(-13, 26, 7, 4);
    ctx.fillRect(6, 26, 7, 4);

    ctx.globalAlpha = 1;

    // Nose cavity
    ctx.fillStyle = "#44483d";

    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(-4, 41);
    ctx.lineTo(4, 41);
    ctx.closePath();
    ctx.fill();

    // GOLDEN CROWN
    ctx.fillStyle = "#d4ad43";
    ctx.strokeStyle = "#80601e";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-24, 16);
    ctx.lineTo(-29, -9);
    ctx.lineTo(-12, 1);
    ctx.lineTo(0, -16);
    ctx.lineTo(12, 1);
    ctx.lineTo(29, -9);
    ctx.lineTo(24, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crown band
    ctx.fillStyle = "#ffe18a";
    ctx.fillRect(-24, 10, 48, 5);

    // Emerald crown jewel
    ctx.fillStyle = "#55dd55";

    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(7, 4);
    ctx.lineTo(0, 12);
    ctx.lineTo(-7, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.restore();

    // BOSS NAME AND HEALTH BAR
    ctx.save();

    ctx.fillStyle = "#ffdd77";
    ctx.font = "bold 16px Courier New";
    ctx.textAlign = "center";

    ctx.fillText("SKELETON KING", x, y - 30);


    










    ctx.restore();
}

function drawFireDemon(b) {

    const time = gameState.frame * 0.08;

    const rage = b.hp <= b.maxHp * 0.5;

    const breathe = Math.sin(time) * 2;
    const armSwing = Math.sin(time * 1.5) * 0.15;

    const phase = b.attackClock % (rage ? 300 : 420);

    const casting =
        (phase >= 90 && phase <= 145) ||
        (phase >= 170 && phase <= 215) ||
        (phase >= 240 && phase <= 265);

    const fireColor = rage ? "#ffee44" : "#ff6600";

    ctx.save();

    ctx.translate(
        b.x + b.width / 2,
        b.y
    );

    function polygon(points, color, outline) {

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();

        ctx.fillStyle = color;
        ctx.fill();

        if (outline) {
            ctx.strokeStyle = outline;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    // Rising embers
    for (let i = 0; i < 12; i++) {

        const x = Math.sin(i * 3.7 + time) * 45;
        const y = 195 - ((time * 15 + i * 19) % 210);

        ctx.globalAlpha = 0.6;
        ctx.fillStyle = fireColor;

        ctx.beginPath();
        ctx.arc(x, y, 2 + i % 3, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Animated flames behind the body
    for (let i = -3; i <= 3; i++) {

        const x = i * 12;

        const height =
            40 + Math.sin(time * 3 + i) * 15;

        polygon([
            [x - 12, 120],
            [x - 8, 85],
            [x + 3, 120 - height],
            [x + 10, 85],
            [x + 12, 120]
        ], "#aa2200");
    }

    // Armored legs
    for (const side of [-1, 1]) {

        polygon([
            [side * 5, 130],
            [side * 28, 130],
            [side * 30, 178],
            [side * 12, 188]
        ], "#292020", "#702818");

        // Magma knees
        polygon([
            [side * 9, 155],
            [side * 26, 150],
            [side * 20, 170]
        ], fireColor);

        // Heavy boots
        polygon([
            [side * 8, 180],
            [side * 29, 180],
            [side * 38, 200],
            [side * 5, 200]
        ], "#181313", "#ff5511");
    }

    // Obsidian chest armor
    polygon([
        [-30, 58 + breathe],
        [30, 58 + breathe],
        [36, 95],
        [22, 138],
        [-22, 138],
        [-36, 95]
    ], "#302020", "#a83818");

    // Molten chest core
    ctx.fillStyle = "#ff3300";

    ctx.beginPath();
    ctx.arc(0, 91, 15 + breathe, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffbb22";

    ctx.beginPath();
    ctx.arc(0, 91, 9 + breathe, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff4aa";

    ctx.beginPath();
    ctx.arc(0, 91, 4, 0, Math.PI * 2);
    ctx.fill();

    // Glowing magma cracks
    ctx.strokeStyle = fireColor;
    ctx.lineWidth = 2;

    for (const side of [-1, 1]) {

        ctx.beginPath();
        ctx.moveTo(side * 29, 66);
        ctx.lineTo(side * 18, 79);
        ctx.lineTo(side * 23, 97);
        ctx.lineTo(side * 10, 112);
        ctx.lineTo(side * 18, 130);
        ctx.stroke();
    }

    // Animated armored arms
    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 30, 68);

        ctx.rotate(
            side * (casting ? 0.95 : armSwing)
        );

        // Spiked shoulder armor
        polygon([
            [-16, 10],
            [-18, -12],
            [0, -25],
            [18, -12],
            [16, 15]
        ], "#342020", "#ff5511");

        // Forearm
        polygon([
            [-12, 10],
            [12, 10],
            [15, 58],
            [-15, 58]
        ], "#211818", "#8f3015");

        // Burning fist
        ctx.fillStyle = fireColor;

        ctx.beginPath();
        ctx.arc(0, 62, 14, 0, Math.PI * 2);
        ctx.fill();

        // Claws
        for (let i = -1; i <= 1; i++) {

            polygon([
                [i * 9 - 4, 62],
                [i * 9 + 4, 62],
                [i * 9, 82]
            ], "#ffcc55");
        }

        // Animated hand flames
        for (let i = -1; i <= 1; i++) {

            polygon([
                [i * 9 - 7, 62],
                [i * 9, 35 + Math.sin(time * 4 + i) * 9],
                [i * 9 + 7, 62]
            ], fireColor);
        }

        ctx.restore();
    }

    // Demon head
    polygon([
        [-23, 15 + breathe],
        [23, 15 + breathe],
        [29, 38],
        [15, 57],
        [-15, 57],
        [-29, 38]
    ], "#241818", "#a83818");

    // Curved horns
    for (const side of [-1, 1]) {

        ctx.fillStyle = "#151010";
        ctx.strokeStyle = "#ff5511";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(side * 16, 20);
        ctx.quadraticCurveTo(
            side * 48, 4,
            side * 38, -25
        );
        ctx.quadraticCurveTo(
            side * 18, -6,
            side * 7, 15
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // Angry glowing eyes
    for (const side of [-1, 1]) {

        polygon([
            [side * 3, 32],
            [side * 20, 25],
            [side * 17, 36]
        ], fireColor);
    }

    // Animated mouth
    const mouthOpen = casting
        ? 10 + Math.sin(time * 3) * 3
        : 4;

    ctx.fillStyle = "#ff5500";
    ctx.fillRect(-12, 43, 24, mouthOpen);

    // Teeth
    for (let i = -2; i <= 2; i++) {

        polygon([
            [i * 5 - 2, 43],
            [i * 5 + 2, 43],
            [i * 5, 48]
        ], "#ffeecc");
    }

    ctx.restore();

    // Boss name
    ctx.save();

    ctx.textAlign = "center";
    ctx.font = "bold 15px Courier New";
    ctx.fillStyle = fireColor;

    ctx.fillText(
        rage ? "FIRE DEMON - ENRAGED" : "FIRE DEMON",
        b.x + b.width / 2,
        b.y - 40
    );


    










    ctx.restore();
}

function drawInfernoDestroyer(b) {

    const phase = getInfernoPhase(b);
    const time = gameState.frame * 0.08;

    const x = b.x + b.width / 2;
    const y = b.y;

    const colors = [
        "#ff4400",
        "#ffaa00",
        "#ffffbb"
    ];

    const heat = colors[phase - 1];

    const armor = phase === 3
        ? "#8c3515"
        : "#292020";

    const breathe = Math.sin(time) * 3;

    ctx.save();
    ctx.translate(x, y);

    function shape(points, fill, stroke) {

        ctx.beginPath();

        points.forEach(([px, py], i) => {
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        });

        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();

        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    // Giant animated flames behind the boss
    for (let i = -5; i <= 5; i++) {

        const fx = i * 12;

        const flameHeight =
            60 + phase * 15 +
            Math.sin(time * 3 + i) * 20;

        shape([
            [fx - 15, 180],
            [fx - 12, 100],
            [fx + 4, 100 - flameHeight],
            [fx + 16, 120],
            [fx + 15, 180]
        ], "#882200");

        shape([
            [fx - 8, 170],
            [fx + 2, 100 - flameHeight * 0.6],
            [fx + 8, 170]
        ], heat);
    }

    // Floating volcanic embers
    for (let i = 0; i < 16; i++) {

        ctx.globalAlpha = 0.65;
        ctx.fillStyle = heat;

        ctx.beginPath();

        ctx.arc(
            Math.sin(i * 5 + time) * 75,
            250 - ((time * 20 + i * 19) % 300),
            2 + i % 3,
            0, Math.PI * 2
        );

        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Massive armored legs
    for (const side of [-1, 1]) {

        shape([
            [side * 8, 150],
            [side * 38, 150],
            [side * 42, 230],
            [side * 10, 235]
        ], armor, heat);

        // Molten knee plates
        shape([
            [side * 10, 180],
            [side * 42, 175],
            [side * 26, 205]
        ], "#661a08", heat);

        // Armored feet
        shape([
            [side * 8, 225],
            [side * 42, 225],
            [side * 52, 250],
            [side * 5, 250]
        ], "#171010", heat);
    }

    // Main chest armor
    shape([
        [-42, 65 + breathe],
        [42, 65 + breathe],
        [48, 110],
        [30, 165],
        [-30, 165],
        [-48, 110]
    ], armor, heat);

    // Pulsating magma reactor
    for (let i = 3; i >= 1; i--) {

        ctx.fillStyle = [
            "#ffffff",
            heat,
            "#aa2200"
        ][i - 1];

        ctx.beginPath();

        ctx.arc(
            0, 112,
            i * 8 + Math.sin(time * 2) * 2,
            0, Math.PI * 2
        );

        ctx.fill();
    }

    // Expanding armor cracks
    ctx.strokeStyle = heat;
    ctx.lineWidth = phase + 1;

    for (const side of [-1, 1]) {

        ctx.beginPath();
        ctx.moveTo(side * 40, 78);
        ctx.lineTo(side * 22, 91);
        ctx.lineTo(side * 32, 112);
        ctx.lineTo(side * 15, 138);
        ctx.lineTo(side * 28, 160);
        ctx.stroke();

        if (phase >= 2) {

            ctx.beginPath();
            ctx.moveTo(side * 28, 185);
            ctx.lineTo(side * 18, 200);
            ctx.lineTo(side * 35, 225);
            ctx.stroke();
        }
    }

    // Animated arms and burning gauntlets
    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 42, 80);

        const swing =
            Math.sin(time * (phase + 1)) * 0.2;

        const casting =
            b.attackClock % 100 < 35;

        ctx.rotate(
            side * (casting ? 0.85 : swing)
        );

        // Spiked shoulder armor
        shape([
            [-23, 10],
            [-28, -15],
            [-15, -40],
            [0, -25],
            [15, -40],
            [28, -15],
            [23, 10]
        ], armor, heat);

        // Heavy forearm
        shape([
            [-18, 10],
            [18, 10],
            [22, 65],
            [-22, 65]
        ], armor, heat);

        // Burning fist
        ctx.fillStyle = heat;

        ctx.beginPath();
        ctx.arc(0, 75, 20, 0, Math.PI * 2);
        ctx.fill();

        // Animated flames on fists
        for (let i = -2; i <= 2; i++) {

            shape([
                [i * 9 - 7, 78],
                [
                    i * 9,
                    35 + Math.sin(time * 4 + i) * 12
                ],
                [i * 9 + 7, 78]
            ], heat);
        }

        // Molten claws
        for (let i = -1; i <= 1; i++) {

            shape([
                [i * 12 - 5, 78],
                [i * 12 + 5, 78],
                [i * 12, 105]
            ], "#fff0bb");
        }

        ctx.restore();
    }

    // Armored demon skull
    shape([
        [-32, 10 + breathe],
        [32, 10 + breathe],
        [37, 35],
        [20, 62],
        [-20, 62],
        [-37, 35]
    ], "#211414", heat);

    // Huge flaming horns
    for (const side of [-1, 1]) {

        ctx.fillStyle = armor;
        ctx.strokeStyle = heat;
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.moveTo(side * 20, 20);

        ctx.quadraticCurveTo(
            side * 70, 0,
            side * 52, -55
        );

        ctx.quadraticCurveTo(
            side * 30, -15,
            side * 8, 10
        );

        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing eyes
        shape([
            [side * 4, 29],
            [side * 27, 19],
            [side * 22, 36]
        ], heat);
    }

    // Animated roaring mouth
    const mouth = 8 + Math.abs(
        Math.sin(time * 2)
    ) * 8;

    ctx.fillStyle = heat;
    ctx.fillRect(-16, 43, 32, mouth);

    for (let i = -2; i <= 2; i++) {

        shape([
            [i * 6 - 3, 43],
            [i * 6 + 3, 43],
            [i * 6, 50]
        ], "#ffffff");
    }

    ctx.restore();

    // Boss health and phase display
    ctx.save();

    ctx.textAlign = "center";
    ctx.font = "bold 18px Courier New";
    ctx.fillStyle = heat;

    ctx.fillText(
        "INFERNO DESTROYER",
        canvas.width / 2,
        48
    );


    


















    ctx.font = "bold 12px Courier New";

    ctx.fillText(
        "PHASE " + phase + " / 3",
        canvas.width / 2,
        92
    );

    ctx.restore();
}

function drawFrostTitan(b) {

    const time = gameState.frame * 0.08;
    const rage = b.hp <= b.maxHp * 0.5;

    const ice = rage ? "#ccffff" : "#66ccff";
    const armor = rage ? "#387cbb" : "#234b78";

    const breathe = Math.sin(time) * 2;

    const casting =
        b.attackClock % 125 < 30 ||
        b.attackClock % 210 < 25;

    ctx.save();

    ctx.translate(
        b.x + b.width / 2,
        b.y
    );

    function shape(points, fill, stroke) {

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();

        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    // Floating snow particles
    for (let i = 0; i < (rage ? 20 : 12); i++) {

        const x = Math.sin(i * 4 + time) * 65;
        const y = (time * 12 + i * 23) % 230 - 30;

        ctx.globalAlpha = 0.65;
        ctx.fillStyle = ice;

        ctx.beginPath();
        ctx.arc(x, y, 1 + i % 3, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Crystalline spikes behind the body
    for (let i = -3; i <= 3; i++) {

        const x = i * 15;
        const height = 65 + Math.sin(time + i) * 8;

        shape([
            [x - 12, 125],
            [x - 10, 75],
            [x, 75 - height],
            [x + 10, 75],
            [x + 12, 125]
        ], "#286ba0", ice);
    }

    // Armored legs
    for (const side of [-1, 1]) {

        shape([
            [side * 5, 130],
            [side * 28, 130],
            [side * 32, 180],
            [side * 10, 185]
        ], armor, ice);

        // Crystal knee plates
        shape([
            [side * 8, 155],
            [side * 22, 140],
            [side * 35, 155],
            [side * 22, 175]
        ], "#77ccee", "#ddffff");

        // Frozen boots
        shape([
            [side * 8, 178],
            [side * 30, 178],
            [side * 39, 200],
            [side * 5, 200]
        ], "#193956", ice);
    }

    // Heavy crystalline chest armor
    shape([
        [-33, 55 + breathe],
        [33, 55 + breathe],
        [39, 95],
        [23, 138],
        [-23, 138],
        [-39, 95]
    ], armor, ice);

    // Faceted chest plates
    for (const side of [-1, 1]) {

        shape([
            [0, 65],
            [side * 31, 65],
            [side * 20, 95],
            [0, 110]
        ], "#438fbd", "#88ddff");
    }

    // Pulsating frozen core
    const pulse = Math.sin(time * 2) * 3;

    shape([
        [0, 72 - pulse],
        [16 + pulse, 94],
        [0, 116 + pulse],
        [-16 - pulse, 94]
    ], ice, "#ffffff");

    shape([
        [0, 80],
        [8, 94],
        [0, 108],
        [-8, 94]
    ], "#ffffff");

    // Glowing frozen veins
    ctx.strokeStyle = ice;
    ctx.lineWidth = rage ? 3 : 2;

    for (const side of [-1, 1]) {

        ctx.beginPath();
        ctx.moveTo(side * 30, 75);
        ctx.lineTo(side * 18, 100);
        ctx.lineTo(side * 27, 113);
        ctx.lineTo(side * 10, 132);
        ctx.stroke();
    }

    // Animated arms
    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 32, 65);

        ctx.rotate(
            side * (
                casting
                    ? 0.9
                    : Math.sin(time * 1.5) * 0.15
            )
        );

        // Spiked shoulder armor
        shape([
            [-20, 10],
            [-24, -12],
            [-12, -35],
            [0, -22],
            [12, -35],
            [24, -12],
            [20, 10]
        ], armor, ice);

        // Arm
        shape([
            [-13, 10],
            [13, 10],
            [17, 55],
            [-17, 55]
        ], armor, ice);

        // Giant crystal fist
        shape([
            [-18, 52],
            [-20, 70],
            [-8, 84],
            [8, 84],
            [20, 70],
            [18, 52]
        ], "#65b9e8", "#ddffff");

        // Ice claws
        for (let i = -1; i <= 1; i++) {

            shape([
                [i * 10 - 5, 72],
                [i * 10 + 5, 72],
                [i * 10, 96]
            ], ice, "#ffffff");
        }

        // Orbiting frost crystals
        for (let i = 0; i < 4; i++) {

            const angle = time * 2 + i * Math.PI / 2;

            const fx = Math.cos(angle) * 25;
            const fy = 65 + Math.sin(angle) * 15;

            shape([
                [fx, fy - 5],
                [fx + 4, fy],
                [fx, fy + 5],
                [fx - 4, fy]
            ], "#ddffff");
        }

        ctx.restore();
    }

    // Frozen helmet
    shape([
        [-25, 10 + breathe],
        [25, 10 + breathe],
        [30, 35],
        [16, 56],
        [-16, 56],
        [-30, 35]
    ], "#173650", ice);

    // Crystalline crown and horns
    for (const side of [-1, 1]) {

        shape([
            [side * 8, 18],
            [side * 23, -10],
            [side * 35, -35],
            [side * 38, 5],
            [side * 25, 22]
        ], "#66bbdd", "#ddffff");

        // Angry glowing eyes
        shape([
            [side * 3, 31],
            [side * 21, 23],
            [side * 18, 36]
        ], "#ddffff");
    }

    // Central crown crystal
    shape([
        [-8, 15],
        [0, -24],
        [8, 15]
    ], ice, "#ffffff");

    // Animated mouth
    ctx.fillStyle = "#091b30";

    ctx.fillRect(
        -12, 43, 24,
        casting ? 10 : 4
    );

    // Frozen teeth
    for (let i = -2; i <= 2; i++) {

        shape([
            [i * 5 - 2, 43],
            [i * 5 + 2, 43],
            [i * 5, 49]
        ], "#ddffff");
    }

    ctx.restore();

    // Boss name
    ctx.save();

    ctx.textAlign = "center";
    ctx.font = "bold 16px Courier New";
    ctx.fillStyle = ice;

    ctx.fillText(
        rage ? "FROST TITAN - FROZEN FURY" : "FROST TITAN",
        b.x + b.width / 2,
        b.y - 45
    );

    ctx.restore();
}

function drawGlacialDestroyer(b) {

    const time = gameState.frame * 0.08;
    const ratio = b.hp / b.maxHp;

    const phase = ratio <= 0.30 ? 3 :
                  ratio <= 0.65 ? 2 : 1;

    const colors = [
        "#66bbff",
        "#aaddff",
        "#eeffff"
    ];

    const ice = colors[phase - 1];

    const armor = phase === 3
        ? "#528fbb"
        : "#23466b";

    const breathe = Math.sin(time) * 3;

    const casting =
        b.attackClock % 100 < 35;

    ctx.save();

    ctx.translate(
        b.x + b.width / 2,
        b.y
    );

    function crystal(points, fill, stroke = ice) {

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();

        ctx.fillStyle = fill;
        ctx.fill();

        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    // Pulsating frost aura

    for (let i = 0; i < phase; i++) {

        ctx.strokeStyle = ice;
        ctx.globalAlpha = 0.12;

        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.ellipse(
            0, 125,
            65 + i * 18 + Math.sin(time) * 6,
            125 + i * 10,
            0, 0, Math.PI * 2
        );

        ctx.stroke();
    }

    ctx.globalAlpha = 1;

    // Animated snowstorm

    for (let i = 0; i < 8 + phase * 6; i++) {

        const x = Math.sin(i * 5 + time) * 95;
        const y = (time * 15 + i * 37) % 300 - 40;

        ctx.fillStyle = ice;
        ctx.globalAlpha = 0.7;

        ctx.beginPath();
        ctx.arc(x, y, 1 + i % 3, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Giant crystals behind the boss

    for (let i = -4; i <= 4; i++) {

        const x = i * 18;

        const height =
            75 + phase * 12 +
            Math.sin(time + i) * 7;

        crystal([
            [x - 14, 170],
            [x - 12, 85],
            [x, 85 - height],
            [x + 12, 85],
            [x + 14, 170]
        ], "#397eaa");
    }

    // Armored legs and boots

    for (const side of [-1, 1]) {

        crystal([
            [side * 8, 155],
            [side * 38, 155],
            [side * 43, 235],
            [side * 12, 235]
        ], armor);

        crystal([
            [side * 10, 195],
            [side * 30, 175],
            [side * 47, 195],
            [side * 30, 220]
        ], "#77ccee");

        crystal([
            [side * 10, 225],
            [side * 40, 225],
            [side * 50, 250],
            [side * 5, 250]
        ], "#18344f");
    }

    // Heavy chest armor

    crystal([
        [-48, 65 + breathe],
        [48, 65 + breathe],
        [52, 115],
        [32, 175],
        [-32, 175],
        [-52, 115]
    ], armor);

    for (const side of [-1, 1]) {

        crystal([
            [0, 75],
            [side * 45, 75],
            [side * 30, 120],
            [0, 145]
        ], "#438eb8");

        // Frozen energy veins

        ctx.strokeStyle = ice;
        ctx.lineWidth = phase;

        ctx.beginPath();
        ctx.moveTo(side * 40, 90);
        ctx.lineTo(side * 22, 115);
        ctx.lineTo(side * 35, 140);
        ctx.lineTo(side * 15, 165);
        ctx.stroke();
    }

    // Pulsating central ice core

    const pulse = Math.sin(time * 2) * 4;

    crystal([
        [0, 85 - pulse],
        [24 + pulse, 120],
        [0, 155 + pulse],
        [-24 - pulse, 120]
    ], ice, "#ffffff");

    crystal([
        [0, 98],
        [12, 120],
        [0, 142],
        [-12, 120]
    ], "#ffffff");

    // Animated giant arms

    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 48, 80);

        ctx.rotate(
            side * (
                casting
                    ? 0.8 + Math.sin(time * 2) * 0.2
                    : Math.sin(time) * 0.15
            )
        );

        // Massive shoulder spikes

        crystal([
            [-25, 15],
            [-30, -15],
            [-18, -45 - phase * 5],
            [0, -25],
            [18, -45 - phase * 5],
            [30, -15],
            [25, 15]
        ], "#397ca5");

        crystal([
            [-18, 10],
            [18, 10],
            [23, 65],
            [-23, 65]
        ], armor);

        // Frozen gauntlet

        crystal([
            [-25, 60],
            [-30, 85],
            [-15, 105],
            [15, 105],
            [30, 85],
            [25, 60]
        ], "#77ccee");

        // Giant ice claws

        for (let i = -1; i <= 1; i++) {

            crystal([
                [i * 15 - 7, 95],
                [i * 15 + 7, 95],
                [i * 15, 125 + phase * 4]
            ], ice, "#ffffff");
        }

        // Orbiting ice crystals

        for (let i = 0; i < phase + 2; i++) {

            const angle =
                time * 2 +
                i * Math.PI * 2 / (phase + 2);

            const x = Math.cos(angle) * 40;
            const y = 85 + Math.sin(angle) * 20;

            crystal([
                [x, y - 9],
                [x + 6, y],
                [x, y + 9],
                [x - 6, y]
            ], ice);
        }

        ctx.restore();
    }

    // Glacial helmet

    crystal([
        [-32, 10 + breathe],
        [32, 10 + breathe],
        [38, 42],
        [20, 70],
        [-20, 70],
        [-38, 42]
    ], "#152e49");

    // Enormous frozen horns

    for (const side of [-1, 1]) {

        crystal([
            [side * 15, 20],
            [side * 32, -15],
            [side * 48, -45 - phase * 6],
            [side * 50, 10],
            [side * 30, 30]
        ], "#77ccee", "#eeffff");

        // Glowing eyes

        crystal([
            [side * 4, 36],
            [side * 26, 25],
            [side * 22, 43]
        ], "#ffffff");
    }

    // Central ice crown

    crystal([
        [-12, 15],
        [0, -40 - phase * 5],
        [12, 15]
    ], ice, "#ffffff");

    // Animated mouth

    ctx.fillStyle = "#06182c";

    ctx.fillRect(
        -18, 51, 36,
        casting ? 13 : 5
    );

    // Frozen teeth

    for (let i = -2; i <= 2; i++) {

        crystal([
            [i * 7 - 3, 51],
            [i * 7 + 3, 51],
            [i * 7, 60]
        ], "#ffffff");
    }

    // Animated frost breath

    if (casting) {

        for (let i = 0; i < 8; i++) {

            const distance = (time * 20 + i * 12) % 100;

            ctx.globalAlpha = 1 - distance / 100;
            ctx.fillStyle = ice;

            ctx.beginPath();

            ctx.arc(
                -distance,
                57 + Math.sin(time + i) * 12,
                3 + distance / 12,
                0, Math.PI * 2
            );

            ctx.fill();
        }
    }

    ctx.restore();

    // Boss name and current phase

    ctx.save();

    ctx.textAlign = "center";
    ctx.font = "bold 17px Courier New";
    ctx.fillStyle = ice;

    ctx.fillText(
        "GLACIAL DESTROYER",
        b.x + b.width / 2,
        b.y - 85
    );

    ctx.font = "bold 12px Courier New";

    ctx.fillText(
        [
            "GLACIAL AWAKENING",
            "ETERNAL WINTER",
            "ABSOLUTE EXTINCTION"
        ][phase - 1],
        b.x + b.width / 2,
        b.y - 68
    );

    ctx.restore();
}

function drawWarMachine(b) {

    const time = gameState.frame * 0.09;
    const rage = b.hp <= b.maxHp * 0.5;

    const energy = rage ? "#ff3333" : "#00ddff";

    const firing = b.attackClock % 80 < 25 ||
        (rage && b.attackClock % 240 < 65);

    const recoil = firing
        ? Math.abs(Math.sin(time * 5)) * 5
        : 0;

    ctx.save();

    ctx.translate(
        b.x + b.width / 2,
        b.y
    );

    function metal(points, color) {

        ctx.beginPath();

        points.forEach(([x, y], i) => {
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();

        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = "#aab7c4";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function glow(x, y, w, h) {

        ctx.shadowColor = energy;
        ctx.shadowBlur = 10;

        ctx.fillStyle = energy;
        ctx.fillRect(x, y, w, h);

        ctx.shadowBlur = 0;
    }

    function bolt(x, y, size = 4) {

        ctx.fillStyle = "#bfcbd4";

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#333b44";
        ctx.fillRect(x - 2, y - 1, 4, 2);
    }

    // Animated exhaust smoke

    for (const side of [-1, 1]) {

        for (let i = 0; i < 6; i++) {

            const rise = (time * 15 + i * 12) % 80;

            ctx.globalAlpha = (1 - rise / 80) * 0.4;
            ctx.fillStyle = "#778899";

            ctx.beginPath();

            ctx.arc(
                side * 30 + Math.sin(time + i) * 6,
                40 - rise,
                4 + rise / 8,
                0, Math.PI * 2
            );

            ctx.fill();
        }
    }

    ctx.globalAlpha = 1;

    // Mechanical backpack

    ctx.fillStyle = "#252c35";
    ctx.fillRect(-38, 45, 76, 95);

    // Hydraulic legs

    for (const side of [-1, 1]) {

        metal([
            [side * 5, 125],
            [side * 30, 125],
            [side * 32, 170],
            [side * 10, 170]
        ], "#4b5663");

        // Hydraulic piston

        ctx.fillStyle = "#222831";

        ctx.fillRect(
            side * 20 - 6, 140, 12, 42
        );

        ctx.fillStyle = "#d0dce5";

        ctx.fillRect(
            side * 20 - 3,
            150 + Math.sin(time) * 2,
            6, 30
        );

        // Mechanical knee joint

        bolt(side * 22, 170, 10);

        glow(side * 22 - 5, 167, 10, 6);

        // Shin armor

        metal([
            [side * 10, 173],
            [side * 32, 173],
            [side * 38, 193],
            [side * 7, 193]
        ], "#687786");

        // Heavy mechanical feet

        metal([
            [side * 8, 188],
            [side * 35, 188],
            [side * 43, 200],
            [side * 3, 200]
        ], "#343c46");
    }

    // Main metallic chest

    const gradient = ctx.createLinearGradient(
        -40, 0, 40, 0
    );

    gradient.addColorStop(0, "#333c47");
    gradient.addColorStop(0.5, "#8b9ba9");
    gradient.addColorStop(1, "#333c47");

    metal([
        [-38, 50],
        [38, 50],
        [44, 80],
        [30, 135],
        [-30, 135],
        [-44, 80]
    ], gradient);

    // Chest armor panels

    for (const side of [-1, 1]) {

        metal([
            [side * 8, 58],
            [side * 34, 58],
            [side * 37, 85],
            [side * 17, 98]
        ], "#647382");

        bolt(side * 30, 67);
        bolt(side * 24, 120);

        // Glowing circuits

        ctx.strokeStyle = energy;
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(side * 30, 80);
        ctx.lineTo(side * 24, 105);
        ctx.lineTo(side * 12, 115);
        ctx.stroke();
    }

    // Rotating central energy reactor

    ctx.save();
    ctx.translate(0, 94);
    ctx.rotate(time * (rage ? 2 : 1));

    ctx.strokeStyle = "#222831";
    ctx.lineWidth = 8;

    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {

        ctx.rotate(Math.PI / 3);
        glow(-3, -22, 6, 9);
    }

    ctx.restore();

    ctx.shadowColor = energy;
    ctx.shadowBlur = 15;

    ctx.fillStyle = energy;

    ctx.beginPath();

    ctx.arc(
        0, 94,
        11 + Math.sin(time * 2) * 2,
        0, Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 94, 5, 0, Math.PI * 2);
    ctx.fill();

    // Animated shoulder missile launchers

    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 39, 38);
        ctx.rotate(side * Math.sin(time) * 0.18);

        metal([
            [-20, -22],
            [20, -22],
            [24, 12],
            [-24, 12]
        ], "#4d5966");

        for (let row = 0; row < 2; row++) {

            for (let col = 0; col < 3; col++) {

                const x = -13 + col * 13;
                const y = -12 + row * 15;

                ctx.fillStyle = "#161b22";

                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = energy;

                ctx.beginPath();
                ctx.arc(x, y, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.restore();
    }

    // Mechanical arms

    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 42, 65);

        ctx.rotate(
            side * (
                firing ? 0.85 :
                Math.sin(time) * 0.12
            )
        );

        // Shoulder joint

        bolt(0, 0, 13);

        metal([
            [-13, 8],
            [13, 8],
            [16, 45],
            [-16, 45]
        ], "#566574");

        bolt(0, 45, 9);

        ctx.translate(0, 45 - recoil);

        if (side === -1) {

            // Heavy plasma cannon

            metal([
                [-20, 0],
                [20, 0],
                [18, 52],
                [-18, 52]
            ], "#39434e");

            glow(-13, 8, 5, 30);
            glow(8, 8, 5, 30);

            ctx.fillStyle = "#111820";
            ctx.fillRect(-13, 45, 26, 12);

            glow(-8, 49, 16, 5);

        } else {

            // Animated Gatling cannon

            metal([
                [-20, 0],
                [20, 0],
                [20, 20],
                [-20, 20]
            ], "#47535f");

            for (let i = 0; i < 4; i++) {

                const angle = time * 4 +
                    i * Math.PI / 2;

                const x = Math.cos(angle) * 12;

                ctx.fillStyle =
                    Math.sin(angle) > 0
                    ? "#aab7c4" : "#424c57";

                ctx.fillRect(x - 4, 15, 8, 42);
            }

            ctx.fillStyle = "#252c35";
            ctx.fillRect(-20, 30, 40, 8);
            ctx.fillRect(-20, 50, 40, 8);
        }

        // Animated muzzle flash

        if (firing && Math.sin(time * 8) > 0) {

            ctx.shadowColor = energy;
            ctx.shadowBlur = 20;

            ctx.fillStyle = energy;

            ctx.beginPath();
            ctx.moveTo(-13, 58);
            ctx.lineTo(0, 83 + recoil);
            ctx.lineTo(13, 58);
            ctx.closePath();
            ctx.fill();

            ctx.shadowBlur = 0;
        }

        ctx.restore();
    }

    // Armored robotic helmet

    metal([
        [-24, 5],
        [24, 5],
        [30, 20],
        [26, 43],
        [15, 52],
        [-15, 52],
        [-26, 43],
        [-30, 20]
    ], "#424e5a");

    // Helmet plating

    metal([
        [-20, 5],
        [20, 5],
        [15, 15],
        [-15, 15]
    ], "#a2b1bf");

    // Black visor

    ctx.fillStyle = "#10151c";
    ctx.fillRect(-24, 19, 48, 15);

    // Glowing robotic eyes

    ctx.shadowColor = "#ff2222";
    ctx.shadowBlur = 12;

    ctx.fillStyle = "#ff2222";
    ctx.fillRect(-20, 23, 16, 5);
    ctx.fillRect(4, 23, 16, 5);

    ctx.shadowBlur = 0;

    // Animated scanning light

    glow(
        -20 + (Math.sin(time * 2) + 1) * 18,
        19, 4, 15
    );

    // Mechanical mouth vents

    for (let i = -2; i <= 2; i++) {

        ctx.fillStyle = "#161b22";
        ctx.fillRect(i * 7 - 2, 38, 4, 9);
    }

    // Antenna

    ctx.strokeStyle = "#aab7c4";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(19, 7);
    ctx.lineTo(27, -15);
    ctx.stroke();

    glow(24, -18, 6, 6);

    // Animated electrical sparks

    for (let i = 0; i < (rage ? 10 : 4); i++) {

        const x = Math.sin(time * 2 + i * 5) * 65;
        const y = 40 + (i * 29 + time * 15) % 140;

        ctx.strokeStyle = energy;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 5, y - 7);
        ctx.lineTo(x + 2, y - 12);
        ctx.lineTo(x + 9, y - 18);
        ctx.stroke();
    }

    ctx.restore();

    // Boss name and health bar

    ctx.save();

    const center = b.x + b.width / 2;


    ctx.textAlign = "center";
    ctx.font = "bold 16px Courier New";
    ctx.fillStyle = energy;

    ctx.fillText(
        rage ? "WAR MACHINE - OVERDRIVE" : "WAR MACHINE",
        center, b.y - 40
    );


    







    ctx.restore();
}

function drawMechanicalDestroyer(b) {

    const time = gameState.frame * 0.09;
    const hp = b.hp / b.maxHp;

    const phase = hp > 0.65 ? 1 :
                  hp > 0.30 ? 2 : 3;

    const energy = [
        "#00ddff",
        "#ff9900",
        "#ff2222"
    ][phase - 1];

    const firing = b.attackClock % 100 < 45;

    const recoil = firing
        ? Math.abs(Math.sin(time * 8)) * 7
        : 0;

    ctx.save();

    ctx.translate(b.x + b.width / 2, b.y);
    ctx.scale(b.width / 100, b.height / 250);

    function armor(points, color) {

        ctx.beginPath();

        points.forEach(([x, y], i) => {

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();

        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = "#aab7c4";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function glow(x, y, w, h) {

        ctx.shadowColor = energy;
        ctx.shadowBlur = 15;

        ctx.fillStyle = energy;
        ctx.fillRect(x, y, w, h);

        ctx.shadowBlur = 0;
    }

    function joint(x, y, r) {

        ctx.fillStyle = "#20252c";

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#aab7c4";
        ctx.lineWidth = 3;
        ctx.stroke();

        glow(x - 4, y - 4, 8, 8);
    }

    const titanium = ctx.createLinearGradient(
        -55, 0, 55, 0
    );

    titanium.addColorStop(0, "#252a33");
    titanium.addColorStop(0.5, "#9caab8");
    titanium.addColorStop(1, "#252a33");

    // Animated exhaust smoke

    for (const side of [-1, 1]) {

        for (let i = 0; i < 8; i++) {

            const rise = (time * 18 + i * 13) % 100;

            ctx.globalAlpha =
                (1 - rise / 100) * 0.4;

            ctx.fillStyle = "#778899";

            ctx.beginPath();

            ctx.arc(
                side * 43 + Math.sin(time + i) * 8,
                50 - rise,
                5 + rise / 8,
                0, Math.PI * 2
            );

            ctx.fill();
        }
    }

    ctx.globalAlpha = 1;

    // Massive hydraulic legs

    for (const side of [-1, 1]) {

        armor([
            [side * 8, 145],
            [side * 40, 145],
            [side * 43, 205],
            [side * 12, 205]
        ], titanium);

        ctx.fillStyle = "#151a20";

        ctx.fillRect(
            side * 26 - 8, 165, 16, 65
        );

        ctx.fillStyle = "#d5dce5";

        ctx.fillRect(
            side * 26 - 4,
            180 + Math.sin(time) * 3,
            8, 45
        );

        joint(side * 28, 205, 13);

        armor([
            [side * 12, 210],
            [side * 43, 210],
            [side * 50, 240],
            [side * 8, 240]
        ], "#48525e");

        armor([
            [side * 8, 235],
            [side * 47, 235],
            [side * 250, 250],
            [side * 3, 250]
        ], "#252a33");

        glow(side * 27 - 4, 215, 8, 20);
    }

    // Four mechanical weapon arms

    for (const side of [-1, 1]) {

        for (let arm = 0; arm < 2; arm++) {

            ctx.save();

            ctx.translate(
                side * (arm === 0 ? 48 : 42),
                arm === 0 ? 65 : 115
            );

            ctx.rotate(
                side * (
                    arm === 0 ? 0.75 : 0.35
                ) + Math.sin(time + arm) * 0.12
            );

            joint(0, 0, 15);

            armor([
                [-15, 8],
                [15, 8],
                [18, 45],
                [-18, 45]
            ], titanium);

            joint(0, 45, 11);

            ctx.translate(0, 45 - recoil);

            if (arm === 0) {

                // Plasma cannons

                armor([
                    [-22, 0],
                    [22, 0],
                    [18, 60],
                    [-18, 60]
                ], "#303944");

                glow(-15, 8, 7, 40);
                glow(8, 8, 7, 40);

                ctx.fillStyle = "#111820";
                ctx.fillRect(-15, 50, 30, 14);

                glow(-10, 55, 20, 6);

            } else {

                // Rotating Gatling cannons

                for (let i = 0; i < 6; i++) {

                    const angle =
                        time * 5 + i * Math.PI / 3;

                    const x = Math.cos(angle) * 15;

                    ctx.fillStyle =
                        Math.sin(angle) > 0
                            ? "#bbc6d0"
                            : "#48525e";

                    ctx.fillRect(x - 4, 0, 8, 55);
                }

                ctx.fillStyle = "#222831";

                ctx.fillRect(-22, 12, 44, 10);
                ctx.fillRect(-22, 42, 44, 10);
            }

            // Animated weapon flash

            if (firing && Math.sin(time * 10) > 0) {

                ctx.shadowColor = energy;
                ctx.shadowBlur = 20;

                ctx.fillStyle = energy;

                ctx.beginPath();
                ctx.moveTo(-14, 60);
                ctx.lineTo(0, 90 + recoil);
                ctx.lineTo(14, 60);
                ctx.closePath();
                ctx.fill();

                ctx.shadowBlur = 0;
            }

            ctx.restore();
        }
    }

    // Heavy armored torso

    armor([
        [-48, 55],
        [48, 55],
        [55, 90],
        [37, 160],
        [-37, 160],
        [-55, 90]
    ], titanium);

    // Reinforced chest plates

    for (const side of [-1, 1]) {

        armor([
            [side * 10, 65],
            [side * 43, 65],
            [side * 45, 95],
            [side * 20, 110]
        ], "#53616e");

        ctx.strokeStyle = energy;
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(side * 40, 80);
        ctx.lineTo(side * 30, 125);
        ctx.lineTo(side * 15, 145);
        ctx.stroke();
    }

    // Giant rotating energy reactor

    ctx.save();

    ctx.translate(0, 115);
    ctx.rotate(time * phase);

    ctx.strokeStyle = "#171c24";
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {

        ctx.rotate(Math.PI / 4);
        glow(-4, -32, 8, 12);
    }

    ctx.restore();

    const pulse = 17 + Math.sin(time * 3) * 3;

    const core = ctx.createRadialGradient(
        0, 115, 2,
        0, 115, pulse
    );

    core.addColorStop(0, "#ffffff");
    core.addColorStop(0.5, energy);
    core.addColorStop(1, "#252a33");

    ctx.shadowColor = energy;
    ctx.shadowBlur = 25;

    ctx.fillStyle = core;

    ctx.beginPath();
    ctx.arc(0, 115, pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Shoulder missile launchers

    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 48, 30);
        ctx.rotate(Math.sin(time) * side * 0.2);

        armor([
            [-27, -22],
            [27, -22],
            [30, 23],
            [-30, 23]
        ], "#424c57");

        for (let row = 0; row < 3; row++) {

            for (let col = 0; col < 3; col++) {

                const x = -17 + col * 17;
                const y = -14 + row * 14;

                ctx.fillStyle = "#10151b";

                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fill();

                glow(x - 2, y - 2, 4, 4);
            }
        }

        ctx.restore();
    }

    // Armored robotic helmet

    armor([
        [-30, 0],
        [30, 0],
        [37, 20],
        [30, 48],
        [18, 60],
        [-18, 60],
        [-30, 48],
        [-37, 20]
    ], titanium);

    ctx.fillStyle = "#11151c";
    ctx.fillRect(-29, 18, 58, 19);

    // Glowing red eyes

    ctx.shadowColor = "#ff0000";
    ctx.shadowBlur = 15;

    ctx.fillStyle = "#ff2222";
    ctx.fillRect(-25, 23, 20, 7);
    ctx.fillRect(5, 23, 20, 7);

    ctx.shadowBlur = 0;

    // Scanning visor

    glow(
        -25 + (Math.sin(time * 3) + 1) * 23,
        18, 5, 19
    );

    // Mouth ventilation

    for (let i = -3; i <= 3; i++) {

        ctx.fillStyle = "#151a20";
        ctx.fillRect(i * 7 - 2, 42, 4, 10);
    }

    // Damaged armor cracks

    if (phase >= 2) {

        ctx.strokeStyle = energy;
        ctx.lineWidth = 2;

        for (let i = 0; i < phase * 3; i++) {

            const x = Math.sin(i * 7) * 40;
            const y = 65 + i * 10;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 8, y + 5);
            ctx.lineTo(x + 3, y + 13);
            ctx.lineTo(x + 12, y + 20);
            ctx.stroke();
        }
    }

    // Animated electrical sparks

    for (let i = 0; i < phase * 6; i++) {

        const x = Math.sin(time * 2 + i * 5) * 85;
        const y = 20 + (i * 31 + time * 18) % 220;

        ctx.strokeStyle = energy;
        ctx.lineWidth = 2;

        ctx.globalAlpha = 0.4 +
            Math.abs(Math.sin(time + i)) * 0.6;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 8, y - 9);
        ctx.lineTo(x + 3, y - 15);
        ctx.lineTo(x + 13, y - 24);
        ctx.stroke();
    }

    ctx.restore();

    // Boss name and health bar

    ctx.save();

    const center = b.x + b.width / 2;

    ctx.textAlign = "center";
    ctx.font = "bold 18px Courier New";

    ctx.fillStyle = energy;

    ctx.fillText(
        "MECHANICAL DESTROYER",
        center, b.y - 55
    );

    ctx.font = "bold 12px Courier New";

    ctx.fillText(
        [
            "COMBAT PROTOCOL",
            "MAXIMUM OVERDRIVE",
            "EXTINCTION PROTOCOL"
        ][phase - 1],
        center, b.y - 38
    );


    










    ctx.restore();
}

function drawShadowLord(b) {

    const t = gameState.frame * 0.08;
    const hp = b.hp / b.maxHp;
    const enraged = hp <= 0.5;

    const energy = enraged ? "#ff2255" : "#bb44ff";

    const hover = Math.sin(t) * 5;
    const swing = Math.sin(t * 2) * 0.15;

    ctx.save();

    ctx.translate(
        b.x + b.width / 2,
        b.y + hover
    );

    ctx.scale(b.width / 100, b.height / 200);

    function polygon(points, fill, stroke) {

        ctx.beginPath();

        points.forEach(([x, y], i) => {

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });

        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();

        if (stroke) {

            ctx.strokeStyle = stroke;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    // Pulsating shadow aura

    const aura = ctx.createRadialGradient(
        0, 100, 10,
        0, 100, 110 + Math.sin(t) * 8
    );

    aura.addColorStop(
        0, enraged ? "#ff003355" : "#9900ff55"
    );

    aura.addColorStop(1, "#00000000");

    ctx.fillStyle = aura;
    ctx.fillRect(-125, -25, 250, 250);

    // Floating shadow particles

    for (let i = 0; i < (enraged ? 35 : 20); i++) {

        const x = Math.sin(t + i * 5) * 85;
        const y = 210 - (t * 15 + i * 23) % 240;

        ctx.globalAlpha =
            0.2 + Math.abs(Math.sin(t + i)) * 0.5;

        ctx.fillStyle = energy;

        ctx.beginPath();
        ctx.arc(x, y, 2 + i % 4, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Animated torn cloak

    ctx.fillStyle = "#180d24";
    ctx.strokeStyle = energy;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-35, 45);
    ctx.lineTo(-65, 95);

    for (let i = 0; i <= 12; i++) {

        const x = -75 + i * 12.5;

        const y = 195 +
            Math.sin(t * 2 + i) * 9 +
            (i % 2 === 0 ? 12 : -8);

        ctx.lineTo(x, y);
    }

    ctx.lineTo(65, 95);
    ctx.lineTo(35, 45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark armored legs

    for (const side of [-1, 1]) {

        polygon([
            [side * 5, 130],
            [side * 30, 130],
            [side * 35, 185],
            [side * 10, 185]
        ], "#292033", "#655176");

        polygon([
            [side * 10, 180],
            [side * 35, 180],
            [side * 45, 200],
            [side * 5, 200]
        ], "#17121e", "#655176");
    }

    // Armored torso

    const armor = ctx.createLinearGradient(
        -40, 0, 40, 0
    );

    armor.addColorStop(0, "#17121e");
    armor.addColorStop(0.5, "#50405e");
    armor.addColorStop(1, "#17121e");

    polygon([
        [-40, 50],
        [40, 50],
        [46, 85],
        [28, 140],
        [-28, 140],
        [-46, 85]
    ], armor, "#79648c");

    // Shoulder armor and moving arms

    for (const side of [-1, 1]) {

        ctx.save();

        ctx.translate(side * 42, 65);
        ctx.rotate(side * 0.2 + swing);

        polygon([
            [-22, -12],
            [0, -25],
            [22, -12],
            [18, 18],
            [-18, 18]
        ], "#392b48", energy);

        polygon([
            [-13, 15],
            [13, 15],
            [16, 60],
            [-16, 60]
        ], armor, "#655176");

        // Claws

        for (let i = 0; i < 3; i++) {

            polygon([
                [-12 + i * 10, 55],
                [-5 + i * 10, 55],
                [-8 + i * 10, 78]
            ], "#24182e", energy);
        }

        ctx.restore();
    }

    // Pulsating chest crystal

    ctx.save();
    ctx.translate(0, 92);

    const pulse = 1 + Math.sin(t * 3) * 0.12;

    ctx.scale(pulse, pulse);
    ctx.shadowColor = energy;
    ctx.shadowBlur = 25;

    polygon([
        [0, -19],
        [14, 0],
        [0, 19],
        [-14, 0]
    ], energy, "#ffffff");

    ctx.restore();

    // Large dark horns

    for (const side of [-1, 1]) {

        polygon([
            [side * 18, 15],
            [side * 35, -5],
            [side * 40, -35],
            [side * 18, -15],
            [side * 8, 10]
        ], "#261a32", energy);
    }

    // Armored helmet

    polygon([
        [0, -8],
        [30, 8],
        [36, 30],
        [20, 52],
        [0, 62],
        [-20, 52],
        [-36, 30],
        [-30, 8]
    ], "#21182c", "#79648c");

    // Glowing eyes

    ctx.shadowColor = energy;
    ctx.shadowBlur = 20;

    polygon([
        [-26, 22],
        [-6, 28],
        [-10, 34],
        [-25, 29]
    ], energy);

    polygon([
        [26, 22],
        [6, 28],
        [10, 34],
        [25, 29]
    ], energy);

    ctx.shadowBlur = 0;

    // Animated shadow scythe

    ctx.save();

    ctx.translate(58, 100);

    ctx.rotate(
        -0.15 + Math.sin(t * 2) * 0.25
    );

    ctx.strokeStyle = "#79648c";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(0, 100);
    ctx.lineTo(0, -100);
    ctx.stroke();

    ctx.shadowColor = energy;
    ctx.shadowBlur = 20;

    ctx.fillStyle = energy;

    ctx.beginPath();
    ctx.moveTo(0, -100);

    ctx.quadraticCurveTo(
        -70, -150,
        -100, -90
    );

    ctx.quadraticCurveTo(
        -40, -120,
        -12, -55
    );

    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Orbiting void crystals

    for (let i = 0; i < 5; i++) {

        const angle =
            t * (enraged ? 1.6 : 0.8) +
            i * Math.PI * 2 / 5;

        ctx.save();

        ctx.translate(
            Math.cos(angle) * 85,
            90 + Math.sin(angle) * 75
        );

        ctx.rotate(t + i);

        ctx.shadowColor = energy;
        ctx.shadowBlur = 15;

        polygon([
            [0, -12],
            [7, 0],
            [0, 12],
            [-7, 0]
        ], energy, "#eeddff");

        ctx.restore();
    }

    // Enraged armor cracks

    if (enraged) {

        ctx.strokeStyle = energy;
        ctx.lineWidth = 2;

        for (let i = 0; i < 7; i++) {

            const x = Math.sin(i * 6) * 32;
            const y = 65 + i * 10;

            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 8, y + 6);
            ctx.lineTo(x + 3, y + 12);
            ctx.lineTo(x + 10, y + 19);
            ctx.stroke();
        }
    }

    ctx.restore();

    // Boss name and health bar

    ctx.save();

    const center = b.x + b.width / 2;

    ctx.textAlign = "center";
    ctx.font = "bold 18px Courier New";
    ctx.fillStyle = energy;

    ctx.fillText(
        enraged ? "ENRAGED SHADOW LORD" : "SHADOW LORD",
        center, b.y - 48
    );


    













    ctx.restore();
}

function drawBoss() {
    if (!boss) return;

    if (boss.name === "Shadow Lord") {

    drawShadowLord(boss);
    return;
}

    if (boss.name === "Mechanical Destroyer") {

    drawMechanicalDestroyer(boss);
    return;
}

    if (boss.name === "War Machine") {

    drawWarMachine(boss);
    return;
}

    if (boss.name === "Glacial Destroyer") {

    drawGlacialDestroyer(boss);
    return;
}

    if (boss.name === "Frost Titan") {

    drawFrostTitan(boss);
    return;
}

    if (boss.name === "Inferno Destroyer") {

    drawInfernoDestroyer(boss);
    return;
}

    if (boss.name === "Fire Demon") {

    drawFireDemon(boss);
    return;
}

    if (boss.isDestroyer) {
        drawThemedDestroyer(boss);
        return;
    }

    if (boss.name === "Skeleton King") {
        drawSkeletonKing(boss);
        return;
    }

    const bx = boss.x + boss.width / 2;
    const by = boss.y;

    if (boss.finalBoss) {
        ctx.save();

        const pulse = 1 + Math.sin(gameState.frame * 0.08) * 0.04;
        ctx.translate(bx, by + 125);
        ctx.scale(pulse, pulse);
        ctx.translate(-bx, -(by + 125));

        ctx.fillStyle = "#000000";
        ctx.strokeStyle = boss.vulnerable ? "#ffcc00" : "#22002b";
        ctx.lineWidth = boss.vulnerable ? 5 : 3;
        ctx.shadowColor = boss.vulnerable ? "#ffcc00" : "#330044";
        ctx.shadowBlur = boss.vulnerable ? 28 : 18;

        ctx.beginPath();
        ctx.moveTo(bx - 42, by + 80);
        ctx.lineTo(bx - 100, by + 38);
        ctx.lineTo(bx - 62, by + 130);
        ctx.lineTo(bx - 38, by + 105);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(bx + 42, by + 80);
        ctx.lineTo(bx + 100, by + 38);
        ctx.lineTo(bx + 62, by + 130);
        ctx.lineTo(bx + 38, by + 105);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(bx - 48, by + 65);
        ctx.quadraticCurveTo(bx - 58, by + 170, bx - 25, by + 225);
        ctx.lineTo(bx + 25, by + 225);
        ctx.quadraticCurveTo(bx + 58, by + 170, bx + 48, by + 65);
        ctx.quadraticCurveTo(bx, by + 35, bx - 48, by + 65);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.ellipse(bx, by + 70, 38, 48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = boss.abilityName === "Void Inhale" ? "#3b003f" : "#050505";
        ctx.beginPath();
        ctx.ellipse(bx, by + 92, 27, boss.abilityName === "Void Inhale" ? 34 : 19, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#e5edf2";
        for (let i = -3; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo(bx + i * 7, by + 78);
            ctx.lineTo(bx + i * 7 - 4, by + 96);
            ctx.lineTo(bx + i * 7 + 4, by + 96);
            ctx.closePath();
            ctx.fill();
        }

        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(bx - 38, by + 135);
        ctx.lineTo(bx - 62, by + 205);
        ctx.moveTo(bx + 38, by + 135);
        ctx.lineTo(bx + 62, by + 205);
        ctx.moveTo(bx - 18, by + 220);
        ctx.lineTo(bx - 38, by + 250);
        ctx.moveTo(bx + 18, by + 220);
        ctx.lineTo(bx + 38, by + 250);
        ctx.stroke();

        ctx.strokeStyle = "#777777";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(bx - 62, by + 205); ctx.lineTo(bx - 72, by + 190);
        ctx.moveTo(bx + 62, by + 205); ctx.lineTo(bx + 72, by + 190);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.restore();

        ctx.fillStyle = boss.vulnerable ? "#ffcc00" : "#ffffff";
        ctx.font = "bold 15px Courier New";
        ctx.textAlign = "center";
        ctx.fillText(boss.abilityName || boss.name, bx, by - 28);


        
        ctx.textAlign = "left";
        return;
    }

    ctx.fillStyle = boss.color;
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.arc(bx, by + 30, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(bx - 12, by + 25, 7, 7);
    ctx.fillRect(bx + 5, by + 25, 7, 7);

    // Body
    ctx.strokeStyle = boss.color;
    ctx.lineWidth = 12;

    ctx.beginPath();
    ctx.moveTo(bx, by + 55);
    ctx.lineTo(bx, by + 135);
    ctx.stroke();

    // Arms
    ctx.beginPath();
    ctx.moveTo(bx, by + 75);
    ctx.lineTo(bx - 35, by + 115);
    ctx.moveTo(bx, by + 75);
    ctx.lineTo(bx + 35, by + 115);
    ctx.stroke();

    // Legs
    ctx.beginPath();
    ctx.moveTo(bx, by + 135);
    ctx.lineTo(bx - 25, by + 195);
    ctx.moveTo(bx, by + 135);
    ctx.lineTo(bx + 25, by + 195);
    ctx.stroke();

    // Boss name
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(boss.name, bx, by - 28);


    








    ctx.textAlign = "left";
}

// ============================================
// HAZARD RENDERING
// ============================================

function drawBossHazards() {
    hazards.forEach(h => {
        ctx.save();

        if ([
    "darkOrb",
    "darkBlade",
    "darkScythe",
    "darkPillar",
    "darkBeam",
    "darkVortex"
].includes(h.type)) {

    const t = gameState.frame * 0.15;
    const color = h.color || "#bb44ff";

    const x = h.x + h.width / 2;
    const y = h.y + h.height / 2;

    // Warning before an attack activates

    if (h.delay > 0) {

        ctx.globalAlpha =
            0.15 + Math.abs(Math.sin(t)) * 0.25;

        ctx.fillStyle = color;

        ctx.fillRect(
            h.x, h.y, h.width, h.height
        );

        ctx.globalAlpha = 0.9;

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);

        ctx.strokeRect(
            h.x, h.y, h.width, h.height
        );

        ctx.restore();
        return;
    }

    ctx.shadowColor = color;
    ctx.shadowBlur = 20;

    // Dark energy orbs

    if (h.type === "darkOrb") {

        for (let i = 4; i >= 1; i--) {

            ctx.globalAlpha = 0.1;

            ctx.fillStyle = color;

            ctx.beginPath();

            ctx.arc(
                x - h.vx * i * 2,
                y - h.vy * i * 2,
                h.width / 2 + i,
                0, Math.PI * 2
            );

            ctx.fill();
        }

        ctx.globalAlpha = 1;

        ctx.fillStyle = color;

        ctx.beginPath();
        ctx.arc(
            x, y, h.width / 2,
            0, Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#160820";

        ctx.beginPath();
        ctx.arc(
            x, y, h.width / 3,
            0, Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    // Spinning phantom blades

    else if (h.type === "darkBlade") {

        ctx.translate(x, y);
        ctx.rotate(t * 3);

        ctx.fillStyle = color;

        for (let i = 0; i < 4; i++) {

            ctx.rotate(Math.PI / 2);

            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(4, -12);
            ctx.lineTo(12, -5);
            ctx.closePath();
            ctx.fill();
        }

        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    // Crescent scythe waves

    else if (h.type === "darkScythe") {

        ctx.translate(x, y);
        ctx.scale(h.vx < 0 ? -1 : 1, 1);

        ctx.fillStyle = color;

        ctx.beginPath();

        ctx.moveTo(-20, -h.height / 2);

        ctx.quadraticCurveTo(
            65, 0,
            -20, h.height / 2
        );

        ctx.quadraticCurveTo(
            15, 0,
            -20, -h.height / 2
        );

        ctx.fill();
    }

    // Rising shadow spikes

    else if (h.type === "darkPillar") {

        for (let i = 0; i < 4; i++) {

            const sx = h.x + i * h.width / 4;

            ctx.fillStyle =
                i % 2 === 0 ? color : "#241030";

            ctx.beginPath();

            ctx.moveTo(sx, h.y + h.height);

            ctx.lineTo(
                sx + h.width / 8,
                h.y + Math.sin(t + i) * 8
            );

            ctx.lineTo(
                sx + h.width / 4,
                h.y + h.height
            );

            ctx.closePath();
            ctx.fill();
        }
    }

    // Abyssal laser beam

    else if (h.type === "darkBeam") {

        ctx.fillStyle = color;

        ctx.fillRect(
            h.x, h.y, h.width, h.height
        );

        ctx.fillStyle = "#301040";

        ctx.fillRect(
            h.x,
            y - h.height * 0.3,
            h.width,
            h.height * 0.6
        );

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
            h.x,
            y - 3,
            h.width,
            6 + Math.sin(t) * 2
        );
    }

    // Rotating dark vortex

    else if (h.type === "darkVortex") {

        ctx.translate(x, y);
        ctx.rotate(t);

        ctx.fillStyle = "#170b22";

        ctx.beginPath();
        ctx.arc(
            0, 0, h.width / 2,
            0, Math.PI * 2
        );
        ctx.fill();

        for (let i = 0; i < 5; i++) {

            ctx.rotate(Math.PI * 2 / 5);

            ctx.strokeStyle = color;
            ctx.lineWidth = 5;

            ctx.beginPath();
            ctx.moveTo(0, 0);

            ctx.quadraticCurveTo(
                h.width * 0.4,
                -h.width * 0.1,
                0,
                -h.width / 2
            );

            ctx.stroke();
        }
    }

    ctx.restore();
    return;
}

        if (h.type === "robotMine") {

    const time = gameState.frame * 0.2;
    const x = h.x + h.width / 2;
    const y = h.y + h.height / 2;

    ctx.fillStyle = "#343c46";

    ctx.beginPath();
    ctx.ellipse(
        x, y + 4,
        17, 8,
        0, 0, Math.PI * 2
    );
    ctx.fill();

    ctx.strokeStyle = "#aab7c4";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#697786";
    ctx.fillRect(x - 10, y - 6, 20, 10);

    const light = h.delay > 0
        ? "#ffcc00"
        : "#ff2222";

    ctx.shadowColor = light;
    ctx.shadowBlur = 12;

    ctx.fillStyle = light;

    ctx.beginPath();
    ctx.arc(
        x, y - 5,
        4 + Math.abs(Math.sin(time)) * 2,
        0, Math.PI * 2
    );
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.restore();
    return;
}

        if ([
    "robotPlasma",
    "robotRocket",
    "robotShockwave",
    "robotBullet",
    "robotLaser",
    "robotCrusher",
    "robotTesla"
].includes(h.type)) {

    const time = gameState.frame * 0.15;

    const x = h.x + h.width / 2;
    const y = h.y + h.height / 2;

    const color =
    boss?.name === "Mechanical Destroyer"
        ? ["#00ddff", "#ff9900", "#ff2222"][
            (boss.mechanicalPhase || 1) - 1
        ]
        : boss?.systemOverdrive
            ? "#ff3333"
            : "#00ddff";

    // Attack warning zones

    if (h.delay > 0) {

        ctx.globalAlpha =
            0.15 + Math.abs(Math.sin(time * 3)) * 0.3;

        ctx.fillStyle = "#ff3333";
        ctx.fillRect(h.x, h.y, h.width, h.height);

        ctx.globalAlpha = 1;

        ctx.strokeStyle = "#ff5555";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 5]);

        ctx.strokeRect(h.x, h.y, h.width, h.height);

        ctx.setLineDash([]);

    } else if (h.type === "robotPlasma") {

        // Glowing plasma sphere

        ctx.shadowColor = color;
        ctx.shadowBlur = 15;

        ctx.fillStyle = color;

        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();

    } else if (h.type === "robotRocket") {

        // Animated homing rocket

        ctx.translate(x, y);
        ctx.rotate(Math.atan2(h.vy, h.vx));

        ctx.fillStyle = "#aab7c4";
        ctx.fillRect(-12, -6, 20, 12);

        ctx.fillStyle = "#ff3333";

        ctx.beginPath();
        ctx.moveTo(8, -6);
        ctx.lineTo(17, 0);
        ctx.lineTo(8, 6);
        ctx.closePath();
        ctx.fill();

        // Rocket fins

        ctx.fillStyle = "#555f69";

        ctx.fillRect(-12, -10, 6, 20);

        // Animated rocket exhaust

        ctx.fillStyle = "#ff8800";

        ctx.beginPath();
        ctx.moveTo(-12, -5);
        ctx.lineTo(
            -25 - Math.sin(time * 4) * 6, 0
        );
        ctx.lineTo(-12, 5);
        ctx.closePath();
        ctx.fill();

    } else if (h.type === "robotBullet") {

        ctx.translate(x, y);
        ctx.rotate(Math.atan2(h.vy, h.vx));

        ctx.shadowColor = "#ffcc00";
        ctx.shadowBlur = 8;

        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(-12, -3, 24, 6);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(4, -2, 8, 4);

    } else if (h.type === "robotLaser") {

        // Powerful laser beam

        ctx.shadowColor = "#ff2222";
        ctx.shadowBlur = 15;

        ctx.fillStyle = "#aa0000";
        ctx.fillRect(h.x, h.y, h.width, h.height);

        ctx.fillStyle = "#ff4444";

        ctx.fillRect(
            h.x + h.width * 0.15,
            h.y + h.height * 0.15,
            h.width * 0.7,
            h.height * 0.7
        );

        ctx.fillStyle = "#ffffff";

        if (h.width > h.height) {

            ctx.fillRect(
                h.x, y - 4, h.width, 8
            );

        } else {

            ctx.fillRect(
                x - 4, h.y, 8, h.height
            );
        }

    } else if (h.type === "robotCrusher") {

        // Heavy metallic crusher

        ctx.fillStyle = "#303842";
        ctx.fillRect(h.x, h.y, h.width, h.height);

        ctx.strokeStyle = "#aab7c4";
        ctx.lineWidth = 3;

        ctx.strokeRect(h.x, h.y, h.width, h.height);

        // Industrial warning stripes

        for (let i = 0; i < 5; i++) {

            ctx.fillStyle =
                i % 2 === 0 ? "#ffcc00" : "#222222";

            ctx.fillRect(
                h.x + i * h.width / 5,
                h.y + 10,
                h.width / 5,
                15
            );
        }

        // Metal crushing teeth

        ctx.fillStyle = "#aab7c4";

        for (let i = 0; i < 5; i++) {

            const sx = h.x + i * h.width / 5;

            ctx.beginPath();
            ctx.moveTo(sx, h.y + h.height - 15);
            ctx.lineTo(sx + 7, h.y + h.height);
            ctx.lineTo(sx + 14, h.y + h.height - 15);
            ctx.closePath();
            ctx.fill();
        }

    } else {

        // Tesla columns and electric shockwaves

        ctx.fillStyle = color;
        ctx.globalAlpha = 0.18;

        ctx.fillRect(h.x, h.y, h.width, h.height);

        ctx.globalAlpha = 1;

        ctx.shadowColor = color;
        ctx.shadowBlur = 10;

        for (let i = 0; i < 4; i++) {

            ctx.strokeStyle =
                i === 0 ? "#ffffff" : color;

            ctx.lineWidth = i === 0 ? 3 : 2;

            ctx.beginPath();

            if (h.type === "robotTesla") {

                ctx.moveTo(x, h.y);

                for (let j = 1; j <= 8; j++) {

                    ctx.lineTo(
                        x + Math.sin(
                            time * 3 + j * 4 + i
                        ) * h.width * 0.4,
                        h.y + h.height * j / 8
                    );
                }

            } else {

                ctx.moveTo(h.x, y);

                for (let j = 1; j <= 8; j++) {

                    ctx.lineTo(
                        h.x + h.width * j / 8,
                        y + Math.sin(
                            time * 3 + j * 4 + i
                        ) * h.height * 0.4
                    );
                }
            }

            ctx.stroke();
        }
    }

    ctx.restore();
    return;
}

        if (h.type === "frostBomb") {

    const time = gameState.frame * 0.15;

    const x = h.x + h.width / 2;
    const y = h.y + h.height / 2;

    if (h.delay > 0) {

        // Flashing explosion warning

        ctx.globalAlpha =
            0.15 + Math.abs(Math.sin(time * 3)) * 0.3;

        ctx.fillStyle = "#55bbff";
        ctx.fillRect(h.x, h.y, h.width, h.height);

        ctx.globalAlpha = 1;

        ctx.strokeStyle = "#ccffff";
        ctx.lineWidth = 2;

        ctx.setLineDash([8, 5]);
        ctx.strokeRect(h.x, h.y, h.width, h.height);
        ctx.setLineDash([]);

        // Charging ice crystal

        ctx.fillStyle = "#aaddff";

        ctx.beginPath();
        ctx.moveTo(x, y - 22);
        ctx.lineTo(x + 15, y);
        ctx.lineTo(x, y + 22);
        ctx.lineTo(x - 15, y);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

    } else {

        // Massive freezing explosion

        ctx.fillStyle = "rgba(100,190,255,0.45)";
        ctx.fillRect(h.x, h.y, h.width, h.height);

        for (let i = 0; i < 3; i++) {

            ctx.strokeStyle = i === 0
                ? "#ffffff"
                : "#88ddff";

            ctx.lineWidth = 5 - i;

            ctx.beginPath();

            ctx.ellipse(
                x, y,
                h.width * (0.2 + i * 0.12),
                h.height * (0.2 + i * 0.12),
                0, 0, Math.PI * 2
            );

            ctx.stroke();
        }

        // Flying ice fragments

        for (let i = 0; i < 16; i++) {

            const angle = i * Math.PI * 2 / 16;

            const fx = x + Math.cos(angle) *
                h.width * 0.4;

            const fy = y + Math.sin(angle) *
                h.height * 0.4;

            ctx.save();

            ctx.translate(fx, fy);
            ctx.rotate(angle + time);

            ctx.fillStyle = "#eeffff";

            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(5, 0);
            ctx.lineTo(0, 10);
            ctx.lineTo(-5, 0);
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        }
    }

    ctx.restore();
    return;
}

        if (
    ["iceShard", "iceWave", "icePillar", "frostBeam"]
        .includes(h.type)
) {

    const time = gameState.frame * 0.12;

    const x = h.x + h.width / 2;
    const y = h.y + h.height / 2;

    // Flashing warning zone
    if (h.delay > 0) {

        ctx.globalAlpha =
            0.2 + Math.abs(Math.sin(time * 3)) * 0.3;

        ctx.fillStyle = "#44bbff";
        ctx.fillRect(h.x, h.y, h.width, h.height);

        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ccffff";
        ctx.lineWidth = 2;

        ctx.setLineDash([6, 4]);
        ctx.strokeRect(h.x, h.y, h.width, h.height);
        ctx.setLineDash([]);

    } else if (h.type === "iceShard") {

        // Flying crystal projectile
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(h.vy, h.vx));

        ctx.fillStyle = "#55bbff";

        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-5, -10);
        ctx.lineTo(-13, 0);
        ctx.lineTo(-5, 10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ddffff";

        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-5, -4);
        ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();

        // Frost trail
        for (let i = 1; i <= 4; i++) {

            ctx.globalAlpha = 1 - i / 5;
            ctx.fillStyle = "#aaddff";

            ctx.beginPath();
            ctx.arc(-i * 9, 0, 4, 0, Math.PI * 2);
            ctx.fill();
        }

    } else if (h.type === "frostBeam") {

        // Outer freezing beam
        ctx.fillStyle = "#2277cc";
        ctx.fillRect(h.x, h.y, h.width, h.height);

        ctx.fillStyle = "#77ddff";

        ctx.fillRect(
            h.x, h.y + 8,
            h.width, h.height - 16
        );

        ctx.fillStyle = "#eeffff";
        ctx.fillRect(h.x, y - 6, h.width, 12);

        // Moving frost energy
        for (let i = 0; i < 12; i++) {

            const fx = (time * 40 + i * 75) % h.width;

            ctx.fillStyle = "#ffffff";

            ctx.fillRect(
                h.x + fx,
                y + Math.sin(time + i) * 12,
                12, 3
            );
        }

    } else {

        // Frozen eruptions and avalanches
        const count = h.type === "iceWave" ? 5 : 3;

        for (let i = 0; i < count; i++) {

            const sx = h.x + h.width * i / count;
            const sw = h.width / count;

            const height = h.height * (
                0.75 + Math.sin(i * 2 + time) * 0.2
            );

            ctx.fillStyle = "#4499dd";
            ctx.strokeStyle = "#ccffff";
            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(sx, h.y + h.height);

            ctx.lineTo(
                sx + sw * 0.45,
                h.y + h.height - height
            );

            ctx.lineTo(
                sx + sw,
                h.y + h.height
            );

            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Reflective crystal face
            ctx.fillStyle = "#aaddff";

            ctx.beginPath();
            ctx.moveTo(sx, h.y + h.height);

            ctx.lineTo(
                sx + sw * 0.45,
                h.y + h.height - height
            );

            ctx.lineTo(
                sx + sw * 0.5,
                h.y + h.height
            );

            ctx.closePath();
            ctx.fill();
        }
    }

    ctx.restore();
    return;
}

        if (
    ["solarBeam", "supernova", "volcanicBomb"]
        .includes(h.type)
) {

    const time = gameState.frame * 0.15;

    const x = h.x + h.width / 2;
    const y = h.y + h.height / 2;

    const warning = h.delay > 0;

    if (warning) {

        ctx.globalAlpha =
            0.3 + Math.abs(Math.sin(time * 2)) * 0.3;

        ctx.fillStyle = "#ff3300";

        ctx.fillRect(
            h.x, h.y,
            h.width, h.height
        );

        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffdd44";
        ctx.lineWidth = 3;

        ctx.setLineDash([8, 5]);

        ctx.strokeRect(
            h.x, h.y,
            h.width, h.height
        );

        ctx.setLineDash([]);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";

        ctx.fillText("!", x, y + 6);

    } else if (h.type === "solarBeam") {

        ctx.fillStyle = "#ff4400";

        ctx.fillRect(
            h.x, h.y,
            h.width, h.height
        );

        ctx.fillStyle = "#ffbb00";

        ctx.fillRect(
            h.x,
            h.y + h.height * 0.2,
            h.width,
            h.height * 0.6
        );

        ctx.fillStyle = "#ffffee";

        ctx.fillRect(
            h.x,
            y - 7,
            h.width,
            14
        );

    } else {

        // Exploding volcanic bombs and supernovas
        const radius = Math.min(
            h.width, h.height
        ) / 2;

        for (let i = 3; i >= 1; i--) {

            ctx.fillStyle = [
                "#ffffcc",
                "#ffbb00",
                "#ff3300"
            ][i - 1];

            ctx.beginPath();

            ctx.arc(
                x, y,
                radius * i / 3,
                0, Math.PI * 2
            );

            ctx.fill();
        }

        // Expanding thermal shock rings
        ctx.strokeStyle = "#ffff88";
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.arc(
            x, y,
            radius * (
                0.8 + Math.sin(time) * 0.15
            ),
            0, Math.PI * 2
        );

        ctx.stroke();
    }

    ctx.restore();
    return;
}

        if (
    ["fireball", "lavaPillar", "thermalWave"]
        .includes(h.type)
) {

    const time = gameState.frame * 0.15;

    // Warning before the attack activates
    if (h.delay > 0) {

        ctx.globalAlpha =
            0.4 + Math.sin(time * 3) * 0.2;

        ctx.fillStyle = "#ff3300";

        ctx.fillRect(
            h.x,
            h.y,
            h.width,
            h.height
        );

        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffbb22";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            h.x, h.y,
            h.width, h.height
        );

    } else if (h.type === "fireball") {

        const x = h.x + h.width / 2;
        const y = h.y + h.height / 2;

        // Fire trail
        for (let i = 1; i <= 5; i++) {

            ctx.globalAlpha = 1 - i / 6;
            ctx.fillStyle = "#ff4400";

            ctx.beginPath();

            ctx.arc(
                x - h.vx * i,
                y - h.vy * i,
                15 - i * 2,
                0, Math.PI * 2
            );

            ctx.fill();
        }

        ctx.globalAlpha = 1;

        // Outer fireball
        ctx.fillStyle = "#ff4400";

        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.fill();

        // Inner fireball
        ctx.fillStyle = "#ffcc22";

        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff5cc";

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();

    } else {

        // Animated lava pillars and thermal waves
        for (let layer = 0; layer < 3; layer++) {

            ctx.fillStyle = [
                "#cc2200",
                "#ff6600",
                "#ffdd44"
            ][layer];

            const inset = layer * h.width * 0.12;

            ctx.beginPath();

            ctx.moveTo(
                h.x + inset,
                h.y + h.height
            );

            for (let i = 0; i <= 8; i++) {

                const x =
                    h.x + inset +
                    (h.width - inset * 2) * i / 8;

                const y =
                    h.y +
                    layer * h.height * 0.2 +
                    Math.abs(
                        Math.sin(time + i * 1.7)
                    ) * h.height * 0.25;

                ctx.lineTo(x, y);
            }

            ctx.lineTo(
                h.x + h.width - inset,
                h.y + h.height
            );

            ctx.closePath();
            ctx.fill();
        }
    }

    ctx.restore();
    return;
}

        if (
    [
        "bone", "log", "meteor", "icicle",
        "missile", "shadowOrb", "thorns",
        "electric", "voidOrb"
    ].includes(h.type)
) {

    const time = gameState.frame * 0.12;

    ctx.save();

    ctx.translate(
        h.x + h.width / 2,
        h.y + h.height / 2
    );

    ctx.scale(h.width / 40, h.height / 40);

    // FALLING BONES
    if (h.type === "bone") {

        ctx.rotate(time);

        ctx.fillStyle = "#e8e4cf";

        ctx.fillRect(-4, -16, 8, 32);

        for (const y of [-16, 16]) {
            for (const x of [-5, 5]) {

                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    // FALLING LOGS
    else if (h.type === "log") {

        ctx.rotate(time * 0.5);

        ctx.fillStyle = "#795033";
        ctx.fillRect(-14, -20, 28, 40);

        ctx.strokeStyle = "#42291b";
        ctx.lineWidth = 3;

        for (let x = -8; x <= 8; x += 8) {

            ctx.beginPath();
            ctx.moveTo(x, -15);
            ctx.lineTo(x + 3, 18);
            ctx.stroke();
        }

        ctx.fillStyle = "#c69a60";

        ctx.beginPath();
        ctx.ellipse(0, -20, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // FLAMING METEORS
    else if (h.type === "meteor") {

        ctx.fillStyle = "#ff6600";

        ctx.beginPath();
        ctx.moveTo(-18, 5);
        ctx.lineTo(-12, -30 + Math.sin(time) * 6);
        ctx.lineTo(-3, -15);
        ctx.lineTo(5, -35 + Math.cos(time) * 5);
        ctx.lineTo(18, 5);
        ctx.closePath();
        ctx.fill();

        ctx.rotate(time * 0.3);

        ctx.fillStyle = "#382727";

        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ff9900";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(-12, -10);
        ctx.lineTo(2, -2);
        ctx.lineTo(-5, 8);
        ctx.lineTo(12, 15);
        ctx.stroke();
    }

    // FALLING ICICLES
    else if (h.type === "icicle") {

        ctx.fillStyle = "#88ddff";
        ctx.strokeStyle = "#ddffff";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(-15, -20);
        ctx.lineTo(15, -20);
        ctx.lineTo(0, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#eeffff";

        ctx.beginPath();
        ctx.moveTo(-10, -17);
        ctx.lineTo(0, 14);
        ctx.lineTo(3, -17);
        ctx.closePath();
        ctx.fill();
    }

    // FALLING MISSILES
    else if (h.type === "missile") {

        // Animated exhaust
        ctx.fillStyle = "#ffbb33";

        ctx.beginPath();
        ctx.moveTo(-6, -15);
        ctx.lineTo(0, -30 + Math.sin(time * 3) * 5);
        ctx.lineTo(6, -15);
        ctx.closePath();
        ctx.fill();

        // Metal casing
        ctx.fillStyle = "#aabbcc";
        ctx.fillRect(-8, -17, 16, 30);

        // Fins
        ctx.fillStyle = "#556677";
        ctx.fillRect(-14, -17, 6, 14);
        ctx.fillRect(8, -17, 6, 14);

        // Red missile tip
        ctx.fillStyle = "#ff3333";

        ctx.beginPath();
        ctx.moveTo(-8, 13);
        ctx.lineTo(0, 20);
        ctx.lineTo(8, 13);
        ctx.closePath();
        ctx.fill();
    }

    // SHADOW ENERGY ORBS
    else if (
        h.type === "shadowOrb" ||
        h.type === "voidOrb"
    ) {

        ctx.fillStyle = "rgba(150,50,255,0.25)";

        ctx.beginPath();
        ctx.arc(0, 0, 19 + Math.sin(time) * 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#190b2b";
        ctx.strokeStyle = "#aa55ff";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.rotate(time);

        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 7, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#cc88ff";

        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
    }

    // FOREST THORN ERUPTIONS
    else if (h.type === "thorns") {

        const growth = h.delay > 0
            ? Math.max(0.15, 1 - h.delay / 35)
            : 1;

        ctx.translate(0, 20);
        ctx.scale(1, growth);

        ctx.fillStyle = "#42783b";
        ctx.strokeStyle = "#a2c75b";
        ctx.lineWidth = 2;

        for (let x = -15; x <= 15; x += 10) {

            ctx.beginPath();
            ctx.moveTo(x - 6, 0);
            ctx.lineTo(x + Math.sin(x) * 5, -35);
            ctx.lineTo(x + 6, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
    }

    // ELECTRIC GROUND TRAPS
    else if (h.type === "electric") {

        ctx.fillStyle = "#778899";
        ctx.fillRect(-20, 12, 40, 8);

        ctx.strokeStyle = "#44ccff";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.moveTo(-17, 12);
        ctx.lineTo(-10, -10 + Math.sin(time) * 5);
        ctx.lineTo(-3, 5);
        ctx.lineTo(6, -20);
        ctx.lineTo(12, -3);
        ctx.lineTo(18, -15 + Math.cos(time) * 5);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    ctx.restore();

}

else if (h.type === "ice") {
            ctx.fillStyle = "#c6f5ff";
            ctx.strokeStyle = "#5fc9ff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(h.x + h.width / 2, h.y);
            ctx.lineTo(h.x + h.width, h.y + h.height);
            ctx.lineTo(h.x, h.y + h.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#effcff";
            ctx.beginPath();
            ctx.moveTo(h.x + h.width / 2, h.y + 4);
            ctx.lineTo(h.x + h.width * 0.65, h.y + h.height - 5);
            ctx.lineTo(h.x + h.width * 0.5, h.y + h.height * 0.55);
            ctx.closePath();
            ctx.fill();
        }

        else if (h.type === "laser") {
            ctx.fillStyle = "#ff4444";
            ctx.shadowColor = "#ff0000";
            ctx.shadowBlur = 4;
            ctx.fillRect(h.x, h.y, h.width, h.height);
            ctx.fillStyle = "#fff7a8";
            ctx.fillRect(h.x, h.y + h.height / 2 - 1, h.width, 2);
            ctx.shadowBlur = 0;
        }

        else if (h.type === "shadow") {
            ctx.fillStyle = "rgba(52,12,82,.92)";
            ctx.shadowColor = "#b533ff";
            ctx.shadowBlur = 4;
            ctx.beginPath();
            ctx.moveTo(h.x + h.width / 2, h.y);
            ctx.quadraticCurveTo(h.x + h.width, h.y + 8, h.x + h.width * 0.82, h.y + h.height);
            ctx.quadraticCurveTo(h.x + h.width / 2, h.y + h.height * 0.78, h.x + h.width * 0.18, h.y + h.height);
            ctx.quadraticCurveTo(h.x, h.y + 8, h.x + h.width / 2, h.y);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.fillStyle = "#cc66ff";
            ctx.fillRect(h.x + h.width * 0.30, h.y + h.height * 0.28, 5, 5);
            ctx.fillRect(h.x + h.width * 0.58, h.y + h.height * 0.28, 5, 5);
        }

        else if (h.type === "claw") {
            ctx.fillStyle = "#09090b";
            ctx.strokeStyle = "#e6edf2";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(h.x, h.y + h.height);
            ctx.lineTo(h.x + h.width * 0.18, h.y + 8);
            ctx.lineTo(h.x + h.width * 0.38, h.y + h.height);
            ctx.lineTo(h.x + h.width * 0.52, h.y + 2);
            ctx.lineTo(h.x + h.width * 0.68, h.y + h.height);
            ctx.lineTo(h.x + h.width * 0.82, h.y + 10);
            ctx.lineTo(h.x + h.width, h.y + h.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        else if (h.type === "inhale") {
            ctx.strokeStyle = "rgba(170,80,255,.9)";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.ellipse(h.x + h.width / 2, h.y + h.height / 2, h.width / 2, h.height / 2, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = "rgba(255,255,255,.55)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(h.x + h.width, h.y + h.height / 2);
            ctx.lineTo(h.x, h.y + h.height / 2);
            ctx.stroke();
        }

        else if (h.type === "spike") {
            ctx.fillStyle = "#09090b";
            ctx.strokeStyle = "#777788";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(h.x, h.y + h.height);
            ctx.lineTo(h.x + h.width * 0.20, h.y + 4);
            ctx.lineTo(h.x + h.width * 0.38, h.y + h.height);
            ctx.lineTo(h.x + h.width * 0.52, h.y);
            ctx.lineTo(h.x + h.width * 0.68, h.y + h.height);
            ctx.lineTo(h.x + h.width * 0.82, h.y + 8);
            ctx.lineTo(h.x + h.width, h.y + h.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        else if (h.type === "teeth") {
            ctx.fillStyle = "#dce4ea";
            ctx.strokeStyle = "#7b8791";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(h.x, h.y);
            ctx.lineTo(h.x + h.width * 0.5, h.y + h.height);
            ctx.lineTo(h.x + h.width, h.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        else if (h.type === "anvil") {
            ctx.fillStyle = "#777777";
            ctx.fillRect(h.x, h.y, h.width, 10);

            ctx.fillStyle = "#555555";
            ctx.fillRect(h.x + 8, h.y + 10, h.width - 16, 12);

            ctx.fillStyle = "#777777";
            ctx.fillRect(h.x + 14, h.y + 22, h.width - 28, 16);

            ctx.fillStyle = "#555555";
            ctx.fillRect(h.x + 10, h.y + h.height - 8, h.width - 20, 8);

            ctx.fillStyle = "#999999";
            ctx.fillRect(h.x + 4, h.y + 2, h.width - 8, 3);
        }

        else {
            const time = gameState.frame * 0.35;
            ctx.shadowColor = "#ff3300";
            ctx.shadowBlur = 3;
            ctx.fillStyle = "#ff5422";
            ctx.beginPath();
            ctx.moveTo(h.x, h.y + h.height);
            ctx.quadraticCurveTo(h.x + h.width * 0.2, h.y - 8 + Math.sin(time) * 3, h.x + h.width * 0.45, h.y + h.height);
            ctx.quadraticCurveTo(h.x + h.width * 0.68, h.y - 12 - Math.cos(time) * 3, h.x + h.width, h.y + h.height);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = "#ffd84a";
            ctx.beginPath();
            ctx.ellipse(h.x + h.width / 2, h.y + h.height - 5, h.width * 0.22, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        ctx.restore();
    });
}

// ============================================
// PORTAL AND LEVEL COMPLETION
// ============================================

function updatePortal() {

    // Automatically enter secret portals
    if (
        !activeSecret &&
        secretPortal &&
        !gameState.completedSecretQuests[secretPortal.quest.id] &&
        checkOverlap(player, secretPortal)
    ) {
        enterSecretLevel(secretPortal.quest);
        return;
    }

    if (activeSecret) {

    if (
        secretProgress >= activeSecret.count &&
        monsters.length === 0 &&
        !boss &&
        checkOverlap(player, portal)
    ) {
        finishSecretLevel();
    }

    return;
}

    if (
    boss ||
    monsters.length > 0 ||
    !checkOverlap(player, portal)
) {
    return;
}

if (
    gameState.level === 1 &&
    !isTutorialFinished() &&
    tutorial.step < getPortalTutorialStep()
) {
    return;
}

playSoundEffect("portal");

    const completedLevel = gameState.level;

    const firstCompletion =
    !gameState.completedLevels.includes(completedLevel);

    // Record completed levels permanently
    if (!gameState.completedLevels.includes(completedLevel)) {
        gameState.completedLevels.push(completedLevel);

        worldQuests.forEach(quest => {
    if (
        completedLevel >= quest.start &&
        completedLevel <= quest.end &&
        getQuestProgress(quest) === 50 &&
        !gameState.claimedWorldQuests[quest.id]
    ) {
        showQuestCompletedPopup(quest);
    }
});

updateQuestBadge();

        }

// Reset enemies every time a level is completed.
gameState.defeatedInLevel =
    gameState.defeatedInLevel.filter(id =>
        !id.startsWith(`${completedLevel}:`) &&
        id !== `boss:${completedLevel}`
    );

    unlockCharacters();
updateShopButtons();
if (firstCompletion && completedLevel % 50 === 0) {
    showQuestCelebration(completedLevel);
}

    // Unlock the next level without losing old progress
    gameState.highestUnlockedLevel = Math.max(
        gameState.highestUnlockedLevel,
        Math.min(completedLevel + 1, 250)
    );

    saveGame();

    // Final level
    if (completedLevel >= 250) {
        if (!gameState.victoryChoiceShown) {
            showEndLevelChoice();
        }
        return;
    }

    // World completed
    if (completedLevel % 50 === 0) {
        gameState.isPaused = true;

        playSoundEffect("victory");
        setMusicTrack("victory");

        startScreen.classList.remove("hidden");

        mainMenuButtons.classList.add("hidden");
        difficultyPanel.classList.add("hidden");

        document.getElementById("world-panel")
            .classList.remove("hidden");

        renderWorldSelection();

        return;
    }

    // Continue to the next level
    gameState.level++;
    

    loadLevel(gameState.level);
}

function showEndLevelChoice() {
    gameState.isPaused = true;
    gameState.victoryChoiceShown = true;

    initGameMusic();
    playSoundEffect("victory");
    setMusicTrack("victory");

    const title = document.getElementById("overlay-title");
    const desc = document.getElementById("overlay-desc");
    const respawnButton = document.getElementById("restart-btn");

    if (title) title.textContent = "FINAL LEVEL COMPLETE";
    if (desc) desc.textContent = "Continue the adventure or restart at level 1?";

    const finalActions = document.getElementById("final-level-actions");
    const continueButton = document.getElementById("continue-btn");
    const restartToOneButton = document.getElementById("restart-to-one-btn");

    if (respawnButton) respawnButton.classList.add("hidden");
    if (finalActions) finalActions.classList.remove("hidden");

    if (continueButton) {
    continueButton.onclick = () => {
        gameState.completedLevels = [];
        gameState.defeatedInLevel = [];
        gameState.level = 1;

        gameState.isPaused = false;
        gameState.gameOver = false;
        gameState.victory = false;
        gameState.victoryChoiceShown = false;

        player.hp = player.maxHp;

        document.getElementById("screen-overlay")
            ?.classList.add("hidden");

        document.getElementById("final-level-actions")
            ?.classList.add("hidden");

        loadLevel(1);
        updateHUD();
        updateShopButtons();
        renderWorldSelection();
        saveGame();
    };
}

    if (restartToOneButton) {
        restartToOneButton.onclick = () => {
            if (!confirm("Restart from level 1? All progress will be lost.")) return;

            localStorage.removeItem(SAVE_KEY);
            gameState.highestUnlockedLevel = 1;
gameState.completedLevels = [];
gameState.claimedWorldQuests = {};
gameState.enemyKills = {};
gameState.completedSecretQuests = {};
gameState.openedChests = {};
            gameState.level = 1;
            gameState.gold = 200;
            gameState.gems = 0;
            gameState.abilityUpgrades = {};
            gameState.indexDiscovered = {};
            gameState.indexClaimed = {};
            gameState.defeatedInLevel = [];
            gameState.victoryChoiceShown = false;
            gameState.isPaused = false;
            gameState.gameOver = false;
            gameState.victory = false;

            document.getElementById("screen-overlay")?.classList.add("hidden");
            document.getElementById("final-level-actions")?.classList.add("hidden");
            if (respawnButton) respawnButton.classList.remove("hidden");

            Object.assign(player, {
                character: "Knight",
                characterOwned: ["Knight"],
                x: 40,
                y: 400,
                vx: 0,
                vy: 0,
                hp: 100,
                maxHp: 100,
                damage: 25,
                speed: 0.8,
                maxJumps: getUnlockedJumps(),
                hasBow: false,
                hasPickedUpSword: false,
                equippedWeapon: "melee",
                hasHoverBoots: false
            });

            loadLevel(1);
            updateHUD();
            updateShopButtons();
            updateIndexDisplay();
            saveGame();
        };
    }

    document.getElementById("screen-overlay")?.classList.remove("hidden");
}

function triggerDefeat() {

    document.getElementById("restart-btn")
    ?.classList.remove("hidden");

document.getElementById("final-level-actions")
    ?.classList.add("hidden");

    initGameMusic();
    playSoundEffect("defeat");
    setMusicTrack("defeat");
    gameState.gameOver = true;
    saveGame();

    const title = document.getElementById("overlay-title");
    const desc = document.getElementById("overlay-desc");

    if (title) title.textContent = "GAME OVER";
    if (desc) desc.textContent = "You died! Press R to respawn or click the button below.";

    document.getElementById("screen-overlay")?.classList.remove("hidden");
}

function triggerGameVictory() {
    initGameMusic();
    playSoundEffect("victory");
    setMusicTrack("victory");
    gameState.gameOver = true;
    gameState.victory = true;

    saveGame();

    const title = document.getElementById("overlay-title");
    const desc = document.getElementById("overlay-desc");

    if (title) title.textContent = "VICTORY!";
    if (desc) desc.textContent =
        "You defeated the Final Destroyer and conquered the final arena!";

    document.getElementById("screen-overlay")?.classList.remove("hidden");
}

function resetToCheckpoint() {
    gameState.gameOver = false;
    gameState.victory = false;

    document.getElementById("screen-overlay")?.classList.add("hidden");

    loadLevel(gameState.level, true);
    updateHUD();
}

document.getElementById("restart-btn")?.addEventListener(
    "click",
    resetToCheckpoint
);
loadLevel(1);

updateHUD();
updateShopButtons();
updateIndexDisplay();

saveGame();
// ============================================
// RESTART GAME BUTTON
// ============================================

document.getElementById("restart-game-btn")?.addEventListener("click", () => {
    if (!confirm("Are you sure you want to restart? All progress will be lost.")) {
        return;
    }

    // Reset saved progress
    localStorage.removeItem(SAVE_KEY);
    gameState.highestUnlockedLevel = 1;
gameState.completedLevels = [];
gameState.claimedWorldQuests = {};
gameState.enemyKills = {};
gameState.completedSecretQuests = {};
gameState.openedChests = {};

    // Reset game state
    gameState.level = 1;
    gameState.gold = 200;
    gameState.isPaused = false;
    gameState.gameOver = false;
    gameState.victory = false;
    gameState.frame = 0;
    gameState.defeatedInLevel = [];
    gameState.victoryChoiceShown = false;
    gameState.gems = 0;
    gameState.gemOwned = {};
    gameState.abilityUpgrades = {};
    gameState.indexDiscovered = {};
    gameState.indexClaimed = {};

    // Reset player
    Object.assign(player, {
        character: "Knight",
        characterOwned: ["Knight"],
        x: 40,
        y: 400,
        vx: 0,
        vy: 0,
        speed: 0.8,
        jumpForce: 9,
        grounded: false,
        jumpsUsed: 0,
        maxJumps: getUnlockedJumps(),
        hp: 100,
        maxHp: 100,
        bodyUpgradeLevel: 0,
        damage: 25,
        swordUpgradeLevel: 0,
        hasBow: false,
        hasPickedUpSword: false,
        equippedWeapon: "melee",
        facing: "right",
        animCycle: 0,
        isAttacking: false,
        attackTimer: 0,
        shootCooldown: 0,
        abilityCooldown: 0,
        abilityActive: 0,
        shieldActive: false,
        isDashing: false,
        damageFlashTimer: 0,
        landingTimer: 0,
        hasHoverBoots: false,
        isHovering: false,
        hoverFuel: 100,
        maxHoverFuel: 100,
        damageFlashTimer: 0
    });

    // Close shop and game-over screens
    document.getElementById("shop-modal")?.classList.add("hidden");
    document.getElementById("screen-overlay")?.classList.add("hidden");

    keys.left = false;
    keys.right = false;

    // Start a fresh game
    loadLevel(1);

    updateHUD();
    updateShopButtons();
    updateIndexDisplay();

    saveGame();
});

// ============================================
// PART 9/10 - PHYSICS AND GAME UPDATE
// ============================================

function updateMovingMonsters() {
    monsters.forEach(m => {
        // Keep enemies inside the game world
        m.x = clamp(m.x, 0, canvas.width - m.width);
    });
}

function getHazardSpeed() {
    if (selectedDifficulty === "veryEasy") return 0.2;
    if (selectedDifficulty === "easy") return 0.6;
    return 1;
}

let hazardFrameProgress = 0;
let updateHazardsThisFrame = true;

function updatePhysics() {
    if (gameState.isPaused || gameState.gameOver) return;

    hazardFrameProgress += getHazardSpeed();

updateHazardsThisFrame =
    hazardFrameProgress >= 0.999999;

if (updateHazardsThisFrame) {
    hazardFrameProgress -= 1;
}

    if (isTutorialMovementLocked()) {
    player.vx = 0;
    player.vy = 0;
    player.isDashing = false;
    player.isHovering = false;
    return;
}

    // Auto-jump when holding the jump button
if (heldJumpKeys.size > 0 && player.grounded) {
    performJump();
}

    if (updateHazardsThisFrame) updateWindSlashes();

    const wasGrounded = player.grounded;
    gameState.frame++;
    if (player.invulnerability > 0) {
    player.invulnerability--;
}

    // Horizontal movement
const crouchSpeed = player.shieldActive
    ? 1.15
    : player.isCrouching ? 0.4 : 1;

if (player.isDashing) {
        player.x += player.vx;
    }

    else if (keys.right) {
    player.vx = player.speed * 2.5 * crouchSpeed;
    player.facing = "right";
    player.animCycle += 0.08;
}

else if (keys.left) {
    player.vx = -player.speed * 2.5 * crouchSpeed;
    player.facing = "left";
    player.animCycle += 0.08;
}

    else {
        player.vx = 0;
    }

    if (!player.isDashing) {
        player.x += player.vx;
    }

// ============================================
// SMOOTH JUMPING PHYSICS
// ============================================


const gravity = 0.32;
const maxFallSpeed = 7;

if (
    player.isHovering &&
    player.hasHoverBoots &&
    !player.grounded &&
    player.hoverFuel > 0 &&
    player.vy >= 0
) {
    player.vy += gravity * 0.15;
    player.vy = Math.min(player.vy, 0.8);
    player.hoverFuel--;
} else {
    player.vy += gravity;
    player.vy = Math.min(player.vy, maxFallSpeed);
}

// Apply vertical movement exactly once
player.y += player.vy;

// Recharge hover fuel when not hovering
if (!player.isHovering && player.hoverFuel < player.maxHoverFuel) {
    player.hoverFuel = Math.min(
        player.maxHoverFuel,
        player.hoverFuel + 0.4
    );
}

    // Screen boundaries
    player.x = clamp(
        player.x,
        0,
        canvas.width - player.width
    );

    // Grounding
    player.grounded = false;

    // Static platforms
    platforms.forEach(p => {

    const disappearing = specialObstacles.some(o =>
        o.type === "disappear" &&
        o.active &&
        checkOverlap(o, p)
    );

    if (!disappearing) {
        matchPlatformCollision(player, p);
    }
});

    // Moving platforms
    updateMovingPlatforms();

    if (player.grounded && !wasGrounded) {
        player.landingTimer = 8;
    }

    if (player.landingTimer > 0) {
        player.landingTimer--;
    }

    // Pickups and projectiles
    updateSwordPickup();
    updateArrows();

    // Environmental hazards
    	if (updateHazardsThisFrame) updateLasers();

    if (gameState.gameOver) return;

    if (updateHazardsThisFrame) updateCrushers();

    if (gameState.gameOver) return;

    if (updateHazardsThisFrame) updateSpecialObstacles();

    if (gameState.gameOver) return;

    // Falling out of world
    if (player.y > canvas.height) {
        executeRespawnReset();
        return;
    }

    // Static spikes
    for (const s of spikes) {
        if (checkOverlap(getPlayerHitbox(), s)) {
            executeRespawnReset();
            return;
        }
    }

    // Enemies
    	if (updateHazardsThisFrame) updateMonsters();
    updateMovingMonsters();

    if (gameState.gameOver) return;

    // Boss
    if (updateHazardsThisFrame) updateBoss();

    if (gameState.gameOver) return;

    // Portal
    updatePortal();

    // Timers
    updateAbilityTimers();

    if (player.attackTimer > 0) {
        player.attackTimer--;
    } else {
        player.isAttacking = false;
    }

    if (player.shootCooldown > 0) {
        player.shootCooldown--;
    }

    if (player.damageFlashTimer > 0) {
        player.damageFlashTimer--;
    }
}

// ============================================
// RESPAWNING
// ============================================

function executeRespawnReset() {
    if (gameState.gameOver) return;

    player.hp--;

    if (player.hp <= 0) {
        player.hp = 0;
        triggerDefeat();
        return;
    }

    saveGame();
    loadLevel(gameState.level, true);
}

// ============================================
// PLATFORM RENDERING
// ============================================

function drawPlatforms() {
    const env = getEnvironment(gameState.level);

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = "source-over";

    platforms.forEach(p => {
        ctx.fillStyle = env.ground;
        ctx.fillRect(p.x, p.y, p.width, p.height);

        ctx.fillStyle = env.accent;
        ctx.fillRect(p.x, p.y, p.width, 5);

        ctx.strokeStyle = "rgba(0,0,0,.3)";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.width, p.height);
    });

    ctx.restore();

    movingPlatforms.forEach(p => {

    const world = Math.floor(
        (gameState.level - 1) / 50
    );

    const x = p.x;
    const y = p.y;
    const w = p.width;
    const h = p.height;

    ctx.save();
    ctx.shadowBlur = 0;

    const palettes = [
        ["#80502e", "#69a83c"],
        ["#49302c", "#ff741c"],
        ["#499fc9", "#c3f4ff"],
        ["#596777", "#29d8ed"],
        ["#38204f", "#b365f5"]
    ];

    const [base, accent] = palettes[world];

    // Platform body
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = "#17171c";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Top surface
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, 4);

    for (let i = 12; i < w - 8; i += 20) {

        const px = x + i;

        // FOREST - wooden planks and vines
        if (world === 0) {

            ctx.fillStyle = "#50321d";
            ctx.fillRect(px, y + 5, 2, h - 5);

            ctx.strokeStyle = "#69a83c";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px, y + h);
            ctx.quadraticCurveTo(
                px - 5, y + h + 5,
                px + 2, y + h + 9
            );
            ctx.stroke();
        }

        // VOLCANO - molten cracks
        else if (world === 1) {

            ctx.strokeStyle = "#ff741c";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px, y + 4);
            ctx.lineTo(px + 5, y + h / 2);
            ctx.lineTo(px + 1, y + h);
            ctx.stroke();
        }

        // ICE CASTLE - icicles
        else if (world === 2) {

            ctx.fillStyle = "#a5e8ff";
            ctx.beginPath();
            ctx.moveTo(px - 4, y + h);
            ctx.lineTo(px, y + h + 10);
            ctx.lineTo(px + 4, y + h);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#d5f6ff";
            ctx.fillRect(px - 4, y + 7, 8, 2);
        }

        // ROBOT FACTORY - metal and energy cells
        else if (world === 3) {

            ctx.fillStyle = "#293544";
            ctx.fillRect(px - 5, y + 6, 14, 7);

            ctx.fillStyle = "#29d8ed";
            ctx.fillRect(px - 3, y + 8, 10, 3);

            ctx.fillStyle = "#aabbcc";
            ctx.fillRect(px + 10, y + 5, 2, 2);
        }

        // SHADOW REALM - magical cracks
        else if (world === 4) {

            ctx.strokeStyle = "#b365f5";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px, y + 4);
            ctx.lineTo(px - 4, y + 9);
            ctx.lineTo(px + 4, y + h);
            ctx.stroke();

            ctx.fillStyle = "#8545bc";
            ctx.fillRect(px - 3, y + h + 4, 6, 2);
        }
    }

    ctx.restore();
});

}

// ============================================
// ENVIRONMENT BACKGROUND
// ============================================

const backgroundCache = document.createElement("canvas");
const backgroundCtx = backgroundCache.getContext("2d");

let cachedBackgroundWorld = -1;
let lastBackgroundUpdate = -Infinity;

function drawBackground() {
    const world = Math.floor((gameState.level - 1) / 50);
    const now = performance.now();

    const resized =
        backgroundCache.width !== canvas.width ||
        backgroundCache.height !== canvas.height;

    if (resized) {
        backgroundCache.width = canvas.width;
        backgroundCache.height = canvas.height;
    }

    if (
        resized ||
        cachedBackgroundWorld !== world ||
        now - lastBackgroundUpdate >= 50
    ) {
        const originalCtx = ctx;

        try {
            ctx = backgroundCtx;
            drawBackgroundDetails();
        } finally {
            ctx = originalCtx;
        }

        cachedBackgroundWorld = world;
        lastBackgroundUpdate = now;
    }

    ctx.drawImage(backgroundCache, 0, 0);
}

function drawBackgroundDetails() {
    
    const w = canvas.width;
    const h = canvas.height;

    const world = Math.floor(
        (gameState.level - 1) / 50
    );

    const time = performance.now() / 1000;

    const palettes = [
        ["#45b8ed", "#c5f2e6", "#86c997", "#4d9d6a"],
        ["#35131d", "#b34b28", "#67332c", "#40232b"],
        ["#397eb9", "#d5f4ff", "#9ac7e5", "#629bc5"],
        ["#131d30", "#45566d", "#34445b", "#253142"],
        ["#10091f", "#4c246d", "#392051", "#231333"]
    ];

    const colors = palettes[world] || palettes[0];

    ctx.save();

    // Gradient sky

    const sky = ctx.createLinearGradient(0, 0, 0, h);

    sky.addColorStop(0, colors[0]);
    sky.addColorStop(1, colors[1]);

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Sun or moon

    ctx.shadowColor =
        world === 4 ? "#c48aff" : "#ffdf88";

    ctx.shadowBlur = 5;

    ctx.fillStyle =
        world === 4 ? "#c48aff" :
        world === 1 ? "#ff9944" : "#fff3a1";

    ctx.beginPath();
    ctx.arc(w * .82, h * .2, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // Distant scenery

    for (let layer = 0; layer < 2; layer++) {
        ctx.fillStyle = colors[layer + 2];

        ctx.beginPath();
        ctx.moveTo(0, h);

        for (let x = 0; x <= w; x += 10) {
            const y =
                h * (.65 + layer * .15) +
                Math.sin(x / (90 - layer * 20)) *
                (55 - layer * 10);

            ctx.lineTo(x, y);
        }

        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
    }

    // ENCHANTED FOREST

    if (world === 0) {
        for (let i = 0; i < 10; i++) {
            const x = i * w / 9;
            const y = h * .78 + Math.sin(i * 2) * 25;

            ctx.fillStyle = "#755035";
            ctx.fillRect(x - 5, y - 30, 10, 70);

            ctx.fillStyle = "#216a42";

            for (let j = 0; j < 3; j++) {
                ctx.beginPath();
                ctx.moveTo(x, y - 110 + j * 25);
                ctx.lineTo(x - 35, y - 40 + j * 25);
                ctx.lineTo(x + 35, y - 40 + j * 25);
                ctx.closePath();
                ctx.fill();
            }
        }

        // Moving clouds

        ctx.fillStyle = "#ffffffcc";

        for (let i = 0; i < 5; i++) {
            const x =
                (i * 210 + time * 12) % (w + 160) - 80;

            const y = 80 + i % 3 * 50;

            for (let j = 0; j < 3; j++) {
                ctx.beginPath();
                ctx.arc(
                    x + j * 25,
                    y - Math.sin(j) * 12,
                    25,
                    0,
                    Math.PI * 2
                );
                ctx.fill();
            }
        }
    }

    // VOLCANO

    if (world === 1) {
        ctx.fillStyle = "#3b2227";

        ctx.beginPath();
        ctx.moveTo(w * .15, h);
        ctx.lineTo(w * .48, h * .27);
        ctx.lineTo(w * .58, h * .27);
        ctx.lineTo(w * .9, h);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#ff661f";
        ctx.shadowColor = "#ff4400";
        ctx.shadowBlur = 0;
        ctx.lineWidth = 12;

        ctx.beginPath();
        ctx.moveTo(w * .53, h * .27);
        ctx.lineTo(w * .48, h * .43);
        ctx.lineTo(w * .57, h * .57);
        ctx.lineTo(w * .51, h);
        ctx.stroke();

        ctx.shadowBlur = 0;
    }

    // ICE CASTLE

    if (world === 2) {
        for (let i = 0; i < 4; i++) {
            const x = w * .28 + i * w * .12;
            const y = h * .5;

            ctx.fillStyle = "#c5edff";
            ctx.fillRect(x, y, 65, h - y);

            ctx.fillStyle = "#effbff";

            ctx.beginPath();
            ctx.moveTo(x - 10, y);
            ctx.lineTo(x + 32, y - 70);
            ctx.lineTo(x + 75, y);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#5793c4";
            ctx.fillRect(x + 24, y + 25, 17, 40);
        }
    }

    // ROBOT FACTORY

    if (world === 3) {
        for (let x = 0; x < w; x += 100) {
            ctx.fillStyle = "#39475b";
            ctx.fillRect(x + 4, 100, 92, h);

            ctx.strokeStyle = "#64748b";
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 4, 100, 92, h);

            ctx.fillStyle =
                Math.sin(time * 2 + x) > 0
                    ? "#44ffee"
                    : "#226666";

            ctx.fillRect(x + 20, 180, 60, 8);
        }

        // Industrial pipes

        ctx.strokeStyle = "#758293";
        ctx.lineWidth = 16;

        ctx.beginPath();
        ctx.moveTo(0, 70);
        ctx.lineTo(w * .7, 70);
        ctx.lineTo(w * .7, 120);
        ctx.lineTo(w, 120);
        ctx.stroke();
    }

    // SHADOW REALM

    if (world === 4) {
        for (let i = 0; i < 8; i++) {
            const x = i * w / 7;
            const y = h * .8;

            ctx.strokeStyle = "#160d23";
            ctx.lineWidth = 12;

            ctx.beginPath();
            ctx.moveTo(x, h);
            ctx.lineTo(x, y - 140);
            ctx.moveTo(x, y - 50);
            ctx.lineTo(x - 35, y - 110);
            ctx.moveTo(x, y - 75);
            ctx.lineTo(x + 40, y - 130);
            ctx.stroke();
        }
    }

    // Environmental particles

    for (let i = 0; i < 12; i++) {
        const x =
            (i * 137 + Math.sin(time + i) * 30 + w) % w;

        const movement = world === 2 ? time * 22 : -time * 15;

        const y =
            ((i * 73 + movement) % h + h) % h;

        const particleColors = [
            "#e8ff8a",
            "#ff9944",
            "#ffffff",
            "#55ffee",
            "#bb77ff"
        ];

        ctx.globalAlpha =
            .35 + Math.sin(time * 2 + i) * .25;

        ctx.fillStyle = particleColors[world] || "#ffffff";

        ctx.beginPath();
        ctx.arc(x, y, 1.5 + i % 3, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

function drawSpikes() {

    const world = Math.floor((gameState.level - 1) / 50);
    const t = gameState.frame * 0.08;

    const themes = [
        // Forest
        {
            base: "#986033",
            light: "#ce9659",
            outline: "#50301b",
            accent: "#67401f"
        },

        // Volcano
        {
            base: "#483030",
            light: "#765047",
            outline: "#241919",
            accent: "#ff6600"
        },

        // Ice Castle
        {
            base: "#50bce9",
            light: "#baf3ff",
            outline: "#22638d",
            accent: "#e8ffff"
        },

        // Robot Factory
        {
            base: "#8795a5",
            light: "#cbd5e1",
            outline: "#303b48",
            accent: "#00ddff"
        },

        // Shadow Realm
        {
            base: "#50267d",
            light: "#8749b5",
            outline: "#231136",
            accent: "#d24dff"
        }
    ];

    const theme = themes[world] || themes[0];

    spikes.forEach(s => {

        ctx.save();

        ctx.translate(s.x, s.y);
        ctx.scale(s.width / 30, s.height / 30);

        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        // Main cartoon spike
        ctx.fillStyle = theme.base;

        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(15, 0);
        ctx.lineTo(30, 30);
        ctx.closePath();
        ctx.fill();

        // Simple flat highlight
        ctx.fillStyle = theme.light;

        ctx.beginPath();
        ctx.moveTo(15, 2);
        ctx.lineTo(15, 28);
        ctx.lineTo(2, 28);
        ctx.closePath();
        ctx.fill();

        // Bold cartoon outline
        ctx.strokeStyle = theme.outline;
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(15, 0);
        ctx.lineTo(30, 30);
        ctx.closePath();
        ctx.stroke();

        // FOREST: Simple wood grain
        if (world === 0) {

            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(17, 14);
            ctx.lineTo(20, 25);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(10, 20);
            ctx.lineTo(8, 27);
            ctx.stroke();
        }

        // VOLCANO: Cartoon magma crack
        else if (world === 1) {

            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.8 + Math.sin(t) * 0.2;

            ctx.beginPath();
            ctx.moveTo(15, 10);
            ctx.lineTo(12, 18);
            ctx.lineTo(19, 22);
            ctx.lineTo(16, 29);
            ctx.stroke();

            ctx.globalAlpha = 1;
        }

        // ICE: Simple crystal shine
        else if (world === 2) {

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.moveTo(12, 10);
            ctx.lineTo(8, 19);
            ctx.stroke();
        }

        // FACTORY: Mechanical base
        else if (world === 3) {

            ctx.fillStyle = "#485461";
            ctx.fillRect(0, 25, 30, 5);

            ctx.strokeStyle = theme.outline;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(0, 25, 30, 5);

            // Glowing robotic light
            ctx.fillStyle = theme.accent;
            ctx.fillRect(12, 19, 6, 3);

            // Mounting bolts
            ctx.fillStyle = "#dce5ee";
            ctx.fillRect(3, 26, 2, 2);
            ctx.fillRect(25, 26, 2, 2);
        }

        // SHADOW: Pulsing purple crack
        else if (world === 4) {

            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = 2.5;
            ctx.globalAlpha = 0.75 + Math.sin(t) * 0.25;

            ctx.beginPath();
            ctx.moveTo(15, 10);
            ctx.lineTo(12, 17);
            ctx.lineTo(18, 22);
            ctx.lineTo(15, 29);
            ctx.stroke();

            ctx.globalAlpha = 1;
        }

        ctx.restore();
    });
}

function drawPortal() {

    if (
    activeSecret &&
    secretProgress < activeSecret.count
) return;

    if (boss || monsters.length > 0) return;

    const world = Math.floor((gameState.level - 1) / 50);
    const time = gameState.frame * 0.06;

    ctx.save();

    ctx.translate(
        portal.x + portal.width / 2,
        portal.y
    );

    ctx.scale(portal.width / 45, portal.height / 70);

    function arch(color, width) {

        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineJoin = "round";

        ctx.beginPath();
        ctx.moveTo(-22, 70);
        ctx.lineTo(-22, 23);
        ctx.quadraticCurveTo(-22, 0, 0, 0);
        ctx.quadraticCurveTo(22, 0, 22, 23);
        ctx.lineTo(22, 70);
        ctx.stroke();
    }

    const portalColors = [
        "#428f38",
        "#ff5500",
        "#4488cc",
        "#087d99",
        "#542088"
    ];

    // Portal interior
    ctx.fillStyle = portalColors[world];

    ctx.beginPath();
    ctx.moveTo(-22, 70);
    ctx.lineTo(-22, 23);
    ctx.quadraticCurveTo(-22, 0, 0, 0);
    ctx.quadraticCurveTo(22, 0, 22, 23);
    ctx.lineTo(22, 70);
    ctx.closePath();
    ctx.fill();

    // ====================================
    // WORLD 1: ENCHANTED FOREST
    // ====================================

    if (world === 0) {

        arch("#4b301c", 12);
        arch("#95643b", 8);

        // Wood grain
        ctx.strokeStyle = "#59391f";
        ctx.lineWidth = 2;

        for (const side of [-1, 1]) {

            ctx.beginPath();
            ctx.moveTo(side * 22, 65);
            ctx.quadraticCurveTo(
                side * 18, 40,
                side * 23, 20
            );
            ctx.stroke();
        }

        // Animated vines
        ctx.strokeStyle = "#397b32";
        ctx.lineWidth = 4;

        for (const side of [-1, 1]) {

            ctx.beginPath();

            for (let y = 10; y <= 70; y += 3) {

                const x = side * 23 +
                    Math.sin(y * 0.15 + time) * 4;

                if (y === 10) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }

            ctx.stroke();

            // Leaves
            for (let i = 0; i < 5; i++) {

                const y = 12 + i * 12;

                ctx.fillStyle =
                    i % 2 === 0 ? "#86cc45" : "#4a9c35";

                ctx.beginPath();
                ctx.ellipse(
                    side * 25,
                    y,
                    7, 3,
                    Math.sin(time + i) * 0.7,
                    0, Math.PI * 2
                );
                ctx.fill();
            }
        }

        // Floating magical lights
        for (let i = 0; i < 6; i++) {

            const x = Math.sin(time + i * 2) * 13;
            const y = 65 - ((time * 10 + i * 12) % 55);

            ctx.fillStyle = "#d5ff99";

            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // ====================================
    // WORLD 2: VOLCANO
    // ====================================

    else if (world === 1) {

        arch("#251d1b", 14);
        arch("#594039", 9);

        // Glowing lava cracks
        ctx.strokeStyle = "#ff9911";
        ctx.lineWidth = 2;

        for (const side of [-1, 1]) {

            ctx.beginPath();
            ctx.moveTo(side * 23, 70);
            ctx.lineTo(side * 19, 56);
            ctx.lineTo(side * 26, 44);
            ctx.lineTo(side * 20, 31);
            ctx.lineTo(side * 24, 18);
            ctx.stroke();
        }

        // Animated flames
        for (let i = 0; i < 5; i++) {

            const x = -16 + i * 8;
            const height =
                20 + Math.sin(time * 3 + i) * 12;

            ctx.fillStyle =
                i % 2 === 0 ? "#ffcc22" : "#ff7700";

            ctx.beginPath();
            ctx.moveTo(x - 5, 70);
            ctx.quadraticCurveTo(
                x - 8, 55,
                x + Math.sin(time + i) * 5,
                70 - height
            );
            ctx.quadraticCurveTo(
                x + 9, 55,
                x + 5, 70
            );
            ctx.fill();
        }

        // Rising embers
        for (let i = 0; i < 5; i++) {

            ctx.fillStyle = "#ffdd66";

            ctx.fillRect(
                Math.sin(time + i) * 15,
                65 - ((time * 15 + i * 13) % 60),
                3, 3
            );
        }
    }

    // ====================================
    // WORLD 3: ICE CASTLE
    // ====================================

    else if (world === 2) {

        arch("#75c9ee", 12);
        arch("#d5faff", 5);

        // Ice crystals
        for (const side of [-1, 1]) {

            for (let i = 0; i < 4; i++) {

                const y = 18 + i * 15;

                ctx.fillStyle = "#99e5ff";
                ctx.strokeStyle = "#eaffff";
                ctx.lineWidth = 1;

                ctx.beginPath();
                ctx.moveTo(side * 20, y + 12);
                ctx.lineTo(side * 32, y - 8);
                ctx.lineTo(side * 24, y - 4);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }

        // Shimmering ice magic
        for (let i = 0; i < 6; i++) {

            const x = Math.sin(time + i * 2) * 15;
            const y = 10 + ((time * 8 + i * 11) % 55);

            ctx.globalAlpha =
                0.5 + Math.sin(time * 2 + i) * 0.4;

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;

            ctx.beginPath();
            ctx.moveTo(x - 4, y);
            ctx.lineTo(x + 4, y);
            ctx.moveTo(x, y - 4);
            ctx.lineTo(x, y + 4);
            ctx.stroke();
        }

        ctx.globalAlpha = 1;
    }

    // ====================================
    // WORLD 4: ROBOT FACTORY
    // ====================================

    else if (world === 3) {

        // Mechanical metal frame
        ctx.fillStyle = "#46515e";
        ctx.fillRect(-30, -5, 60, 75);

        ctx.fillStyle = "#9caab8";
        ctx.fillRect(-27, -2, 54, 72);

        ctx.fillStyle = "#102d3c";
        ctx.fillRect(-20, 8, 40, 62);

        // Metal bolts
        for (const side of [-1, 1]) {

            for (let y = 5; y < 70; y += 12) {

                ctx.fillStyle = "#35404a";

                ctx.beginPath();
                ctx.arc(side * 24, y, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Glowing energy strips
        ctx.fillStyle = "#33eeff";
        ctx.fillRect(-20, 8, 3, 62);
        ctx.fillRect(17, 8, 3, 62);

        // Animated scanning laser
        const scanY = 10 + (time * 12 % 57);

        ctx.fillStyle = "rgba(0,220,255,0.25)";
        ctx.fillRect(-17, scanY - 4, 34, 8);

        ctx.fillStyle = "#bbffff";
        ctx.fillRect(-17, scanY, 34, 2);

        // Blinking status light
        ctx.fillStyle =
            Math.sin(time * 3) > 0
                ? "#66ff55"
                : "#226622";

        ctx.fillRect(-9, 1, 18, 4);
    }

    // ====================================
    // WORLD 5: SHADOW REALM
    // ====================================

    else if (world === 4) {

        arch("#13091d", 15);
        arch("#482060", 7);

        // Dark jagged spikes
        ctx.fillStyle = "#190d26";
        ctx.strokeStyle = "#8844bb";
        ctx.lineWidth = 1.5;

        for (const side of [-1, 1]) {

            for (let i = 0; i < 4; i++) {

                const y = 15 + i * 15;

                ctx.beginPath();
                ctx.moveTo(side * 20, y + 10);
                ctx.lineTo(side * 35, y - 15);
                ctx.lineTo(side * 24, y + 14);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }

        // Rotating shadow vortex
        ctx.save();

        ctx.translate(0, 36);
        ctx.scale(0.55, 1);
        ctx.rotate(time);

        for (let i = 0; i < 3; i++) {

            ctx.rotate(Math.PI * 2 / 3);

            ctx.strokeStyle = "#c477ff";
            ctx.lineWidth = 3;

            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(
                20, -5,
                25, 20,
                0, 28
            );
            ctx.stroke();
        }

        ctx.restore();

        // Pulsating dark core
        ctx.fillStyle = "#19082c";

        ctx.beginPath();
        ctx.ellipse(
            0, 36,
            6 + Math.sin(time) * 2,
            12 + Math.sin(time) * 3,
            0, 0, Math.PI * 2
        );
        ctx.fill();
    }

    // EXIT label
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#222222";
    ctx.lineWidth = 3;
    ctx.font = "bold 11px Courier New";
    ctx.textAlign = "center";

    ctx.strokeText("EXIT", 0, -12);
    ctx.fillText("EXIT", 0, -12);

    ctx.restore();
}
// ============================================
// LASER AND CRUSHER DRAWING
// ============================================

function drawLasersAndCrushers() {
    lasers.forEach(l => {
        if (!l.active) return;

        ctx.save();
        ctx.fillStyle = "#ff1f1f";
        ctx.shadowColor = "#ff0000";
        ctx.shadowBlur = 4;
        ctx.fillRect(l.x, l.y, l.width, l.height);

        ctx.fillStyle = "#fff3a6";
        ctx.fillRect(l.x, l.y + l.height / 2 - 1, l.width, 2);

        ctx.strokeStyle = "rgba(255,255,255,.75)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let px = l.x; px < l.x + l.width; px += 10) {
            ctx.moveTo(px, l.y);
            ctx.lineTo(px + 5, l.y + l.height);
        }
        ctx.stroke();
        ctx.restore();
    });

    crushers.forEach(c => {

    ctx.save();

    const t = gameState.frame;
    const cx = c.x + c.width / 2;

    const warning =
        c.state === "dropping" ||
        (c.state === "idle" && c.timer > 55);

    const energy = warning ? "#ff2222" : "#00ddff";

    // ========================================
    // HYDRAULIC PISTONS
    // ========================================

    const piston = ctx.createLinearGradient(
        cx - 8, 0, cx + 8, 0
    );

    piston.addColorStop(0, "#414b55");
    piston.addColorStop(0.3, "#aab5c0");
    piston.addColorStop(0.5, "#eeeeff");
    piston.addColorStop(0.7, "#8996a3");
    piston.addColorStop(1, "#303840");

    // Main hydraulic rod
    ctx.fillStyle = piston;
    ctx.fillRect(cx - 6, 0, 12, c.y + 4);

    // Secondary support rods
    ctx.fillStyle = "#65717c";
    ctx.fillRect(cx - 16, 15, 4, c.y);
    ctx.fillRect(cx + 12, 15, 4, c.y);

    // Hydraulic cylinder
    ctx.fillStyle = "#252e38";
    ctx.fillRect(cx - 12, 0, 24, 55);

    ctx.strokeStyle = "#8795a3";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 12, 0, 24, 55);

    // Cylinder reinforcement bands
    for (let i = 0; i < 3; i++) {
        ctx.fillStyle = "#aab5c0";
        ctx.fillRect(cx - 13, 10 + i * 17, 26, 4);
    }

    // ========================================
    // CRUSHER BODY
    // ========================================

    ctx.translate(c.x, c.y);

    const w = c.width;
    const h = c.height;

    const metal = ctx.createLinearGradient(0, 0, w, h);

    metal.addColorStop(0, "#dce5ee");
    metal.addColorStop(0.25, "#8795a3");
    metal.addColorStop(0.55, "#46525f");
    metal.addColorStop(1, "#202832");

    ctx.fillStyle = metal;
    ctx.strokeStyle = "#111820";
    ctx.lineWidth = 2;

    // Beveled armour
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(w - 6, 0);
    ctx.lineTo(w, 6);
    ctx.lineTo(w, h - 8);
    ctx.lineTo(0, h - 8);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner mechanical panel
    ctx.fillStyle = "#202a34";
    ctx.fillRect(6, 7, w - 12, h - 23);

    ctx.strokeStyle = "#778899";
    ctx.strokeRect(6, 7, w - 12, h - 23);

    // ========================================
    // GLOWING CIRCUITS
    // ========================================

    ctx.shadowColor = energy;
    ctx.shadowBlur = 7;
    ctx.strokeStyle = energy;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(9, 11);
    ctx.lineTo(15, 11);
    ctx.lineTo(15, 18);
    ctx.lineTo(w - 15, 18);
    ctx.lineTo(w - 15, 11);
    ctx.lineTo(w - 9, 11);
    ctx.stroke();

    ctx.shadowBlur = 0;

    // ========================================
    // ROTATING MECHANICAL CORE
    // ========================================

    ctx.save();
    ctx.translate(w / 2, 17);
    ctx.rotate(t * 0.05);

    ctx.fillStyle = "#101820";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = energy;
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = "#aabbcc";
        ctx.fillRect(-1, -6, 2, 4);
    }

    ctx.fillStyle = energy;
    ctx.shadowColor = energy;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // ========================================
    // WARNING LIGHTS
    // ========================================

    ctx.fillStyle = warning
        ? (Math.floor(t / 5) % 2 ? "#ff2222" : "#661111")
        : "#22ff88";

    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 8;

    ctx.fillRect(3, 4, 4, 4);
    ctx.fillRect(w - 7, 4, 4, 4);

    ctx.shadowBlur = 0;

    // ========================================
    // HAZARD STRIPES
    // ========================================

    ctx.save();

    ctx.beginPath();
    ctx.rect(0, h - 17, w, 9);
    ctx.clip();

    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(0, h - 17, w, 9);

    ctx.fillStyle = "#171717";

    for (let i = -10; i < w + 10; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, h - 17);
        ctx.lineTo(i + 6, h - 17);
        ctx.lineTo(i + 13, h - 8);
        ctx.lineTo(i + 7, h - 8);
        ctx.closePath();
        ctx.fill();
    }

    ctx.restore();

    // ========================================
    // REINFORCED CRUSHING TEETH
    // ========================================

    ctx.fillStyle = "#b8c5d1";
    ctx.strokeStyle = "#303840";
    ctx.lineWidth = 1;

    for (let i = 0; i < 5; i++) {

        const x = i * w / 5;
        const toothWidth = w / 5;

        ctx.beginPath();
        ctx.moveTo(x, h - 8);
        ctx.lineTo(x + toothWidth, h - 8);
        ctx.lineTo(x + toothWidth / 2, h);
        ctx.closePath();

        ctx.fill();
        ctx.stroke();
    }

    // ========================================
    // ARMOUR BOLTS
    // ========================================

    ctx.fillStyle = "#cbd5df";

    for (const x of [4, w - 4]) {
        for (const y of [12, 24]) {
            ctx.beginPath();
            ctx.arc(x, y, 1.7, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // ========================================
    // IMPACT SPARKS
    // ========================================

    if (c.state === "grounded" && c.timer < 18) {

        ctx.globalAlpha = 1 - c.timer / 18;
        ctx.strokeStyle = "#ffcc44";
        ctx.shadowColor = "#ff8800";
        ctx.shadowBlur = 6;

        for (let i = 0; i < 10; i++) {

            const direction = i % 2 ? 1 : -1;
            const distance = c.timer * (1 + i * 0.15);

            const sx = w / 2 + direction * distance;
            const sy = h - Math.sin(i + 1) *
                c.timer * 0.8;

            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + direction * 5, sy - 3);
            ctx.stroke();
        }
    }

    ctx.restore();
});
}

// ============================================
// SWORD PICKUP AND ARROWS
// ============================================

function drawPickupsAndArrows() {
    if (swordPickup) {
        ctx.save();
        const cx = swordPickup.x + swordPickup.width / 2;
        const cy = swordPickup.y + swordPickup.height / 2;

        ctx.translate(cx, cy);
        ctx.rotate(-Math.PI / 4 + Math.sin(gameState.frame * 0.08) * 0.12);
        ctx.fillStyle = "#d7e1e8";
        ctx.strokeStyle = "#72838e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(5, -5);
        ctx.lineTo(3, 9);
        ctx.lineTo(-3, 9);
        ctx.lineTo(-5, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(-8, 7, 16, 4);
        ctx.fillStyle = "#8b5a2b";
        ctx.fillRect(-3, 11, 6, 8);
        ctx.restore();
    }

    arrows.forEach(a => {
        if (
    a.enemyArrow &&
    a.projectileType &&
    a.projectileType !== "arrow"
) {
    ctx.save();

    const x = a.x + a.width / 2;
    const y = a.y + a.height / 2;

    switch (a.projectileType) {

        // Volcano fireball
        case "fire":
            ctx.fillStyle = "#ff4400";
            ctx.beginPath();
            ctx.arc(x, y, 7, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ffdd33";
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
            break;

        // Ice Castle shard
        case "ice":
            ctx.fillStyle = "#88eeff";
            ctx.beginPath();
            ctx.moveTo(x + 9, y);
            ctx.lineTo(x, y - 5);
            ctx.lineTo(x - 9, y);
            ctx.lineTo(x, y + 5);
            ctx.closePath();
            ctx.fill();
            break;

        // Robot Factory laser
        case "laser":
            ctx.fillStyle = "#ff2222";
            ctx.fillRect(a.x, y - 4, a.width, 8);

            ctx.fillStyle = "#ffaaaa";
            ctx.fillRect(a.x, y - 1, a.width, 2);
            break;

        // Shadow Realm magic
        case "shadow":
            ctx.fillStyle = "#7722cc";
            ctx.beginPath();
            ctx.arc(x, y, 7, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#dd88ff";
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
            break;
    }

    ctx.restore();
    return;
}

        ctx.save();
        ctx.translate(a.x + a.width / 2, a.y + a.height / 2);

        if (a.vx < 0) ctx.scale(-1, 1);

        if (
    !a.enemyArrow &&
    a.bowId &&
    a.bowId !== "gem-bow-variant-0"
) {
    ctx.fillStyle = a.bowColor;

    // Elemental arrow shaft
    ctx.fillRect(-12, -2, 24, 4);

    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(7, -7);
    ctx.lineTo(7, 7);
    ctx.closePath();
    ctx.fill();

    // Bright inner shaft
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-10, -1, 21, 2);

    // Elemental trail
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = a.bowColor;
    ctx.fillRect(-28, -3, 16, 6);

    ctx.globalAlpha = 1;
    ctx.restore();
    return;
}

        if (a.magic) {
            ctx.shadowColor = "#00ccff";
            ctx.shadowBlur = 14;
            ctx.fillStyle = "#72f0ff";
            ctx.beginPath();
            ctx.moveTo(-15, 0);
            ctx.lineTo(-4, -6);
            ctx.lineTo(12, 0);
            ctx.lineTo(-4, 6);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
        } else {
            ctx.fillStyle = "#9a5a32";
            ctx.fillRect(-10, -2, 20, 4);

            ctx.fillStyle = "#d7dde2";
            ctx.beginPath();
            ctx.moveTo(10, -7);
            ctx.lineTo(17, 0);
            ctx.lineTo(10, 7);
            ctx.lineTo(12, 0);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#c84a3a";
            ctx.beginPath();
            ctx.moveTo(-10, 0);
            ctx.lineTo(-16, -6);
            ctx.lineTo(-13, 0);
            ctx.lineTo(-16, 6);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    });
}

// ============================================
// PART 10/10 - CHARACTER GRAPHICS AND STARTUP
// ============================================

// ============================================
// CHARACTER DRAWING
// ============================================

function drawAccessoriesBehind() {

    const owned = Object.fromEntries(
    Object.values(gameState.equippedCosmetics)
        .filter(id => id && gameState.gemOwned[id])
        .map(id => [id, true])
);
    const x = player.x + player.width / 2;
    const y = player.y + player.height / 2;
    const time = gameState.frame * 0.08;

    ctx.save();
    ctx.translate(x, y);

    // Animated auras
    const auras = [
        ["gem-aura-1", "#33aaff"],
        ["gem-aura-2", "#ff3333"],
        ["gem-aura-3", "#ffcc33"]
    ];

    let ring = 0;

    auras.forEach(([id, color]) => {

        if (!owned[id]) return;

        const pulse = Math.sin(time * 2) * 2;

        ctx.globalAlpha = 0.15;
        ctx.fillStyle = color;

        ctx.beginPath();
        ctx.ellipse(
            0, 0,
            19 + pulse + ring * 4,
            29 + pulse + ring * 4,
            0, 0, Math.PI * 2
        );
        ctx.fill();

        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        ring++;
    });

    ctx.globalAlpha = 1;

    // Celestial wings
    if (owned["gem-wings-1"]) {

        for (const side of [-1, 1]) {

            ctx.save();
            ctx.scale(side, 1);

            ctx.rotate(
                Math.sin(time * 2) * 0.18
            );

            for (let i = 0; i < 5; i++) {

                ctx.fillStyle =
                    i % 2 === 0
                        ? "#e6f5ff"
                        : "#99ccff";

                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 1;

                ctx.beginPath();
                ctx.moveTo(0, -5);
                ctx.quadraticCurveTo(
                    20, -35 + i * 7,
                    36 - i * 4, -28 + i * 10
                );
                ctx.quadraticCurveTo(
                    28, 10 + i * 2,
                    0, 8
                );
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }

            ctx.restore();
        }
    }

    // Legendary banner
    if (owned["gem-legend-1"]) {

        const side =
            player.facing === "right" ? -1 : 1;

        ctx.save();
        ctx.scale(side, 1);

        // Banner pole
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(12, 20);
        ctx.lineTo(12, -38);
        ctx.stroke();

        // Animated fabric
        ctx.fillStyle = "#8b22cc";
        ctx.strokeStyle = "#ffcc33";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(12, -35);
        ctx.quadraticCurveTo(
            25, -40 + Math.sin(time) * 5,
            40, -30
        );
        ctx.lineTo(34, -20);
        ctx.lineTo(40, -10);
        ctx.quadraticCurveTo(
            25, -20 + Math.sin(time) * 5,
            12, -15
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffdd55";
        ctx.font = "bold 14px Arial";
        ctx.fillText("★", 20, -21);

        ctx.restore();
    }

    // Movement trails
    if (keys.left || keys.right) {

        const direction =
            player.facing === "right" ? -1 : 1;

        for (let i = 1; i <= 6; i++) {

            const trailX = direction * i * 7;
            const trailY = 15 +
                Math.sin(time + i) * 6;

            ctx.globalAlpha = (7 - i) / 8;

            // Shadow trail
            if (owned["gem-trail-1"]) {

                ctx.fillStyle = "#8822cc";

                ctx.beginPath();
                ctx.arc(
                    trailX, trailY,
                    7 - i * 0.7,
                    0, Math.PI * 2
                );
                ctx.fill();
            }

            // Star trail
            if (owned["gem-trail-2"]) {

                ctx.fillStyle = "#ffdd66";
                ctx.font = "12px Arial";

                ctx.fillText(
                    "★",
                    trailX,
                    trailY - 15
                );
            }
        }
    }

    ctx.restore();
}

function drawAccessoriesFront() {

    if (!isCosmeticEquipped("gem-crown-1")) return;

    const x = player.x + player.width / 2;
    const y = player.y - 8 +
        (player.crouchProgress || 0) * 9;

    ctx.save();
    ctx.translate(x, y);

    // Royal crown
    ctx.fillStyle = "#ffcc33";
    ctx.strokeStyle = "#996611";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.lineTo(-13, -5);
    ctx.lineTo(-6, 0);
    ctx.lineTo(0, -9);
    ctx.lineTo(6, 0);
    ctx.lineTo(13, -5);
    ctx.lineTo(10, 8);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    // Crown band
    ctx.fillStyle = "#e6a800";
    ctx.fillRect(-10, 5, 20, 4);

    // Crown gemstones
    ctx.fillStyle = "#dd2244";
    ctx.fillRect(-2, 0, 4, 5);

    ctx.fillStyle = "#33ccff";
    ctx.fillRect(-8, 2, 3, 3);
    ctx.fillRect(5, 2, 3, 3);

    ctx.restore();
}

function drawPlayer() {
    ctx.save();

        

    const look = getCharacter();

    const midX = player.x + player.width / 2;
    const crouchTarget =
    (player.isCrouching ||
     player.shieldActive ||
     player.abilityActive > 0) ? 1 : 0;

player.crouchProgress +=
    (crouchTarget - player.crouchProgress) * 0.22;

const crouchOffset = player.crouchProgress * 9;

const topY = player.y + crouchOffset;

    ctx.save();

    const characterAnimTime = performance.now() / 240;
    const isMoving = (keys.left || keys.right) && player.grounded;
    const retroFrame = Math.floor(characterAnimTime) % 4;
    const idleBob = player.grounded && !isMoving
        ? (retroFrame === 0 ? 0 : retroFrame === 3 ? -1 : 0)
        : 0;
    const walkBob = isMoving ? (Math.floor(player.animCycle * 2) % 2 === 0 ? 1 : 0) : 0;

    let jumpPose = "grounded";
    if (!player.grounded && player.vy < -1.2) jumpPose = "rising";
    else if (!player.grounded) jumpPose = "apex";

    const verticalStrength = player.grounded
        ? 0
        : clamp(Math.abs(player.vy) / 7, 0, 1);
    const jumpLean = jumpPose === "rising"
        ? (player.facing === "right" ? -2 - verticalStrength * 2 : 2 + verticalStrength * 2)
        : jumpPose === "apex"
            ? (player.facing === "right" ? 1 : -1)
            : 0;

    const jumpBob = jumpPose === "rising" ? -1 - verticalStrength : 0;

    ctx.translate(jumpLean, -(idleBob + walkBob) + jumpBob);

    ctx.strokeStyle =
        player.damageFlashTimer > 0
            ? "#ff0000"
            : look.body;

    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";

    // Character aura
    if (
        player.character === "Shadow Ninja" ||
        player.character === "Mage" ||
        player.character === "Doctor"
    ) {
        ctx.shadowColor = look.accent;
        ctx.shadowBlur = 3;
    }

    // ========================================
// HOVER BOOTS FUEL TANK
// ========================================

if (player.hasHoverBoots && player.isHovering) {

    ctx.save();

    const direction = player.facing === "right" ? 1 : -1;

    const tankX = midX - direction * 11 - 5;
    const tankY = topY + 15;

    const fuel = Math.max(0, Math.min(
        1,
        player.hoverFuel / player.maxHoverFuel
    ));

    const fuelColor =
        fuel > 0.5 ? "#33ee77" :
        fuel > 0.2 ? "#ffcc33" :
        "#ff3333";

    ctx.shadowBlur = 0;

    // Fuel hose connecting tank to boots
    ctx.strokeStyle = "#303844";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(tankX + 5, tankY + 20);
    ctx.quadraticCurveTo(
        tankX + 5,
        topY + 35,
        midX - direction * 5,
        topY + 37
    );
    ctx.stroke();

    // Tank body
    ctx.fillStyle = "#788899";
    ctx.strokeStyle = "#202832";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(tankX, tankY, 10, 21, 3);
    ctx.fill();
    ctx.stroke();

    // Tank cap
    ctx.fillStyle = "#b8c5d1";
    ctx.fillRect(tankX + 2, tankY - 3, 6, 4);

    // Metal highlight
    ctx.fillStyle = "#aab8c5";
    ctx.fillRect(tankX + 1, tankY + 3, 2, 14);

    // Fuel gauge background
    ctx.fillStyle = "#17212b";
    ctx.fillRect(tankX + 3, tankY + 4, 5, 13);

    // Remaining fuel
    ctx.fillStyle = fuelColor;

    const fuelHeight = 11 * fuel;

    ctx.fillRect(
        tankX + 4,
        tankY + 16 - fuelHeight,
        3,
        fuelHeight
    );

    // Fuel gauge markings
    ctx.fillStyle = "#65717c";

    for (let i = 0; i < 3; i++) {
        ctx.fillRect(
            tankX + 3,
            tankY + 7 + i * 3,
            5,
            0.6
        );
    }

    // Low fuel warning light
    ctx.fillStyle = fuel <= 0.2
        ? (Math.floor(gameState.frame / 8) % 2
            ? "#ff3333"
            : "#661111")
        : "#33ee77";

    ctx.fillRect(tankX + 4, tankY + 18, 2, 2);

    ctx.restore();
}

    // Head
    ctx.fillStyle = look.head;

    ctx.beginPath();
    ctx.arc(midX, topY + 8, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.stroke();

    // Eyes
    ctx.fillStyle = look.accent;
    ctx.fillRect(midX - 4, topY + 6, 2, 2);
    ctx.fillRect(midX + 2, topY + 6, 2, 2);

    // Knight helmet and face guard
    if (player.character === "Knight") {
        ctx.fillStyle = "#aeb6bc";
        ctx.strokeStyle = "#5f6870";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.arc(midX, topY + 8, 8.5, Math.PI, Math.PI * 2);
        ctx.lineTo(midX + 8.5, topY + 12);
        ctx.lineTo(midX - 8.5, topY + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#747e86";
        ctx.fillRect(midX - 7, topY + 9, 14, 4);

        ctx.fillStyle = "#d8dde0";
        ctx.fillRect(midX - 1.5, topY - 1, 3, 7);

        ctx.fillStyle = "#ffcc00";
        ctx.beginPath();
        ctx.moveTo(midX - 3.5, topY - 1);
        ctx.lineTo(midX + 3.5, topY - 1);
        ctx.lineTo(midX, topY - 7);
        ctx.closePath();
        ctx.fill();

        const faceDir = player.facing === "right" ? 1 : -1;

ctx.fillStyle = "#111111";

ctx.fillRect(
    midX + faceDir * 4 - 3,
    topY + 9,
    6, 3
);

// Directional face guard
ctx.fillStyle = "#aeb6bc";

ctx.fillRect(
    midX + faceDir * 7 - 2,
    topY + 8,
    4, 6
);
    }

    // Body
    ctx.shadowBlur = 0;

    if (player.character === "Knight") {
        ctx.fillStyle = "#2677cc";
        ctx.strokeStyle = "#174b9c";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(midX - 9, topY + 14);
        ctx.lineTo(midX + 9, topY + 14);
        ctx.lineTo(midX + 7, topY + 33);
        ctx.lineTo(midX - 7, topY + 33);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#bfc7cc";
        ctx.strokeStyle = "#69747b";
        ctx.beginPath();
        ctx.moveTo(midX - 7, topY + 17);
        ctx.lineTo(midX - 2, topY + 14);
        ctx.lineTo(midX + 2, topY + 14);
        ctx.lineTo(midX + 7, topY + 17);
        ctx.lineTo(midX + 5, topY + 27);
        ctx.lineTo(midX - 5, topY + 27);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(midX - 1.5, topY + 17, 3, 8);
        ctx.fillRect(midX - 4, topY + 19, 8, 3);
    } else {
        ctx.strokeStyle = look.body;
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.moveTo(midX, topY + 15);
        ctx.lineTo(midX, topY + 32);
        ctx.stroke();
    }

    // Arms
    // Arms
ctx.lineWidth = 4;

const swing = player.grounded && isMoving
    ? Math.sin(player.animCycle) * 6
    : 0;

const handDirection = player.facing === "right" ? 1 : -1;

// Equipment hand positions
const swordHandX = midX + handDirection * 15;
const swordHandY = topY + (player.isAttacking ? 19 : 25);

const shieldRaised =
    player.isCrouching || player.shieldActive;

const shieldHandX = shieldRaised
    ? midX + handDirection * 17
    : midX - handDirection * 13;

const shieldHandY = shieldRaised
    ? topY + 17
    : topY + 25;

if (player.character === "Knight") {

    ctx.strokeStyle = "#89949e";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Sword arm
    ctx.beginPath();
    ctx.moveTo(midX + handDirection * 8, topY + 17);
    ctx.lineTo(midX + handDirection * 12, topY + 27);
    ctx.lineTo(swordHandX, swordHandY);
    ctx.stroke();

    // Shield arm
    ctx.beginPath();
    ctx.moveTo(midX - handDirection * 8, topY + 17);
    ctx.lineTo(midX - handDirection * 16, topY + 22);
    ctx.lineTo(shieldHandX, shieldHandY);
    ctx.stroke();

    // Armored gloves
    ctx.fillStyle = "#c5cdd3";

    ctx.beginPath();
    ctx.arc(swordHandX, swordHandY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(shieldHandX, shieldHandY, 3.5, 0, Math.PI * 2);
    ctx.fill();

} else {

    ctx.strokeStyle = look.body;
    ctx.lineWidth = 3.5;

    ctx.beginPath();

if (player.crouchProgress > 0.05 && player.grounded) {

    const bend = player.crouchProgress;
    const direction = player.facing === "right" ? 1 : -1;
    const feetY = player.y + 46;

    const step = isMoving
        ? Math.sin(player.animCycle) * 5
        : 0;

    // Left bent leg
    ctx.moveTo(midX - 4, topY + 32);
    ctx.lineTo(
        midX - 4 + direction * 9 * bend + step,
        feetY - 5
    );
    ctx.lineTo(midX - 5 + step, feetY);

    // Right bent leg
    ctx.moveTo(midX + 4, topY + 32);
    ctx.lineTo(
        midX + 4 + direction * 9 * bend - step,
        feetY - 5
    );
    ctx.lineTo(midX + 5 - step, feetY);

} else if (jumpPose === "rising") {
        ctx.moveTo(midX, topY + 20);
        ctx.lineTo(midX - 14, topY + 12);
        ctx.moveTo(midX, topY + 20);
        ctx.lineTo(midX + 14, topY + 12);
    } else {
        ctx.moveTo(midX, topY + 20);
        ctx.lineTo(midX + swing, topY + 28);
        ctx.moveTo(midX, topY + 20);
        ctx.lineTo(midX - swing, topY + 28);
    }

    ctx.stroke();
}

    // Legs
    ctx.strokeStyle = player.character === "Knight"
    ? "#89949e"
    : look.body;

ctx.lineWidth = player.character === "Knight"
    ? 4.5
    : 3.5;

    ctx.beginPath();

if (player.crouchProgress > 0.05 && player.grounded) {

    const bend = player.crouchProgress;
    const direction = player.facing === "right" ? 1 : -1;
    const feetY = player.y + 46;

    const step = isMoving
        ? Math.sin(player.animCycle) * 5
        : 0;

    // Left bent leg
    ctx.moveTo(midX - 4, topY + 32);
    ctx.lineTo(
        midX - 4 + direction * 9 * bend + step,
        feetY - 5
    );
    ctx.lineTo(midX - 5 + step, feetY);

    // Right bent leg
    ctx.moveTo(midX + 4, topY + 32);
    ctx.lineTo(
        midX + 4 + direction * 9 * bend - step,
        feetY - 5
    );
    ctx.lineTo(midX + 5 - step, feetY);

} else if (jumpPose === "rising") { 
        ctx.moveTo(midX - 2, topY + 32);
        ctx.lineTo(midX - 10, topY + 39);
        ctx.lineTo(midX - 13, topY + 36);

        ctx.moveTo(midX + 2, topY + 32);
        ctx.lineTo(midX + 10, topY + 39);
        ctx.lineTo(midX + 13, topY + 36);
    } else if (jumpPose === "apex") {
        ctx.moveTo(midX - 2, topY + 32);
        ctx.lineTo(midX - 8, topY + 43);
        ctx.lineTo(midX - 13, topY + 43);

        ctx.moveTo(midX + 2, topY + 32);
        ctx.lineTo(midX + 8, topY + 43);
        ctx.lineTo(midX + 13, topY + 43);
    } else {
        ctx.moveTo(midX - 4, topY + 32);
ctx.lineTo(midX - 5 + swing, topY + 46);

ctx.moveTo(midX + 4, topY + 32);
ctx.lineTo(midX + 5 - swing, topY + 46);
    }

    ctx.stroke();

    if (player.character === "Knight") {
        ctx.fillStyle = "#b7bdc1";
        if (player.grounded) {
    const bootSwing = player.crouchProgress > 0.05
    ? (isMoving ? Math.sin(player.animCycle) * 5 : 0)
    : swing;

ctx.fillRect(
    midX - 8 + bootSwing,
    player.y + 42, 7, 5
);

ctx.fillRect(
    midX + 2 - bootSwing,
    player.y + 42, 7, 5
);
}
    }

    // Rogue hood, layered coat, and scarf
    if (player.character === "Rogue") {
        ctx.fillStyle = "#191919";
        ctx.strokeStyle = "#080808";
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.moveTo(midX - 9, topY + 9);
        ctx.quadraticCurveTo(midX - 11, topY - 4, midX, topY - 6);
        ctx.quadraticCurveTo(midX + 11, topY - 4, midX + 9, topY + 9);
        ctx.lineTo(midX + 6, topY + 13);
        ctx.lineTo(midX - 6, topY + 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#262626";
        ctx.beginPath();
        ctx.moveTo(midX - 8, topY + 15);
        ctx.lineTo(midX + 8, topY + 15);
        ctx.lineTo(midX + 10, topY + 34);
        ctx.lineTo(midX - 10, topY + 34);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#991111";
        ctx.beginPath();
        ctx.moveTo(midX - 5, topY + 14);
        ctx.lineTo(midX + 5, topY + 14);
        ctx.lineTo(midX + 13, topY + 24);
        ctx.lineTo(midX + 5, topY + 21);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#111111";
        ctx.fillRect(midX - 6, topY + 21, 12, 3);
        ctx.fillRect(midX - 6, topY + 27, 12, 3);
    }

    // Mage hood, robes, belt, and crystal staff
    if (player.character === "Mage") {
        ctx.fillStyle = "#55208f";
        ctx.strokeStyle = "#35105e";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(midX - 10, topY + 13);
        ctx.quadraticCurveTo(midX - 12, topY - 1, midX, topY - 5);
        ctx.quadraticCurveTo(midX + 12, topY - 1, midX + 10, topY + 13);
        ctx.lineTo(midX + 8, topY + 35);
        ctx.lineTo(midX - 8, topY + 35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#7733b8";
        ctx.beginPath();
        ctx.moveTo(midX - 8, topY + 16);
        ctx.lineTo(midX + 8, topY + 16);
        ctx.lineTo(midX + 11, topY + 34);
        ctx.lineTo(midX - 11, topY + 34);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#d8b86a";
        ctx.fillRect(midX - 8, topY + 28, 16, 3);

        ctx.strokeStyle = "#8b6333";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(midX - 13, topY + 6);
        ctx.lineTo(midX - 13, topY + 45);
        ctx.stroke();

        ctx.fillStyle = "#00eaff";
        ctx.shadowColor = "#00ccff";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(midX - 13, topY - 2);
        ctx.lineTo(midX - 8, topY + 5);
        ctx.lineTo(midX - 13, topY + 10);
        ctx.lineTo(midX - 18, topY + 5);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // Robot head, chest plating, joints, and reactor
    if (player.character === "Robot") {
        ctx.fillStyle = "#9da5aa";
        ctx.strokeStyle = "#50585d";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(midX - 8, topY + 1);
        ctx.lineTo(midX + 8, topY + 1);
        ctx.lineTo(midX + 9, topY + 13);
        ctx.lineTo(midX - 9, topY + 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#20272b";
        ctx.fillRect(midX - 6, topY + 7, 12, 4);

        ctx.fillStyle = "#00ddea";
        ctx.fillRect(midX - 4, topY + 8, 3, 2);
        ctx.fillRect(midX + 1, topY + 8, 3, 2);

        ctx.fillStyle = "#777f84";
        ctx.beginPath();
        ctx.moveTo(midX - 10, topY + 15);
        ctx.lineTo(midX + 10, topY + 15);
        ctx.lineTo(midX + 8, topY + 34);
        ctx.lineTo(midX - 8, topY + 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#30383c";
        ctx.fillRect(midX - 6, topY + 20, 12, 8);

        ctx.fillStyle = "#00ffff";
        ctx.beginPath();
        ctx.arc(midX, topY + 24, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#4d5559";
        ctx.fillRect(midX - 8, topY + 34, 6, 10);
        ctx.fillRect(midX + 2, topY + 34, 6, 10);
    }

    // Shadow Ninja hood, mask, sash, and trailing aura
    if (player.character === "Shadow Ninja") {
        ctx.fillStyle = "#171020";
        ctx.strokeStyle = "#09050d";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(midX - 9, topY + 10);
        ctx.lineTo(midX - 11, topY - 2);
        ctx.lineTo(midX, topY - 7);
        ctx.lineTo(midX + 11, topY - 2);
        ctx.lineTo(midX + 9, topY + 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#4b1d72";
        ctx.fillRect(midX - 8, topY + 8, 16, 5);

        ctx.fillStyle = "#cc66ff";
        ctx.fillRect(midX - 5, topY + 8, 3, 2);
        ctx.fillRect(midX + 2, topY + 8, 3, 2);

        ctx.fillStyle = "#1b1326";
        ctx.beginPath();
        ctx.moveTo(midX - 8, topY + 15);
        ctx.lineTo(midX + 8, topY + 15);
        ctx.lineTo(midX + 10, topY + 35);
        ctx.lineTo(midX - 10, topY + 35);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#aa30e8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(midX - 8, topY + 31);
        ctx.quadraticCurveTo(midX - 16, topY + 38, midX - 12, topY + 46);
        ctx.moveTo(midX + 8, topY + 31);
        ctx.quadraticCurveTo(midX + 16, topY + 38, midX + 12, topY + 46);
        ctx.stroke();

        ctx.strokeStyle = "#bb00ff";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#bb00ff";
        ctx.shadowBlur = 10;
        ctx.strokeRect(player.x - 4, player.y - 4, player.width + 8, player.height + 8);
        ctx.shadowBlur = 0;
    }

    // Doctor coat, shirt, stethoscope, and medical cross
    if (player.character === "Doctor") {
        ctx.fillStyle = "#eef3f5";
        ctx.strokeStyle = "#aab7be";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(midX - 10, topY + 14);
        ctx.lineTo(midX + 10, topY + 14);
        ctx.lineTo(midX + 12, topY + 34);
        ctx.lineTo(midX - 12, topY + 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#dce5e8";
        ctx.fillRect(midX - 2, topY + 15, 4, 19);

        ctx.strokeStyle = "#72828a";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(midX - 5, topY + 15);
        ctx.quadraticCurveTo(midX - 7, topY + 24, midX - 2, topY + 27);
        ctx.quadraticCurveTo(midX, topY + 29, midX + 2, topY + 27);
        ctx.quadraticCurveTo(midX + 7, topY + 24, midX + 5, topY + 15);
        ctx.stroke();

        ctx.fillStyle = "#39d98a";
        ctx.fillRect(midX - 2.5, topY + 19, 5, 12);
        ctx.fillRect(midX - 6.5, topY + 22.5, 13, 5);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(midX - 9, topY + 17);
        ctx.lineTo(midX - 6, topY + 31);
        ctx.moveTo(midX + 9, topY + 17);
        ctx.lineTo(midX + 6, topY + 31);
        ctx.stroke();
    }

    // Knight cape
if (player.character === "Knight") {

    ctx.save();

    ctx.translate(midX, topY);
    ctx.scale(player.facing === "right" ? 1 : -1, 1);

    ctx.fillStyle = "#174b9c";
    ctx.strokeStyle = "#0c2f68";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(-7, 16);
    ctx.quadraticCurveTo(-16, 27, -12, 43);
    ctx.quadraticCurveTo(-5, 37, -1, 31);
    ctx.lineTo(2, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#ffcc66";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(-11, 38);
    ctx.lineTo(-5, 35);
    ctx.stroke();

    ctx.restore();
}

    // Archer hood and quiver
    if (player.character === "Archer") {
        ctx.fillStyle = "#4f3828";
        ctx.beginPath();
        ctx.moveTo(midX - 9, topY + 7);
        ctx.quadraticCurveTo(midX, topY - 4, midX + 9, topY + 7);
        ctx.lineTo(midX + 7, topY + 14);
        ctx.quadraticCurveTo(midX, topY + 10, midX - 7, topY + 14);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#70462d";
        ctx.fillRect(midX - 9, topY + 15, 18, 18);

        ctx.fillStyle = "#3f2a1d";
        ctx.fillRect(midX + 7, topY + 18, 6, 16);

        ctx.strokeStyle = "#d8b56a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(midX + 8, topY + 19);
        ctx.lineTo(midX + 12, topY + 7);
        ctx.moveTo(midX + 10, topY + 19);
        ctx.lineTo(midX + 15, topY + 9);
        ctx.stroke();

        ctx.fillStyle = "#6c4a31";
        ctx.fillRect(midX - 10, topY + 30, 20, 4);
    }

    // Realistic bow and aimed arrow
    // Equipped bow design
if (
    player.character === "Archer" ||
    (player.hasBow &&
     player.equippedWeapon === "bow")
) {
    ctx.save();

    ctx.translate(
        midX + (player.facing === "right" ? 11 : -11),
        topY + 22
    );

    ctx.scale(
        player.facing === "right" ? 1 : -1,
        1
    );

    drawEquippedBow(getEquippedBow());

    ctx.restore();
}

    
        else if (
    player.hasPickedUpSword &&
    (!player.isAttacking || player.character === "Knight")
) {
    ctx.save();

    const direction = player.facing === "right" ? 1 : -1;
    const isKnight = player.character === "Knight";

    ctx.translate(
        isKnight ? swordHandX : midX + direction * 10,
        isKnight ? swordHandY : topY + 24
    );

    ctx.scale(direction, 1);

    ctx.rotate(player.isAttacking ? 0.2 : -0.85);

    // Sword blade
    const sword = getEquippedSword();

    ctx.fillStyle = sword.color;
    ctx.strokeStyle = "#687985";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(7, -3.5);
    ctx.lineTo(31, -3.5);
    ctx.lineTo(38, 0);
    ctx.lineTo(31, 3.5);
    ctx.lineTo(7, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blade reflection
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(9, -1.5);
    ctx.lineTo(31, -1.5);
    ctx.stroke();

    // Sword handle
    ctx.fillStyle = "#62402b";
    ctx.fillRect(-6, -2.5, 12, 5);

    // Golden crossguard
    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(5, -7, 3, 14);

    // Golden pommel
    ctx.beginPath();
    ctx.arc(-7, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    // Glove wrapped around the handle
    if (isKnight) {
        ctx.fillStyle = "#bfc7cc";
        ctx.strokeStyle = "#69747b";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    ctx.restore();
}
    

    // Melee attack
    if (player.isAttacking) {
        ctx.save();
        ctx.translate(midX, topY + 20);

        const direction = player.facing === "right" ? 1 : -1;
        ctx.scale(direction, 1);

        ctx.strokeStyle = "rgba(255,255,210,.95)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 42, -0.75, 0.75);
        ctx.stroke();

        ctx.strokeStyle = "#ffb84d";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 48, -0.55, 0.55);
        ctx.stroke();
        ctx.restore();
    }

    // Shield
    // Shield
if (player.character === "Knight") {

    ctx.save();

    ctx.translate(shieldHandX, shieldHandY);
    ctx.scale(handDirection, 1);

    // Shield outline
    ctx.fillStyle = "#174b9c";
    ctx.strokeStyle = player.shieldActive
        ? "#ffdf45"
        : "#aebbc5";

    ctx.lineWidth = 2.5;

    if (player.shieldActive) {
        ctx.shadowColor = "#ffcc00";
        ctx.shadowBlur = 3;
    }

    ctx.beginPath();
    ctx.moveTo(-10, -12);
    ctx.lineTo(10, -12);
    ctx.lineTo(9, 3);
    ctx.quadraticCurveTo(7, 10, 0, 15);
    ctx.quadraticCurveTo(-7, 10, -9, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Shield inner decoration
    ctx.fillStyle = "#2677cc";

    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(6, -8);
    ctx.lineTo(5, 3);
    ctx.lineTo(0, 10);
    ctx.lineTo(-5, 3);
    ctx.closePath();
    ctx.fill();

    // Golden cross
    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(-1.5, -8, 3, 17);
    ctx.fillRect(-6, -3, 12, 3);

    ctx.restore();

} else if (player.shieldActive || player.isCrouching) {

    ctx.save();

    ctx.strokeStyle = "#00ccff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(midX, topY + 23, 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

    // =================================
    // SPECIALIZED CHARACTER ANIMATIONS
    // =================================

    const animTime = performance.now() / 100;

    ctx.save();

    if (player.character === "Knight") {
        // Cape flutter and shield glint.
        ctx.fillStyle = "rgba(255,204,0,.65)";
        const glint = 3 + Math.sin(animTime) * 3;
        ctx.fillRect(midX + 7, topY + 18 + glint * 0.15, 2, 2);

        if (player.isAttacking) {
            ctx.strokeStyle = "rgba(255,235,170,.9)";
            ctx.lineWidth = 4;
            ctx.beginPath();
            if (player.facing === "right") {
    ctx.arc(midX, topY + 23, 38, -0.9, 0.75);
} else {
    ctx.arc(
        midX, topY + 23, 38,
        Math.PI - 0.75,
        Math.PI + 0.9
    );
}
            ctx.stroke();
        }
    }

    else if (player.character === "Rogue") {
        // Hood shadow flicker and dash-afterimages.
        ctx.fillStyle = "rgba(255,40,40,.12)";
        ctx.beginPath();
        ctx.arc(midX, topY + 8, 10 + Math.sin(animTime) * 1.5, 0, Math.PI * 2);
        ctx.fill();

        if (player.isDashing) {
            const direction = player.facing === "right" ? 1 : -1;
            ctx.fillStyle = "rgba(210,30,30,.22)";
            for (let i = 1; i <= 3; i++) {
                ctx.beginPath();
                ctx.ellipse(midX - direction * i * 9, topY + 24, 7, 15 - i * 2, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    else if (player.character === "Archer") {
        // Nocked arrow pulse while ranged attacks are equipped.
        if (player.hasBow && player.equippedWeapon === "bow") {
            const draw = 4 + (player.shootCooldown > 0 ? 3 : 0);
            ctx.strokeStyle = "rgba(216,181,106,.9)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(midX - draw, topY + 22);
            ctx.lineTo(midX + (player.facing === "right" ? 15 : -15), topY + 22);
            ctx.stroke();
        }

        if (player.character === "Archer" && player.abilityActive > 0) {
            ctx.strokeStyle = "rgba(255,220,150,.75)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(midX, topY + 23, 18 + Math.sin(animTime) * 3, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    else if (player.character === "Mage") {
        // Orbiting runes around the raised crystal staff.
        ctx.save();
        ctx.translate(midX - 13, topY + 5);
        ctx.rotate(animTime * 0.09);
        ctx.fillStyle = "rgba(90,220,255,.8)";
        ctx.shadowColor = "#00ccff";
        ctx.shadowBlur = 2;
        for (let i = 0; i < 3; i++) {
            const angle = i * Math.PI * 2 / 3;
            ctx.beginPath();
            ctx.arc(Math.cos(angle) * 9, Math.sin(angle) * 9, 1.8, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    else if (player.character === "Robot") {
        // Pulsing cyan reactor and venting steam.
        ctx.fillStyle = player.abilityActive > 0 ? "#ffffff" : "#00ffff";
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 8 + Math.sin(animTime) * 5;
        ctx.beginPath();
        ctx.arc(midX, topY + 24, 3.5 + Math.sin(animTime) * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = "rgba(180,240,255,.55)";
        ctx.beginPath();
        ctx.arc(midX - 6, topY + 5 - (gameState.frame % 18) * 0.3, 2, 0, Math.PI * 2);
        ctx.arc(midX + 6, topY + 3 - (gameState.frame % 18) * 0.25, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    else if (player.character === "Shadow Ninja") {
        // Purple afterimages, clone ring, and dash streaks.
        if (player.isDashing) {
            const direction = player.facing === "right" ? 1 : -1;

            ctx.fillStyle = "rgba(170,0,255,.20)";
            ctx.strokeStyle = "rgba(225,150,255,.68)";
            ctx.lineWidth = 2;

            for (let i = 1; i <= 4; i++) {
                const trailX = midX - direction * i * 12;
                ctx.beginPath();
                ctx.ellipse(trailX, topY + 23, 7 - i * 0.7, 18 - i, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            }

            ctx.strokeStyle = "rgba(204,82,255,.85)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(midX - direction * 18, topY + 20);
            ctx.lineTo(midX - direction * 48, topY + 20);
            ctx.moveTo(midX - direction * 14, topY + 32);
            ctx.lineTo(midX - direction * 38, topY + 32);
            ctx.stroke();
        } else {
            ctx.fillStyle = `rgba(187,0,255,${0.08 + Math.sin(animTime) * 0.03})`;
            ctx.beginPath();
            ctx.ellipse(midX, topY + 24, 16, 24, 0, 0, Math.PI * 2);
            ctx.fill();

            if (player.abilityActive > 0) {
                ctx.strokeStyle = "rgba(225,150,255,.9)";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(midX, topY + 23, 26 + Math.sin(animTime) * 4, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
    }

    else if (player.character === "Doctor") {
        // Green medical pulse and healing ring.
        if (player.abilityActive > 0) {
            const pulse = 24 + (180 - player.abilityActive) * 0.12;
            ctx.strokeStyle = "rgba(57,217,138,.75)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(midX, topY + 23, pulse, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = "rgba(57,217,138,.18)";
            ctx.beginPath();
            ctx.arc(midX, topY + 23, 12 + Math.sin(animTime) * 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = "rgba(57,217,138,.55)";
            ctx.beginPath();
            ctx.arc(midX + 7, topY + 4 + Math.sin(animTime) * 2, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    ctx.restore();

    // =================================
    // CHARACTER-SPECIFIC ACTION ANIMATIONS
    // =================================

    const actionTime = performance.now() / 90;
    ctx.save();

    if (player.character === "Knight") {
        ctx.strokeStyle = "#ffcc66";
        ctx.lineWidth = 2;

        if (!player.grounded) {
            ctx.beginPath();
            ctx.stroke();
        }

        if (player.isAttacking) {
            ctx.strokeStyle = "#fff0b3";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(midX, topY + 23, 42, -1.15, 0.85);
            ctx.stroke();
        }

        if (player.hasBow && player.equippedWeapon === "bow") {
            ctx.strokeStyle = "#caa15d";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(midX, topY + 22);
            ctx.lineTo(midX + (player.facing === "right" ? 24 : -24), topY + 22);
            ctx.stroke();
        }
    }

    else if (player.character === "Rogue") {
        if (!player.grounded) {
            ctx.strokeStyle = "rgba(255,60,60,.75)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(midX - 5, topY + 40);
            ctx.lineTo(midX - 13, topY + 50);
            ctx.moveTo(midX + 5, topY + 40);
            ctx.lineTo(midX + 13, topY + 50);
            ctx.stroke();
        }

        if (player.isAttacking) {
            ctx.strokeStyle = "rgba(255,70,70,.9)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(midX, topY + 24, 34, -1.2, 1.1);
            ctx.stroke();
        }

        if (player.isDashing) {
            ctx.fillStyle = "rgba(255,40,40,.28)";
            ctx.fillRect(midX - (player.facing === "right" ? 28 : -12), topY + 8, 16, 34);
        }

        if (player.hasBow && player.equippedWeapon === "bow") {
            ctx.strokeStyle = "#d84a4a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(midX + (player.facing === "right" ? 12 : -12), topY + 22, 11, -1.2, 1.2);
            ctx.stroke();
        }
    }

    else if (player.character === "Archer") {
        if (!player.grounded) {
            ctx.fillStyle = "rgba(216,181,106,.6)";
            ctx.beginPath();
            ctx.ellipse(midX - 8, topY + 44, 3, 7, 0, 0, Math.PI * 2);
            ctx.ellipse(midX + 8, topY + 44, 3, 7, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (player.isAttacking) {
            ctx.strokeStyle = "#f4d28b";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(midX, topY + 20);
            ctx.lineTo(midX + (player.facing === "right" ? 48 : -48), topY + 12);
            ctx.stroke();
        }

        if (player.shootCooldown > 0) {
            ctx.fillStyle = "rgba(255,234,169,.9)";
            ctx.beginPath();
            ctx.arc(midX + (player.facing === "right" ? 23 : -23), topY + 22, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        if (player.abilityActive > 0) {
            ctx.strokeStyle = "rgba(255,220,150,.8)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(midX, topY + 23, 20 + Math.sin(actionTime) * 4, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    else if (player.character === "Mage") {
        if (!player.grounded) {
            ctx.fillStyle = "rgba(90,220,255,.35)";
            ctx.beginPath();
            ctx.moveTo(midX - 10, topY + 38);
            ctx.lineTo(midX, topY + 55 + Math.sin(actionTime) * 4);
            ctx.lineTo(midX + 10, topY + 38);
            ctx.closePath();
            ctx.fill();
        }

        if (player.isAttacking) {
            ctx.strokeStyle = "rgba(255,255,255,.9)";
            ctx.shadowColor = "#00ccff";
            ctx.shadowBlur = 3;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(midX - 13, topY + 5, 17, -1.3, 1.3);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        if (player.shootCooldown > 0 || player.abilityActive > 0) {
            ctx.fillStyle = "rgba(0,220,255,.7)";
            ctx.beginPath();
            ctx.arc(midX - 13, topY + 4, 7 + Math.sin(actionTime) * 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    else if (player.character === "Robot") {
        if (isMoving) {
            ctx.fillStyle = "rgba(160,230,255,.55)";
            ctx.beginPath();
            ctx.arc(midX - 8, topY + 48, 3, 0, Math.PI * 2);
            ctx.arc(midX + 8, topY + 48, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        if (!player.grounded) {
            ctx.fillStyle = "rgba(0,220,255,.55)";
            ctx.beginPath();
            ctx.moveTo(midX - 7, topY + 43);
            ctx.lineTo(midX - 4, topY + 54);
            ctx.lineTo(midX, topY + 43);
            ctx.closePath();
            ctx.fill();
        }

        if (player.isAttacking) {
            ctx.fillStyle = "rgba(0,238,255,.45)";
            ctx.beginPath();
            ctx.arc(midX + (player.facing === "right" ? 42 : -42), topY + 23, 10, 0, Math.PI * 2);
            ctx.fill();
        }

        if (player.shootCooldown > 0) {
            ctx.strokeStyle = "#00ffff";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(midX, topY + 24);
            ctx.lineTo(midX + (player.facing === "right" ? 28 : -28), topY + 24);
            ctx.stroke();
        }
    }

    else if (player.character === "Shadow Ninja") {

        if (isMoving) {
            ctx.fillStyle = "rgba(170,40,255,.18)";
            ctx.beginPath();
            ctx.ellipse(midX - (player.facing === "right" ? 12 : -12), topY + 43, 10, 3, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (!player.grounded) {
            // Jump/fall shadows are intentionally omitted; only the circular spin rings remain.
        }

        if (player.isAttacking) {
            ctx.strokeStyle = "#d14cff";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(midX, topY + 24, 38, -1.2, 1.2);
            ctx.stroke();
        }

        if (player.isDashing) {
            ctx.fillStyle = "rgba(180,50,255,.22)";
            ctx.fillRect(midX - (player.facing === "right" ? 35 : -5), topY + 5, 30, 42);
        }

        if (player.hasBow && player.equippedWeapon === "bow") {
            ctx.strokeStyle = "#bb55ff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(midX + (player.facing === "right" ? 12 : -12), topY + 22, 12, -1.3, 1.3);
            ctx.stroke();
        }
    }

    else if (player.character === "Doctor") {
        if (!player.grounded) {
            ctx.strokeStyle = "rgba(57,217,138,.7)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(midX - 8, topY + 42);
            ctx.lineTo(midX - 12, topY + 50);
            ctx.moveTo(midX + 8, topY + 42);
            ctx.lineTo(midX + 12, topY + 50);
            ctx.stroke();
        }

        if (player.isAttacking) {
            ctx.fillStyle = "rgba(255,255,255,.7)";
            ctx.fillRect(midX + (player.facing === "right" ? 22 : -26), topY + 18, 4, 10);
            ctx.fillRect(midX + (player.facing === "right" ? 19 : -23), topY + 21, 10, 4);
        }

        if (player.abilityActive > 0) {
            ctx.strokeStyle = "rgba(57,217,138,.9)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(midX, topY + 23, 26 + Math.sin(actionTime) * 3, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (player.hasBow && player.equippedWeapon === "bow") {
            ctx.strokeStyle = "#39d98a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(midX + (player.facing === "right" ? 12 : -12), topY + 22, 11, -1.2, 1.2);
            ctx.stroke();
        }
    }

    ctx.restore();

    // =================================
    // CHARACTER-JUMP DETAILS
    // =================================

    if (!player.grounded) {
        ctx.save();

        if (player.character === "Rogue") {
            ctx.strokeStyle = "#ff3333";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(midX + 5, topY + 16);
            ctx.quadraticCurveTo(midX + 18, topY + 24 + Math.sin(characterAnimTime) * 4, midX + 12, topY + 38);
            ctx.stroke();
        }

        if (player.character === "Mage") {
            ctx.fillStyle = "rgba(90,220,255,.28)";
            ctx.beginPath();
            ctx.ellipse(midX - 13, topY + 4, 8, 5 + verticalStrength * 3, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        if (player.character === "Robot") {
            ctx.fillStyle = "rgba(0,220,255,.38)";
            ctx.beginPath();
            ctx.moveTo(midX - 7, topY + 42);
            ctx.lineTo(midX - 3, topY + 50 + verticalStrength * 5);
            ctx.lineTo(midX, topY + 42);
            ctx.closePath();
            ctx.fill();
        }

        if (player.character === "Shadow Ninja") {
            ctx.strokeStyle = "rgba(190,80,255,.65)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(midX - 8, topY + 38);
            ctx.quadraticCurveTo(midX, topY + 48 + verticalStrength * 4, midX + 8, topY + 38);
            ctx.stroke();
        }

        if (player.character === "Doctor") {
            ctx.strokeStyle = "#eef3f5";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(midX - 9, topY + 16);
            ctx.lineTo(midX - 13, topY + 38);
            ctx.moveTo(midX + 9, topY + 16);
            ctx.lineTo(midX + 13, topY + 38);
            ctx.stroke();
        }

        if (player.character === "Archer") {
            ctx.strokeStyle = "#d8b56a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(midX + 8, topY + 18);
            ctx.quadraticCurveTo(midX + 18, topY + 27, midX + 13, topY + 38);
            ctx.stroke();
        }

        ctx.restore();
    }

    // =================================
// HOVER BOOTS VISUAL DESIGN
// =================================

if (player.hasHoverBoots) {

    const bootY = topY + 40;
    const glow = Math.sin(performance.now() / 100) * 4;

    ctx.save();

    // Purple and cyan glow
    ctx.shadowColor = "#00eeff";
    ctx.shadowBlur = 15 + glow;

    // Left boot
    ctx.fillStyle = "#222244";
    ctx.fillRect(midX - 10, bootY, 9, 8);

    // Right boot
    ctx.fillRect(midX + 2, bootY, 9, 8);

    // Cyan armor
    ctx.fillStyle = "#00eeff";
    ctx.fillRect(midX - 10, bootY, 9, 3);
    ctx.fillRect(midX + 2, bootY, 9, 3);

    // Purple details
    ctx.fillStyle = "#bb44ff";
    ctx.fillRect(midX - 8, bootY + 5, 5, 2);
    ctx.fillRect(midX + 4, bootY + 5, 5, 2);

    // Hover flames
if (
    player.isHovering &&
    player.hoverFuel > 0 &&
    !player.grounded
) {

        ctx.fillStyle = "#00ffff";

        ctx.beginPath();
        ctx.moveTo(midX - 9, bootY + 9);
        ctx.lineTo(midX - 5, bootY + 17 + glow);
        ctx.lineTo(midX - 1, bootY + 9);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(midX + 3, bootY + 9);
        ctx.lineTo(midX + 7, bootY + 17 + glow);
        ctx.lineTo(midX + 11, bootY + 9);
        ctx.fill();
    }

    ctx.restore();
}

    ctx.restore();

    // Lightweight red damage flash
if (player.damageFlashTimer > 0) {
    ctx.save();

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#ff2222";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.restore();
}

    ctx.restore(); // Restore crouching transformation
}

// ============================================
// MAIN RENDER FUNCTION
// ============================================

function setTutorialArrow(buttonId) {

    const target = buttonId
        ? document.getElementById(buttonId)
        : null;

    if (currentTutorialArrow === target) return;

    if (currentTutorialArrow) {
        currentTutorialArrow.classList.remove(
            "tutorial-arrow-target"
        );
    }

    currentTutorialArrow = target;

    if (target) {
        target.classList.add("tutorial-arrow-target");
    }
}

function drawSwordTutorialArrow() {

    if (
        gameState.level !== 1 ||
        isTutorialFinished() ||
        player.hasPickedUpSword ||
        !swordPickup ||
        tutorial.step > 1
    ) return;

    const x = swordPickup.x + swordPickup.width / 2;

    const bounce = Math.sin(performance.now() / 180) * 5;
    const y = swordPickup.y - 20 + bounce;

    ctx.save();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffdd00";
    ctx.strokeStyle = "#805400";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 16, y - 18);
    ctx.lineTo(x - 7, y - 18);
    ctx.lineTo(x - 7, y - 40);
    ctx.lineTo(x + 7, y - 40);
    ctx.lineTo(x + 7, y - 18);
    ctx.lineTo(x + 16, y - 18);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    ctx.restore();
}


function drawEnemyTutorialArrow() {

    if (
        gameState.level !== 1 ||
        isTutorialFinished() ||
        (tutorial.step !== 2 && tutorial.step !== 3) ||
        monsters.length === 0
    ) return;

    const m = monsters[0];

    const x = m.x + m.width / 2;
    const bounce = Math.sin(performance.now() / 180) * 5;
    const y = m.y - 25 + bounce;

    ctx.save();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffdd00";
    ctx.strokeStyle = "#805400";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 16, y - 18);
    ctx.lineTo(x - 7, y - 18);
    ctx.lineTo(x - 7, y - 40);
    ctx.lineTo(x + 7, y - 40);
    ctx.lineTo(x + 7, y - 18);
    ctx.lineTo(x + 16, y - 18);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    ctx.restore();
}

function drawSpikeTutorialArrow() {

    if (
        gameState.level !== 1 ||
        selectedDifficulty === "veryEasy" ||
        isTutorialFinished() ||
        tutorial.step !== 9
    ) return;

    const x = 670;
    const y = 515 +
        Math.sin(performance.now() / 180) * 5;

    ctx.save();

    ctx.fillStyle = "#ffdd00";
    ctx.strokeStyle = "#805400";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 16, y - 18);
    ctx.lineTo(x - 7, y - 18);
    ctx.lineTo(x - 7, y - 40);
    ctx.lineTo(x + 7, y - 40);
    ctx.lineTo(x + 7, y - 18);
    ctx.lineTo(x + 16, y - 18);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    ctx.restore();
}

function drawPortalTutorialArrow() {

    if (
        gameState.level !== 1 ||
        isTutorialFinished() ||
        tutorial.step !== getPortalTutorialStep() ||
        monsters.length > 0
    ) return;

    const x = portal.x + portal.width / 2;
    const bounce = Math.sin(performance.now() / 180) * 5;
    const y = portal.y - 20 + bounce;

    ctx.save();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffdd00";
    ctx.strokeStyle = "#805400";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 16, y - 18);
    ctx.lineTo(x - 7, y - 18);
    ctx.lineTo(x - 7, y - 40);
    ctx.lineTo(x + 7, y - 40);
    ctx.lineTo(x + 7, y - 18);
    ctx.lineTo(x + 16, y - 18);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    ctx.restore();
}

function getTutorialStepCount() {
    return selectedDifficulty === "veryEasy" ? 10 : 11;
}

function getPortalTutorialStep() {
    return getTutorialStepCount() - 1;
}



function drawInteractiveTutorial() {

    document.getElementById("skip-tutorial-btn").hidden =
    gameState.level !== 1 ||
    !player.hasPickedUpSword ||
    isTutorialFinished() ||
    gameState.isPaused ||
    gameState.gameOver ||
    !startScreen.classList.contains("hidden");

    if (
        gameState.level !== 1 ||
        gameState.isPaused ||
        gameState.gameOver ||
        activeSecret ||
        isTutorialFinished()
    ) return;

    const mobile = matchMedia("(pointer: coarse)").matches;

const instructions = [
    mobile
        ? "Hold RIGHT to move toward the sword."
        : "Hold D or the right arrow to move toward the sword.",

    "Walk on the sword to collect it!",

    mobile
        ? "Go to the edge. Hold RIGHT and press JUMP!"
        : "Go to the edge. Hold D and press SPACE!",

    mobile
        ? "Approach the skeleton and press HIT to defeat it!"
        : "Approach the skeleton and press F to defeat it!",

    "You can defeat enemies for gold! Click Upgrades.",

    "You can spend gold on upgrades!",

"Click Gems!",
"Click the Gem Upgrades tab!",
"Click Back to Game when ready!",
"Walk through the glowing portal on the right!"
];

if (selectedDifficulty !== "veryEasy") {

    instructions.splice(
        9,
        0,
        mobile
            ? "Hold RIGHT and press JUMP to clear the spikes!"
            : "Hold D and press SPACE to clear the spikes!"
    );
}


// Step 1: Move toward the sword
if (tutorial.step === 0 && player.x >= 75) {
    tutorial.step = 1;
}

// Step 2: Collect the sword
if (tutorial.step < 2 && player.hasPickedUpSword) {
    tutorial.step = 2;
}

// Step 3: Successfully reach the middle platform
if (
    tutorial.step === 2 &&
    player.x >= 255 &&
    player.grounded
) {
    tutorial.step = 3;
}

// Step 4: Defeat the skeleton
if (tutorial.step === 3 && monsters.length === 0) {
    tutorial.step = 4;
    setTutorialArrow("upgrades-btn");
}

if (tutorial.step === 4) {
    setTutorialArrow("upgrades-btn");
}

if (tutorial.step === 6) {
    setTutorialArrow("gems-btn");
}

// Complete the spike jumping tutorial
if (
    selectedDifficulty !== "veryEasy" &&
    tutorial.step === 9 &&
    player.x >= 680 &&
    player.grounded
) {
    tutorial.step = 10;
}

    ctx.save();

    // Tutorial background
    ctx.fillStyle = "rgba(15,20,30,0.94)";
    ctx.beginPath();
    ctx.roundRect(145, 120, 510, 88, 12);
    ctx.fill();

    ctx.strokeStyle = "#ffcc55";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Step number
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffcc55";
    ctx.font = "bold 15px Arial";

    ctx.fillText(
        "TUTORIAL - STEP " + (tutorial.step + 1) +
"/" + getTutorialStepCount(),
        400, 142
    );

    // Instruction
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 19px Arial";

    ctx.fillText(
        instructions[tutorial.step],
        400, 174, 480
    );

    // Progress bar
    ctx.fillStyle = "#444b58";
    ctx.fillRect(175, 190, 450, 5);

    ctx.fillStyle = "#ffcc55";
    ctx.fillRect(
        175, 190,
        450 * ((tutorial.step + 1) / getTutorialStepCount()),
        5
    );

    ctx.restore();
}

let lastAbilityIndicatorUpdate = -Infinity;

function drawAbilityIndicator() {
    const now = performance.now();

    if (now - lastAbilityIndicatorUpdate < 100) {
        return;
    }

    lastAbilityIndicatorUpdate = now;

    let indicator = document.getElementById("ability-indicator");

    if (!indicator) {
        indicator = document.createElement("div");
        indicator.id = "ability-indicator";

        Object.assign(indicator.style, {
            position: "fixed",
            background: "rgba(15, 25, 40, 0.9)",
            padding: "8px 14px",
            borderRadius: "8px",
            font: "bold 14px Courier New",
            zIndex: "100",
            pointerEvents: "none",
            minWidth: "165px",
            textAlign: "center"
        });

        indicator.innerHTML = `
            <div id="ability-status"></div>

            <div id="hover-fuel-display"
                 style="margin-top:10px;display:none;">

                <div id="hover-fuel-text"
                     style="color:#65dfff;font-size:12px;">
                </div>

                <div style="
                    background:#394453;
                    height:10px;
                    border-radius:5px;
                    margin-top:5px;
                    overflow:hidden;">

                    <div id="hover-fuel-fill"
                         style="height:100%;background:#38c9ef;">
                    </div>

                </div>
            </div>
        `;

        document.body.appendChild(indicator);
    }

    const rect = canvas.getBoundingClientRect();
    const ready = player.abilityCooldown <= 0;

    indicator.style.top = (rect.top + 140) + "px";
    indicator.style.left = (rect.right - 15) + "px";
    indicator.style.transform = "translateX(-100%)";

    indicator.style.display =
        gameState.isPaused ||
        gameState.gameOver ||
        gameState.victory ||
        player.hp <= 0
            ? "none"
            : "block";

    const abilityStatus =
        document.getElementById("ability-status");

    abilityStatus.style.color =
        ready ? "#00ff99" : "#ffffff";

    abilityStatus.textContent = ready
        ? "ABILITY READY [R]"
        : "ABILITY: " +
          Math.ceil(player.abilityCooldown / 60) + "s";

    // Hover Boots fuel gauge
    const fuelDisplay =
        document.getElementById("hover-fuel-display");

    const fuelFill =
        document.getElementById("hover-fuel-fill");

    const fuelText =
        document.getElementById("hover-fuel-text");

    const fuelPercent = clamp(
        player.hoverFuel / player.maxHoverFuel * 100,
        0,
        100
    );

    fuelDisplay.style.display =
        player.hasHoverBoots &&
        (player.isHovering || fuelPercent < 100)
            ? "block"
            : "none";

    fuelText.textContent =
        "HOVER FUEL: " + Math.ceil(fuelPercent) + "%";

    fuelFill.style.width = fuelPercent + "%";

    fuelFill.style.background =
        fuelPercent <= 20 ? "#ff4444" :
        fuelPercent <= 50 ? "#ffcc33" :
        "#38c9ef";
}


function renderFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawPlatforms();
    drawSpikes();

    drawSpecialObstacles();
    drawLasersAndCrushers();

    drawPickupsAndArrows();
    drawTreasureChest();
    drawSecretContent();

    drawEnemies();
    drawBoss();
    drawBossHazards();
    drawWindSlashes();

    drawPortal();

drawAccessoriesBehind();
drawPlayer();
drawAccessoriesFront();

drawQuestSwordTrail();
    drawQuestEffects();
    drawSecretRewardNotice();
    // drawDefeatRings();
    drawQuestBossBar();
    drawInteractiveTutorial();
    drawSwordTutorialArrow();
    drawEnemyTutorialArrow();
    drawSpikeTutorialArrow();
    drawPortalTutorialArrow();

    // Pause message
    if (gameState.isPaused) {
        ctx.fillStyle = "rgba(0,0,0,.6)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 32px Courier New";
        ctx.textAlign = "center";

        ctx.fillText(
            "GAME PAUSED",
            canvas.width / 2,
            canvas.height / 2
        );

        ctx.textAlign = "left";
    }

    drawAbilityIndicator();
}

// ============================================
// GAME LOOP
// ============================================

let lastGameTime = null;
let gameAccumulator = 0;

const GAME_STEP = 1000 / 60;

function gameLoop(now = performance.now()) {
    if (
    window.matchMedia(
        "(orientation: portrait) and (pointer: coarse)"
    ).matches
) {
    lastGameTime = now;
    gameAccumulator = 0;

    requestAnimationFrame(gameLoop);
    return;
}

    if (lastGameTime === null) {
        lastGameTime = now;
    }

    const elapsed = Math.min(now - lastGameTime, 100);
    lastGameTime = now;

    gameAccumulator += elapsed;

    if (gameAccumulator >= GAME_STEP) {
        while (gameAccumulator >= GAME_STEP) {
            updatePhysics();
            gameAccumulator -= GAME_STEP;
        }

        renderFrame();
    }

    requestAnimationFrame(gameLoop);
}


// ============================================
// FIXED GAME STARTUP - SINGLE INITIALIZATION
// ============================================

// Load saved progress
loadSavedGame();

// Update interface
updateHUD();
updateShopButtons();
updateIndexDisplay();

// Wait for the player to select difficulty
// Start menu and difficulty selection
gameState.isPaused = true;
loadLevel(gameState.level);

const startScreen = document.getElementById("start-screen");
const mainMenuButtons = document.getElementById("main-menu-buttons");
const difficultyPanel = document.getElementById("difficulty-panel");

const startButton = document.getElementById("start-game-btn");
const difficultySelect = document.getElementById("difficulty-select");
const confirmStartButton = document.getElementById("confirm-start-btn");
const backButton = document.getElementById("back-to-menu-btn");

// Show difficulty selection
startButton?.addEventListener("click", () => {
    mainMenuButtons.classList.add("hidden");
    difficultyPanel.classList.remove("hidden");
});

// Enable PLAY GAME after selecting a difficulty
difficultySelect?.addEventListener("change", () => {
    confirmStartButton.disabled =
        !difficultySettings[difficultySelect.value];
});

// Return to main menu
backButton?.addEventListener("click", () => {
    difficultyPanel.classList.add("hidden");
    mainMenuButtons.classList.remove("hidden");
});

// WORLD SELECTION SYSTEM

function renderWorldSelection() {

    if (gameState.completedLevels.length >= 250) {
    gameState.completedLevels = [];
    gameState.defeatedInLevel = [];
    saveGame();
}

    const grid = document.getElementById("world-grid");

    grid.innerHTML = "";

    for (let i = 0; i < 5; i++) {
        const firstLevel = i * 50 + 1;
        const lastLevel = firstLevel + 49;

        const env = getEnvironment(firstLevel);

        const unlocked =
            gameState.highestUnlockedLevel >= firstLevel;

        const completed = gameState.completedLevels.filter(
            level => level >= firstLevel &&
                     level <= lastLevel
        ).length;

        const card = document.createElement("button");

        card.className = `world-card world-${i + 1}`;
        card.disabled = !unlocked;

        card.style.background = `
            linear-gradient(
                ${env.sky} 75%,
                ${env.ground} 75%
            )
        `;

            card.innerHTML = `
    <div class="world-icon">
        ${["🌲", "🌋", "🏰", "🤖", "🌙"][i]}
    </div>

    <h3>${env.name}</h3>

            <p>WORLD ${i + 1}</p>

            <p>Levels ${firstLevel} - ${lastLevel}</p>

            <p>
                ${!unlocked
                    ? "🔒 LOCKED"
                    : completed === 50
                        ? "✓ COMPLETED - REPLAY"
                        : "PLAY WORLD"}
            </p>

            <div class="world-progress">
                <div class="world-progress-fill"
                    style="width: ${completed / 50 * 100}%">
                </div>
            </div>

            <p>${completed}/50 Levels Completed</p>
        `;

        card.addEventListener("click", () => {
    if (!unlocked) return;

    if (
        completed === 50 &&
        gameState.completedLevels.length < 250
    ) {
        confirmWorldReplay(firstLevel);
        return;
    }

    startSelectedWorld(firstLevel);
});

        grid.appendChild(card);
    }
}

function confirmWorldReplay(firstLevel) {
    if (document.getElementById("world-replay-popup")) return;

    const worldName = getEnvironment(firstLevel).name;
    const lastLevel = firstLevel + 49;

    const popup = document.createElement("div");
    popup.id = "world-replay-popup";

    popup.innerHTML = `
        <div class="world-replay-content">
            <h2>REPLAY WORLD?</h2>

            <h3>${worldName}</h3>

            <p>You have already completed this world.</p>

            <p>Restarting will reset this world's level
            progress and respawn all enemies and bosses.</p>

            <button id="confirm-world-replay">
                RESTART WORLD
            </button>

            <button id="cancel-world-replay">
                BACK TO WORLD SELECTION
            </button>
        </div>
    `;

    document.getElementById("game-container")
        .appendChild(popup);

    document.getElementById("cancel-world-replay")
        .onclick = () => popup.remove();

    document.getElementById("confirm-world-replay")
        .onclick = () => {

            gameState.completedLevels =
                gameState.completedLevels.filter(level =>
                    level < firstLevel || level > lastLevel
                );

            gameState.defeatedInLevel =
                gameState.defeatedInLevel.filter(id => {
                    const level = Number(
                        id.startsWith("boss:")
                            ? id.split(":")[1]
                            : id.split(":")[0]
                    );

                    return level < firstLevel ||
                           level > lastLevel;
                });

            popup.remove();
            saveGame();
            startSelectedWorld(firstLevel);
        };
}

function startSelectedWorld(firstLevel) {

    const lastLevel = firstLevel + 49;

    // Find the first unfinished level in this world.
    let resumeLevel = firstLevel;

    while (
        resumeLevel <= lastLevel &&
        gameState.completedLevels.includes(resumeLevel)
    ) {
        resumeLevel++;
    }

    // Allow completed worlds to be replayed.
if (resumeLevel > lastLevel) {
    resumeLevel = firstLevel;

    gameState.completedLevels =
    gameState.completedLevels.filter(level =>
        level < firstLevel || level > lastLevel
    );

    gameState.defeatedInLevel =
        gameState.defeatedInLevel.filter(id => {
            const level = Number(
                id.startsWith("boss:")
                    ? id.split(":")[1]
                    : id.split(":")[0]
            );

            return level < firstLevel || level > lastLevel;
        });
}

    gameState.level = resumeLevel;
    

    gameState.isPaused = false;
    gameState.gameOver = false;
    gameState.victory = false;
    gameState.victoryChoiceShown = false;

    startScreen.classList.add("hidden");

    document.getElementById("world-panel")
        .classList.add("hidden");

    loadLevel(resumeLevel, true);

    initGameMusic();

    updateHUD();
    updateShopButtons();
    updateIndexDisplay();

    saveGame();
}

// Open world selection after choosing difficulty

confirmStartButton?.addEventListener("click", () => {
    const difficulty = difficultySelect.value;

    if (!difficultySettings[difficulty]) {
        alert("Please select a valid difficulty!");
        return;
    }

    selectedDifficulty = difficulty;

    difficultyPanel.classList.add("hidden");

    document.getElementById("world-panel")
        .classList.remove("hidden");

    renderWorldSelection();
});

// Return to difficulty selection

document.getElementById("world-back-btn")
    ?.addEventListener("click", () => {

        document.getElementById("world-panel")
            .classList.add("hidden");

        difficultyPanel.classList.remove("hidden");
    });

// Get start screen elements

function openStartMenuShop(category) {
    const modal = document.getElementById("shop-modal");

    if (!modal) return;

    modal.classList.add("start-menu-mode");
    document.getElementById("close-shop-btn").textContent =
    "Back to Home";

    modal.classList.remove("hidden");

    setMusicTrack("shop");
    initGameMusic();

    switchShopTab(category);

    updateHUD();
    updateShopButtons();
}

document.getElementById("start-characters-btn")
    ?.addEventListener("click", () => {
        openStartMenuShop("characters");
    });

document.getElementById("start-settings-btn")
    ?.addEventListener("click", () => {
        openStartMenuShop("settings");
        setupSettingsControls();
    });

// 

// ============================================
// OPENING CUTSCENE
// ============================================

async function playOpeningCutscene(onComplete) {
    const overlay = document.getElementById("cutscene-overlay");
    const textElement = document.getElementById("cutscene-text");
    const speakerElement = document.getElementById("cutscene-speaker");
    const skipButton = document.getElementById("skip-cutscene-btn");

    if (!overlay || !textElement) {
        onComplete();
        return;
    }

    const scene = [
        { text: "Before all of this, everything was peaceful.", stage: "outside", fade: false, hold: 2200 },
        { text: "I wanted nothing to change in this world...", stage: "outside", fade: false, hold: 2200 },
        { text: "", stage: "room", fade: false, hold: 1800 },
        { text: "", stage: "bed", fade: false, hold: 2200 },
        { text: "But then ___ came...", stage: "bed", fade: true },
        { text: "I watched ___ take over my world, my freedom, everything that I loved.", fade: true },
        { text: "It took everyone away, but for some reason, they never took me.", fade: true },
        { text: "It's been years since the incident.", fade: true },
        { text: "I made a ship, and flew in the direction that ___ went. Until I hit a planet.", fade: true },
        { text: "I think I found it", fade: false }
    ];

    let skipped = false;
    skipButton?.addEventListener("click", event => {
        event.stopPropagation();
        skipped = true;
    }, { once: true });

    const stageElement = document.getElementById("cutscene-stage");

    overlay.classList.remove("hidden");
    if (speakerElement) speakerElement.textContent = "(Player)";

    for (const line of scene) {
        if (skipped) break;

        if (stageElement) {
            if (line.stage === "outside") {
                stageElement.className = "cutscene-outside";
                stageElement.innerHTML = `
                    <div class="cutscene-person player"></div>
                    <div class="cutscene-person family-one"></div>
                    <div class="cutscene-person family-two"></div>
                `;
            } else if (line.stage === "room") {
                stageElement.className = "cutscene-room";
                stageElement.innerHTML = `
                    <div class="cutscene-room-door"></div>
                    <div class="cutscene-room-player"></div>
                `;
            } else if (line.stage === "bed") {
                stageElement.className = "cutscene-bed";
                stageElement.innerHTML = `
                    <div class="cutscene-bed-frame"></div>
                    <div class="cutscene-bed-matress"></div>
                    <div class="cutscene-bed-player"></div>
                `;
            }
        }

        if (line.fade) {
            stageElement?.classList.add("fade-black");
            overlay.classList.remove("fade-black");
        } else {
            stageElement?.classList.remove("fade-black");
            overlay.classList.remove("fade-black");
        }

        textElement.textContent = "";

        if (line.text) {
            for (const character of line.text) {
                if (skipped) break;
                textElement.textContent += character;
                initGameMusic();
                playSoundEffect("hit");
                await new Promise(resolve => setTimeout(resolve, 22));
            }
        }

        if (skipped) break;

        await new Promise(resolve => {
            const advance = () => {
                overlay.removeEventListener("click", advance);
                resolve();
            };
            overlay.addEventListener("click", advance, { once: true });
        });
    }

    stageElement?.classList.remove("fade-black");
    overlay.classList.remove("fade-black");
    overlay.classList.add("hidden");
    onComplete();
}

// ============================================
// START ONLY ONE GAME LOOP
// ============================================

gameLoop();

setupSettingsControls();

const musicToggleButton = document.getElementById("music-toggle-btn");
if (musicToggleButton) {
    musicToggleButton.textContent = gameMusic.muted ? "Music: Off" : "Music: On";
    musicToggleButton.classList.toggle("muted", gameMusic.muted);
    musicToggleButton.addEventListener("click", toggleGameMusic);
}

// ============================================
// AUTOSAVE
// ============================================

setInterval(() => {
    if (!gameState.gameOver) {
        saveGame();
    }
}, 5000);

// Save when leaving
window.addEventListener("beforeunload", saveGame);





// =========================================================
// MOBILE TOUCH CONTROLS
// =========================================================
(function addMobileControls() {
    const container = document.getElementById("game-container");
    if (!container || document.getElementById("mobile-controls")) return;

    const controls = document.createElement("div");
    controls.id = "mobile-controls";
    controls.setAttribute("aria-label", "Touch game controls");
    controls.innerHTML = `
    <div class="mobile-control-group mobile-left">

        <button data-key="KeyR"
            class="mobile-wide mobile-skill">ABILITY</button>

        <button data-key="ArrowLeft">◀</button>

        <button data-key="ArrowRight">▶</button>

    </div>

    <div class="mobile-control-group mobile-right">

    <button data-key="Space"
        class="mobile-jump">JUMP</button>

    <button data-key="KeyF"
        class="mobile-sword">HIT</button>

    <button data-key="KeyH"
        class="mobile-hover">HOVER</button>

    <button data-key="KeyQ"
        class="mobile-bow">BOW</button>

    <button data-key="KeyT"
        class="mobile-interact">INTERACT</button>

    <button data-key="KeyS"
        class="mobile-crouch">CROUCH</button>

</div>`;

    container.appendChild(controls);

    const activePointers = new Map();

    function sendKey(type, code) {
    document.dispatchEvent(new KeyboardEvent(type, {
        code,
        key: code === "Space" ? " " : code.replace(/^Key/, ""),
        bubbles: true,
        cancelable: true
    }));
}

    controls.querySelectorAll("button[data-key]").forEach(button => {
        const code = button.dataset.key;

        button.addEventListener("pointerdown", event => {
            event.preventDefault();
            button.classList.add("pressed");
            button.setPointerCapture?.(event.pointerId);
            activePointers.set(event.pointerId, { code, button });
            sendKey("keydown", code);
        });

        const release = event => {
            const active = activePointers.get(event.pointerId);
            if (!active) return;
            activePointers.delete(event.pointerId);
            active.button.classList.remove("pressed");
            sendKey("keyup", active.code);
        };

        button.addEventListener("pointerup", release);
        button.addEventListener("pointercancel", release);
        button.addEventListener("lostpointercapture", release);
        button.addEventListener("contextmenu", event => event.preventDefault());
    });

    window.addEventListener("blur", () => {
        for (const { code, button } of activePointers.values()) {
            button.classList.remove("pressed");
            sendKey("keyup", code);
        }
        activePointers.clear();
    });
})();

// ================================
// KEYBOARD MENU CONTROLS
// ================================
document.addEventListener("keydown", function (event) {
    // Ignore shortcuts while typing
    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA" ||
        event.target.isContentEditable
    ) {
        return;
    }

    if (event.repeat) return;

    // Arrow keys only work while the menu is open
    if (!gameState.isPaused) return;

    // Gems menu keyboard navigation

if (!startScreen.classList.contains("hidden")) return;

const modal = document.getElementById("shop-modal");

if (modal.classList.contains("hidden")) return;

if (
    modal.dataset.category !== "index" &&
    modal.dataset.category !== "gemshop"
) return;

const tabs = [
    "index",
    "gemshop"
];

const tabIds = [
    "index-tab",
    "gem-shop-tab"
];

    // Find the currently selected menu section
    let currentIndex = tabIds.findIndex(id =>
        document.getElementById(id)?.classList.contains("active")
    );

    if (currentIndex === -1) currentIndex = 0;

    // LEFT ARROW = previous section
    if (event.key === "ArrowLeft") {
        event.preventDefault();

        currentIndex =
            (currentIndex - 1 + tabs.length) % tabs.length;

        switchShopTab(tabs[currentIndex]);
    }

    // RIGHT ARROW = next section
    if (event.key === "ArrowRight") {
        event.preventDefault();

        currentIndex =
            (currentIndex + 1) % tabs.length;

        switchShopTab(tabs[currentIndex]);
    }
}, true);

// LEAVE GAME AND RETURN HOME

document.getElementById("leave-btn")
    ?.addEventListener("click", () => {

        gameState.isPaused = true;

        keys.left = false;
        keys.right = false;

        saveGame();

        const modal = document.getElementById("shop-modal");

        modal.classList.add("hidden");
        modal.classList.remove("start-menu-mode");

        document.getElementById("screen-overlay")
            .classList.add("hidden");

        difficultyPanel.classList.add("hidden");

        document.getElementById("world-panel")
            .classList.add("hidden");

        mainMenuButtons.classList.remove("hidden");

        startScreen.classList.remove("hidden");

        setMusicTrack("menu");
    });

    // CUSTOM DIFFICULTY DROPDOWN

const customDifficultyDisplay =
    document.getElementById("difficulty-display");

const customDifficultyOptions =
    document.getElementById("difficulty-options");

const originalDifficultySelect =
    document.getElementById("difficulty-select");

const difficultyButtons =
    customDifficultyOptions.querySelectorAll("button");

// Preserve each button's original colour

difficultyButtons.forEach(button => {
    button.style.setProperty(
        "--difficulty-color",
        getComputedStyle(button).backgroundColor
    );
});

// Open or close dropdown

customDifficultyDisplay.addEventListener("click", () => {
    customDifficultyOptions.classList.toggle("hidden");
});

// Select difficulty

difficultyButtons.forEach(button => {
    button.addEventListener("click", () => {

        originalDifficultySelect.value = button.dataset.value;

        originalDifficultySelect.dispatchEvent(
            new Event("change", { bubbles: true })
        );

        customDifficultyDisplay.textContent =
            button.textContent + " ▾";

        customDifficultyDisplay.style.background =
            button.style.getPropertyValue("--difficulty-color");

        customDifficultyDisplay.style.color =
            getComputedStyle(button).color;

        difficultyButtons.forEach(option => {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

        customDifficultyOptions.classList.add("hidden");
    });
});

// Close when clicking outside

document.addEventListener("click", event => {
    if (!event.target.closest(".custom-difficulty")) {
        customDifficultyOptions.classList.add("hidden");
    }
});

// Close when pressing Escape

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        customDifficultyOptions.classList.add("hidden");
    }
});

function drawQuestSwordTrail() {

    if (!player.isAttacking) return;

    const sword = getEquippedSword();

    const direction =
        player.facing === "right" ? 1 : -1;

    const x = player.x + player.width / 2;
    const y = player.y + player.height / 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(direction, 1);

    ctx.shadowBlur = 0;
    ctx.lineCap = "round";

    const radius = 48 * sword.range;

    // Main sword trail
    ctx.strokeStyle = sword.color;
    ctx.lineWidth = 12;

    ctx.beginPath();
    ctx.arc(0, 0, radius, -1.1, 1.1);
    ctx.stroke();

    // Bright inner trail
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Swordfire flames
    if (sword.id === "gem-sword-1") {

        ctx.strokeStyle = "#ffbb22";
        ctx.lineWidth = 5;

        ctx.beginPath();
        ctx.arc(0, 0, radius + 5, -1, 1);
        ctx.stroke();
    }

    // Frostblade ice shards
    if (sword.id === "gem-sword-3") {

        ctx.fillStyle = "#aaffff";

        for (let i = 0; i < 5; i++) {
            const angle = -1 + i * 0.5;

            const px = Math.cos(angle) * radius;
            const py = Math.sin(angle) * radius;

            ctx.beginPath();
            ctx.moveTo(px, py - 6);
            ctx.lineTo(px + 7, py);
            ctx.lineTo(px, py + 6);
            ctx.closePath();
            ctx.fill();
        }
    }

    // Thunderblade lightning
    if (sword.id === "gem-sword-4") {

        ctx.strokeStyle = "#ffff55";
        ctx.lineWidth = 3;

        ctx.beginPath();

        for (let i = 0; i <= 8; i++) {

            const angle = -1.1 + i * 0.275;
            const r = radius + (i % 2 ? 9 : 0);

            const px = Math.cos(angle) * r;
            const py = Math.sin(angle) * r;

            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }

        ctx.stroke();
    }

    // Void Reaper shadow energy
    if (sword.id === "gem-sword-5") {

        ctx.strokeStyle = "#441166";
        ctx.lineWidth = 7;

        ctx.beginPath();
        ctx.arc(0, 0, radius + 9, -1.1, 1.1);
        ctx.stroke();

        ctx.strokeStyle = "#dd88ff";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    ctx.restore();
}

function drawQuestBossBar() {
    if (!boss) return;

    const hud = document.getElementById("hud");

    const scale = canvas.height / canvas.clientHeight;

    const y = hud
        ? hud.offsetHeight * scale + 15
        : 110;

    const width = canvas.width * 0.65;
    const x = (canvas.width - width) / 2;
    const height = 20;

    const percent = Math.max(
        0,
        Math.min(1, boss.hp / boss.maxHp)
    );

    ctx.save();

    ctx.fillStyle = "#190c15";
    ctx.fillRect(x - 5, y - 5, width + 10, height + 10);

    ctx.strokeStyle = "#ffcc55";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 5, y - 5, width + 10, height + 10);

    const gradient = ctx.createLinearGradient(
        0, y, 0, y + height
    );

    gradient.addColorStop(0, "#ff7777");
    gradient.addColorStop(1, "#b00020");

    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width * percent, height);

    
    















    ctx.font = "bold 12px Courier New";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        boss.name + " — " +
        Math.ceil(boss.hp) + "/" + boss.maxHp,
        canvas.width / 2,
        y + 14
    );

    ctx.restore();
}

function showQuestCelebration(level) {

    document.getElementById("quest-celebration")
        ?.remove();

    const characters = [
        "Rogue",
        "Archer",
        "Mage",
        "Robot",
        "Shadow Ninja",
        "Doctor"
    ];

    const colors = [
        "#21805c",
        "#286ea9",
        "#8144a9",
        "#64748b",
        "#913767",
        "#b3792d"
    ];

    const celebration = document.createElement("div");

    celebration.id = "quest-celebration";

    celebration.innerHTML = `
        <h2>
            ${level === 250
                ? "GAME COMPLETE!"
                : "WORLD COMPLETE!"}
        </h2>

        <p>CHARACTER REWARD</p>

        <div class="character-wheel-container">
            <div class="character-wheel-pointer"></div>
            <div id="character-wheel"></div>
        </div>

        <h3 id="wheel-result">
            Spin to unlock a new character!
        </h3>

        <button id="spin-character-btn">
            SPIN
        </button>

        <button id="wheel-continue-btn"
                class="hidden">
            CONTINUE
        </button>
    `;

    document.getElementById("game-container")
        .appendChild(celebration);

    const wheel = celebration.querySelector(
        "#character-wheel"
    );

    const spinButton = celebration.querySelector(
        "#spin-character-btn"
    );

    const continueButton = celebration.querySelector(
        "#wheel-continue-btn"
    );

    const result = celebration.querySelector(
        "#wheel-result"
    );

    let available = characters.filter(name =>
        !player.characterOwned.includes(name)
    );

    let spinsLeft = Math.min(
        level === 250 ? 2 : 1,
        available.length
    );

    let spinning = false;

    // Select and save rewards before animation.
    const rewards = [];
    const pool = [...available];

    for (let i = 0; i < spinsLeft; i++) {
        const index = Math.floor(
            Math.random() * pool.length
        );

        const winner = pool.splice(index, 1)[0];

        rewards.push(winner);
        player.characterOwned.push(winner);
    }

    saveGame();

    function renderWheel() {

        wheel.innerHTML = "";
        wheel.style.transition = "none";
        wheel.style.transform = "rotate(0deg)";

        if (!available.length) return;

        const segment = 360 / available.length;

        wheel.style.background = `conic-gradient(
            ${available.map((name, i) => `
                ${colors[characters.indexOf(name)]}
                ${i * segment}deg
                ${(i + 1) * segment}deg
            `).join(",")}
        )`;

        available.forEach((name, i) => {

            const label = document.createElement("div");

            label.className = "character-wheel-label";

            label.textContent = name;

            const angle =
                (i + 0.5) * segment * Math.PI / 180;

            label.style.left =
                `${50 + Math.sin(angle) * 30}%`;

            label.style.top =
                `${50 - Math.cos(angle) * 30}%`;

            wheel.appendChild(label);
        });
    }

    function finishSpins() {
        spinButton.classList.add("hidden");
        continueButton.classList.remove("hidden");
    }

    renderWheel();

    if (spinsLeft === 0) {
        result.textContent =
            "All characters unlocked!";
        finishSpins();
    }

    spinButton.onclick = () => {

        if (spinning || spinsLeft <= 0) return;

        spinning = true;
        spinButton.disabled = true;

        const winner = rewards.shift();
        const index = available.indexOf(winner);
        const segment = 360 / available.length;

        const rotation =
            360 * 5 +
            360 -
            (index + 0.5) * segment;

        result.textContent = "Spinning...";

        wheel.style.transition =
            "transform 4s cubic-bezier(0.12, 0.7, 0.1, 1)";

        wheel.style.transform =
            `rotate(${rotation}deg)`;

        setTimeout(() => {

            spinsLeft--;
            spinning = false;

            result.textContent =
                "UNLOCKED: " + winner + "!";

            playSoundEffect("victory");

            available = available.filter(
                name => name !== winner
            );

            updateShopButtons();
            updateHUD();
            saveGame();

            if (spinsLeft > 0) {

                spinButton.textContent =
                    "SPIN AGAIN";

                setTimeout(() => {
                    renderWheel();
                    spinButton.disabled = false;
                }, 1000);

            } else {
                finishSpins();
            }

        }, 4100);
    };

    continueButton.onclick = () => {
        celebration.remove();
    };
}

// =========================
// TUTORIAL SYSTEM
// =========================

const tutorialPanel =
    document.getElementById("tutorial-panel");

document.getElementById("start-tutorial-btn")
    ?.addEventListener("click", () => {

        tutorialPanel.classList.remove("hidden");

        tutorialPanel.querySelector(
            ".tutorial-content"
        ).scrollTop = 0;
    });

document.getElementById("tutorial-back-btn")
    ?.addEventListener("click", () => {

        tutorialPanel.classList.add("hidden");
    });

window.addEventListener("keydown", e => {

    if (e.code === "Escape") {
        tutorialPanel?.classList.add("hidden");
    }
});

// =========================
// UPDATE LOG SYSTEM
// =========================

const updatesPanel =
    document.getElementById("updates-panel");

document.getElementById("start-updates-btn")
    ?.addEventListener("click", () => {

        updatesPanel.classList.remove("hidden");

        updatesPanel.querySelector(
            ".tutorial-content"
        ).scrollTop = 0;
    });

document.getElementById("updates-back-btn")
    ?.addEventListener("click", () => {

        updatesPanel.classList.add("hidden");
    });

window.addEventListener("keydown", e => {
    if (e.code === "Escape") {
        updatesPanel?.classList.add("hidden");
    }
});

let crazyGamesReady = false;
let bannerVisible = false;
let lastBannerRequest = 0;

async function initializeCrazyGames() {
    try {
        const sdk = window.CrazyGames?.SDK;

        if (!sdk) return;

        await sdk.init();

        if (sdk.environment === "disabled") return;

        crazyGamesReady = true;

        updateCrazyGamesBanner();

    } catch (error) {
        console.log("CrazyGames SDK:", error);
    }
}

async function updateCrazyGamesBanner() {
    if (!crazyGamesReady) return;

    const banner = document.getElementById(
        "crazygames-banner"
    );

    const sdk = window.CrazyGames.SDK;

    if (!banner) return;

    const showBanner =
        !startScreen.classList.contains("hidden") &&
        !mainMenuButtons.classList.contains("hidden");

    if (!showBanner) {
        banner.style.display = "none";

        if (bannerVisible) {
            sdk.banner.clearBanner("crazygames-banner");
            bannerVisible = false;
        }

        return;
    }

    if (bannerVisible) return;

    if (Date.now() - lastBannerRequest < 20000) return;

    banner.style.display = "block";

    const rect = banner.getBoundingClientRect();

    if (
        rect.top < 0 ||
        rect.left < 0 ||
        rect.bottom > window.innerHeight ||
        rect.right > window.innerWidth
    ) {
        banner.style.display = "none";
        return;
    }

    lastBannerRequest = Date.now();
    bannerVisible = true;

    try {
        await sdk.banner.requestResponsiveBanner(
            "crazygames-banner"
        );

        if (
            startScreen.classList.contains("hidden") ||
            mainMenuButtons.classList.contains("hidden")
        ) {
            banner.style.display = "none";
            sdk.banner.clearBanner("crazygames-banner");
            bannerVisible = false;
        }

    } catch (error) {
        banner.style.display = "none";
        bannerVisible = false;

        console.log("Banner unavailable:", error);
    }
}

initializeCrazyGames();

setInterval(updateCrazyGamesBanner, 1000);

// ============================================
// END OF STICKMAN QUEST
// ============================================