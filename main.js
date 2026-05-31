// main.js

// Konfigurasi Karakter (Spesifikasi Slicing & Animasi)
const CHAR_DATA = {
    ryu: {
        key: 'ryu',
        name: 'RYU',
        texture: 'ryu_raw',
        idleAnim: 'ryu_idle',
        punchAnim: 'ryu_punch',
        hurtAnim: 'ryu_hurt',
        walkAnim: 'ryu_walk',
        jumpAnim: 'ryu_jump',
        specialAnim: 'ryu_special',
        scale: 2.5,
        bodyWidth: 45,
        bodyHeight: 85,
        offsetY: 5,
        offsetX: 10
    },
    ken: {
        key: 'ken',
        name: 'KEN',
        texture: 'ken_raw',
        idleAnim: 'ken_idle',
        punchAnim: 'ken_punch',
        hurtAnim: 'ken_hurt',
        walkAnim: 'ken_walk',
        jumpAnim: 'ken_jump',
        specialAnim: 'ken_special',
        scale: 2.5,
        bodyWidth: 45,
        bodyHeight: 85,
        offsetY: 5,
        offsetX: 10
    }
};

// ==========================================
// SCENE 1: CHARACTER SELECTION
// ==========================================
class CharSelect extends Phaser.Scene {
    constructor() {
        super({ key: 'CharSelect' });
    }

    preload() {
        // Tampilkan teks loading
        let loadingText = this.add.text(400, 300, 'Loading Assets...', { font: '24px Arial', fill: '#ffffff' }).setOrigin(0.5);

        // Load visual assets dari repository
        this.load.image('ryu_raw', 'https://raw.githubusercontent.com/Nauja/unity3d-meele2d-raycast-sample/main/Assets/Textures/Ryu.png');
        this.load.image('ken_raw', 'https://raw.githubusercontent.com/Nauja/unity3d-meele2d-raycast-sample/main/Assets/Textures/Ken.png');
        this.load.image('stage', 'https://raw.githubusercontent.com/Nauja/unity3d-meele2d-raycast-sample/main/Assets/Textures/Stage.png');
    }

    create() {
        // Slice frame secara manual karena ukuran gambar tidak seragam (Non-uniform spritesheet)
        sliceSpritesheets(this);

        // Buat animasi global
        createAnimations(this);

        // Desain Background Layar Pemilihan
        this.add.rectangle(400, 300, 800, 600, 0x111111);
        let grid = this.add.grid(400, 300, 800, 600, 40, 40, 0xffffff, 0.05);

        // Judul Utama
        this.add.text(400, 60, 'SELECT YOUR FIGHTER', {
            font: 'bold 42px Impact',
            fill: '#ffcc00',
            stroke: '#ff0000',
            strokeThickness: 6
        }).setOrigin(0.5);

        // State Pemilihan
        this.p1Choice = 'ryu';
        this.p2Choice = 'ken';
        this.p1Confirmed = false;
        this.p2Confirmed = false;

        // Sound Synthesis (BGM & SFX Selection)
        playSelectTone(300, 'sine', 0.1);

        // Frame P1 (Kiri)
        this.p1Box = this.add.rectangle(200, 300, 250, 350, 0xff3333, 0.1).setStrokeStyle(4, 0xff3333);
        this.p1Preview = this.add.sprite(200, 380, 'ryu_raw').setScale(3.5);
        this.p1Preview.play('ryu_idle');
        this.p1Text = this.add.text(200, 160, 'RYU', { font: 'bold 36px Arial', fill: '#ff3333' }).setOrigin(0.5);
        this.p1Status = this.add.text(200, 460, '[A/D] to Choose\n[F] to LOCK IN', { font: '18px Arial', fill: '#ffffff', align: 'center' }).setOrigin(0.5);

        // Frame P2 (Kanan)
        this.p2Box = this.add.rectangle(600, 300, 250, 350, 0x3333ff, 0.1).setStrokeStyle(4, 0x3333ff);
        this.p2Preview = this.add.sprite(600, 380, 'ken_raw').setScale(3.5);
        this.p2Preview.play('ken_idle');
        this.p2Text = this.add.text(600, 160, 'KEN', { font: 'bold 36px Arial', fill: '#3333ff' }).setOrigin(0.5);
        this.p2Status = this.add.text(600, 460, '[Left/Right] to Choose\n[L] to LOCK IN', { font: '18px Arial', fill: '#ffffff', align: 'center' }).setOrigin(0.5);

        // Input Setup
        this.keys = this.input.keyboard.addKeys({
            p1Left: Phaser.Input.Keyboard.KeyCodes.A,
            p1Right: Phaser.Input.Keyboard.KeyCodes.D,
            p1Select: Phaser.Input.Keyboard.KeyCodes.F,
            p2Left: Phaser.Input.Keyboard.KeyCodes.LEFT,
            p2Right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
            p2Select: Phaser.Input.Keyboard.KeyCodes.L
        });

        this.fightingText = null;
    }

    update() {
        if (this.startingGame) return;

        // Kontrol P1 (A/D & F)
        if (!this.p1Confirmed) {
            if (Phaser.Input.Keyboard.JustDown(this.keys.p1Left) || Phaser.Input.Keyboard.JustDown(this.keys.p1Right)) {
                this.p1Choice = this.p1Choice === 'ryu' ? 'ken' : 'ryu';
                playSelectTone(400, 'sine', 0.05);
                this.updateP1Visuals();
            }
            if (Phaser.Input.Keyboard.JustDown(this.keys.p1Select)) {
                this.p1Confirmed = true;
                this.p1Box.setFillStyle(0xff3333, 0.4);
                this.p1Status.setText('LOCKED IN').setColor('#ff3333');
                playSelectTone(600, 'triangle', 0.2);
                this.checkBothConfirmed();
            }
        }

        // Kontrol P2 (Kiri/Kanan & L)
        if (!this.p2Confirmed) {
            if (Phaser.Input.Keyboard.JustDown(this.keys.p2Left) || Phaser.Input.Keyboard.JustDown(this.keys.p2Right)) {
                this.p2Choice = this.p2Choice === 'ryu' ? 'ken' : 'ryu';
                playSelectTone(400, 'sine', 0.05);
                this.updateP2Visuals();
            }
            if (Phaser.Input.Keyboard.JustDown(this.keys.p2Select)) {
                this.p2Confirmed = true;
                this.p2Box.setFillStyle(0x3333ff, 0.4);
                this.p2Status.setText('LOCKED IN').setColor('#3333ff');
                playSelectTone(600, 'triangle', 0.2);
                this.checkBothConfirmed();
            }
        }
    }

    updateP1Visuals() {
        const char = CHAR_DATA[this.p1Choice];
        this.p1Text.setText(char.name);
        this.p1Preview.play(char.idleAnim);
    }

    updateP2Visuals() {
        const char = CHAR_DATA[this.p2Choice];
        this.p2Text.setText(char.name);
        this.p2Preview.play(char.idleAnim);
    }

    checkBothConfirmed() {
        if (this.p1Confirmed && this.p2Confirmed) {
            this.startingGame = true;
            this.fightingText = this.add.text(400, 520, 'READY... FIGHT!', { font: 'bold 36px Impact', fill: '#ffcc00', stroke: '#000000', strokeThickness: 4 }).setOrigin(0.5);
            playSelectTone(800, 'sawtooth', 0.5);

            this.time.delayedCall(1500, () => {
                this.scene.start('GameScene', { p1: this.p1Choice, p2: this.p2Choice });
            });
        }
    }
}

// ==========================================
// SCENE 2: GAMEPLAY SCENE
// ==========================================
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.p1Selected = data.p1;
        this.p2Selected = data.p2;
        this.isGameOver = false;
    }

    create() {
        // 1. Tambahkan Background Stage HD
        const bg = this.add.image(400, 300, 'stage');
        bg.setDisplaySize(800, 600); // Scale agar fit di canvas 800x600

        // 2. Lantai Fisika (diatur agar rata dengan lantai di gambar Stage.png)
        const floor = this.add.rectangle(400, 520, 800, 40, 0x000000, 0); // Transparan
        this.physics.add.existing(floor, true);

        // Data Karakter Terpilih
        const p1Data = CHAR_DATA[this.p1Selected];
        const p2Data = CHAR_DATA[this.p2Selected];

        // 3. Inisialisasi Player 1
        p1 = this.physics.add.sprite(200, 400, p1Data.texture).setScale(p1Data.scale);
        p1.setOrigin(0.5, 1); // Titik pivot di bagian bawah kaki untuk pergerakan stabil
        p1.body.setCollideWorldBounds(true);
        p1.body.setSize(p1Data.bodyWidth, p1Data.bodyHeight);
        p1.body.setOffset(p1Data.offsetX, p1Data.offsetY);
        p1.hp = 100;
        p1.state = 'idle';
        p1.direction = 1;
        p1.charData = p1Data;
        p1.play(p1Data.idleAnim);

        // 4. Inisialisasi Player 2
        p2 = this.physics.add.sprite(600, 400, p2Data.texture).setScale(p2Data.scale);
        p2.setOrigin(0.5, 1);
        p2.body.setCollideWorldBounds(true);
        p2.body.setSize(p2Data.bodyWidth, p2Data.bodyHeight);
        p2.body.setOffset(p2Data.offsetX, p2Data.offsetY);
        p2.hp = 100;
        p2.state = 'idle';
        p2.direction = -1;
        p2.charData = p2Data;
        p2.play(p2Data.idleAnim);

        // Colliders
        this.physics.add.collider(p1, floor);
        this.physics.add.collider(p2, floor);
        this.physics.add.collider(p1, p2);

        // Input Keyboard
        p1Keys = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            attack: Phaser.Input.Keyboard.KeyCodes.F,
            special: Phaser.Input.Keyboard.KeyCodes.G
        });

        p2Keys = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.UP,
            left: Phaser.Input.Keyboard.KeyCodes.LEFT,
            down: Phaser.Input.Keyboard.KeyCodes.DOWN,
            right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
            attack: Phaser.Input.Keyboard.KeyCodes.L,
            special: Phaser.Input.Keyboard.KeyCodes.K
        });

        // Setup Projectiles
        this.projectiles = this.physics.add.group();
        this.physics.add.overlap(this.projectiles, p1, (obj1, obj2) => {
            let proj = obj1.owner ? obj1 : obj2;
            let player = obj1.owner ? obj2 : obj1;
            handleProjectileHit(this, player, proj);
        }, null, this);
        this.physics.add.overlap(this.projectiles, p2, (obj1, obj2) => {
            let proj = obj1.owner ? obj1 : obj2;
            let player = obj1.owner ? obj2 : obj1;
            handleProjectileHit(this, player, proj);
        }, null, this);

        // 5. Setup Hitbox Serangan
        p1.attackBox = this.add.rectangle(0, 0, 80, 40, 0xffaa00, 0); // Transparan saat bertarung
        this.physics.add.existing(p1.attackBox);
        p1.attackBox.body.allowGravity = false;
        p1.attackBox.setVisible(false);
        p1.attackBox.body.enable = false;

        p2.attackBox = this.add.rectangle(0, 0, 80, 40, 0x00aaff, 0);
        this.physics.add.existing(p2.attackBox);
        p2.attackBox.body.allowGravity = false;
        p2.attackBox.setVisible(false);
        p2.attackBox.body.enable = false;

        // Overlap Pukulan
        this.physics.add.overlap(p1.attackBox, p2, () => handleHit(this, p2, p1), null, this);
        this.physics.add.overlap(p2.attackBox, p1, () => handleHit(this, p1, p2), null, this);

        // UI Game & Health Bar
        createUI(this);
    }

    update() {
        if (this.isGameOver) return;

        // Auto-Turnaround & Face Scale Flip
        if (p1.x < p2.x) {
            p1.direction = 1;
            p1.setFlipX(false);
            p2.direction = -1;
            p2.setFlipX(true);
        } else {
            p1.direction = -1;
            p1.setFlipX(true);
            p2.direction = 1;
            p2.setFlipX(false);
        }

        // Jalankan pergerakan
        handlePlayerMovement(this, p1, p1Keys);
        handlePlayerMovement(this, p2, p2Keys);

        // Update koordinat Hitbox di depan badan karakter
        updateAttackBox(p1);
        updateAttackBox(p2);
    }
}

// Global Variables
let p1, p2;
let p1Keys, p2Keys;
let ui = {};

// ==========================================
// KODE MANAJEMEN FISIKA & GAMEPLAY
// ==========================================

function handlePlayerMovement(scene, player, keys) {
    if (player.state === 'hurt' || player.state === 'attacking' || player.state === 'special') return;

    let isGrounded = player.body.touching.down || player.body.blocked.down;
    let animKey = player.anims.currentAnim ? player.anims.currentAnim.key : '';

    // Gerak Horizontal
    if (keys.left.isDown) {
        player.body.setVelocityX(-250);
        if (isGrounded && animKey !== player.charData.walkAnim) {
            player.play(player.charData.walkAnim, true);
        }
    } else if (keys.right.isDown) {
        player.body.setVelocityX(250);
        if (isGrounded && animKey !== player.charData.walkAnim) {
            player.play(player.charData.walkAnim, true);
        }
    } else {
        player.body.setVelocityX(0);
        if (isGrounded && animKey !== player.charData.idleAnim) {
            player.play(player.charData.idleAnim, true);
        }
    }

    // Melompat
    if (keys.up.isDown && isGrounded) {
        player.body.setVelocityY(-700);
        player.play(player.charData.jumpAnim, true);
    }
    
    if (!isGrounded && animKey !== player.charData.jumpAnim) {
        player.play(player.charData.jumpAnim, true);
    }

    // Aksi Serang
    if (Phaser.Input.Keyboard.JustDown(keys.attack)) {
        player.state = 'attacking';
        player.body.setVelocityX(0);
        player.play(player.charData.punchAnim, true);
        
        player.attackBox.body.enable = true;
        playSelectTone(350, 'sine', 0.1);

        scene.time.delayedCall(200, () => {
            if (player.attackBox && player.attackBox.body) {
                player.attackBox.body.enable = false;
            }
            if (player.state !== 'hurt') {
                player.state = 'idle';
                if (player.body.touching.down || player.body.blocked.down) {
                    player.play(player.charData.idleAnim, true);
                }
            }
        });
    }

    // Aksi Jurus (Hadouken)
    if (Phaser.Input.Keyboard.JustDown(keys.special)) {
        player.state = 'special';
        player.body.setVelocityX(0);
        player.play(player.charData.specialAnim, true);
        playSelectTone(500, 'triangle', 0.3); // charging sound
        
        scene.time.delayedCall(200, () => {
            if (player.state === 'special') {
                spawnProjectile(scene, player);
            }
        });

        scene.time.delayedCall(400, () => {
            if (player.state === 'special') {
                player.state = 'idle';
                if (player.body.touching.down || player.body.blocked.down) {
                    player.play(player.charData.idleAnim, true);
                }
            }
        });
    }
}

function updateAttackBox(player) {
    player.attackBox.x = player.x + (50 * player.direction);
    player.attackBox.y = player.y - 65; // Pas dengan area kepalan tangan
}

function handleHit(scene, victim, attacker) {
    if (victim.state === 'hurt' || attacker.state !== 'attacking') return;

    victim.state = 'hurt';
    victim.hp = Math.max(0, victim.hp - 15);
    victim.body.setVelocityX(450 * attacker.direction);
    victim.body.setVelocityY(-200);

    // Mainkan Animasi Terluka
    victim.play(victim.charData.hurtAnim, true);

    // SFX Kena Pukul
    playSelectTone(120, 'sawtooth', 0.25);

    // Visual Flash putih
    victim.setTint(0xff0000);
    scene.time.delayedCall(150, () => {
        if (victim && victim.active) victim.clearTint();
    });

    updateUI();

    if (victim.hp <= 0) {
        victim.hp = 0;
        triggerGameOver(scene, victim === p1 ? 'Player 2' : 'Player 1');
    } else {
        scene.time.delayedCall(450, () => {
            if (victim.hp > 0 && victim.active) {
                victim.state = 'idle';
                victim.play(victim.charData.idleAnim, true);
            }
        });
    }
}

function spawnProjectile(scene, player) {
    let projColor = player.charData.key === 'ryu' ? 0x00ffff : 0xff5500;
    let proj = scene.add.rectangle(player.x + (60 * player.direction), player.y - 65, 30, 30, projColor);
    scene.physics.add.existing(proj);
    
    scene.projectiles.add(proj);
    proj.body.allowGravity = false;
    proj.body.setVelocityX(800 * player.direction);
    
    proj.owner = player;
    playSelectTone(800, 'sine', 0.2); // shoot sound
    
    // Destroy after 2 seconds
    scene.time.delayedCall(2000, () => {
        if (proj && proj.active) proj.destroy();
    });
}

function handleProjectileHit(scene, victim, projectile) {
    if (!projectile || !victim) return;
    if (projectile.owner === victim) return;
    if (victim.state === 'hurt') return;

    projectile.body.enable = false;
    projectile.setVisible(false);
    scene.time.delayedCall(10, () => {
        if (projectile && projectile.active) projectile.destroy();
    });
    
    victim.state = 'hurt';
    victim.hp = Math.max(0, victim.hp - 20);
    if (projectile.owner) {
        victim.body.setVelocityX(300 * projectile.owner.direction);
    }
    victim.body.setVelocityY(-150);
    victim.play(victim.charData.hurtAnim, true);

    playSelectTone(100, 'sawtooth', 0.4);

    victim.setTint(0xffaa00);
    scene.time.delayedCall(150, () => {
        if (victim && victim.active) victim.clearTint();
    });

    updateUI();

    if (victim.hp <= 0) {
        victim.hp = 0;
        triggerGameOver(scene, victim === p1 ? 'Player 2' : 'Player 1');
    } else {
        scene.time.delayedCall(450, () => {
            if (victim.hp > 0 && victim.active) {
                victim.state = 'idle';
                victim.play(victim.charData.idleAnim, true);
            }
        });
    }
}

// ==========================================
// SLICING DUST-SHEETS SECARA DYNAMIC (PRELOAD)
// ==========================================
function sliceSpritesheets(scene) {
    // 1. Slicing Ryu
    let ryuTexture = scene.textures.get('ryu_raw');
    ryuTexture.add('ryu_idle_0', 0, 2, 601, 66, 94);
    ryuTexture.add('ryu_idle_1', 0, 72, 601, 66, 93);
    ryuTexture.add('ryu_idle_2', 0, 142, 601, 66, 94);
    ryuTexture.add('ryu_idle_3', 0, 212, 601, 66, 96);
    ryuTexture.add('ryu_idle_4', 0, 282, 601, 64, 98);
    ryuTexture.add('ryu_idle_5', 0, 352, 601, 66, 96);
    ryuTexture.add('ryu_punch_0', 0, 2, 501, 74, 94);
    ryuTexture.add('ryu_punch_1', 0, 142, 501, 102, 95);
    ryuTexture.add('ryu_hurt', 0, 2, 301, 63, 89);

    // 2. Slicing Ken
    let kenTexture = scene.textures.get('ken_raw');
    kenTexture.add('ken_idle_0', 0, 2, 101, 66, 93);
    kenTexture.add('ken_idle_1', 0, 72, 101, 66, 94);
    kenTexture.add('ken_idle_2', 0, 142, 101, 66, 96);
    kenTexture.add('ken_idle_3', 0, 212, 101, 64, 97);
    kenTexture.add('ken_idle_4', 0, 282, 101, 66, 96);
    kenTexture.add('ken_idle_5', 0, 352, 101, 66, 94);
    kenTexture.add('ken_hurt', 0, 0, 1, 65, 92);
    kenTexture.add('ken_punch_0', 0, 70, 1, 69, 91);
}

function createAnimations(scene) {
    // Ryu Animations
    scene.anims.create({
        key: 'ryu_idle',
        frames: [{ key: 'ryu_raw', frame: 'ryu_idle_0' }],
        frameRate: 1,
        repeat: -1
    });
    scene.anims.create({
        key: 'ryu_walk',
        frames: [
            { key: 'ryu_raw', frame: 'ryu_idle_1' },
            { key: 'ryu_raw', frame: 'ryu_idle_2' },
            { key: 'ryu_raw', frame: 'ryu_idle_3' },
            { key: 'ryu_raw', frame: 'ryu_idle_4' },
            { key: 'ryu_raw', frame: 'ryu_idle_5' }
        ],
        frameRate: 12,
        repeat: -1
    });
    scene.anims.create({
        key: 'ryu_jump',
        frames: [{ key: 'ryu_raw', frame: 'ryu_idle_3' }],
        frameRate: 1,
        repeat: -1
    });
    scene.anims.create({
        key: 'ryu_punch',
        frames: [
            { key: 'ryu_raw', frame: 'ryu_punch_0' },
            { key: 'ryu_raw', frame: 'ryu_punch_1' }
        ],
        frameRate: 10,
        repeat: 0
    });
    scene.anims.create({
        key: 'ryu_special',
        frames: [{ key: 'ryu_raw', frame: 'ryu_punch_0' }],
        frameRate: 5,
        repeat: 0
    });
    scene.anims.create({
        key: 'ryu_hurt',
        frames: [{ key: 'ryu_raw', frame: 'ryu_hurt' }],
        frameRate: 1,
        repeat: 0
    });

    // Ken Animations
    scene.anims.create({
        key: 'ken_idle',
        frames: [{ key: 'ken_raw', frame: 'ken_idle_0' }],
        frameRate: 1,
        repeat: -1
    });
    scene.anims.create({
        key: 'ken_walk',
        frames: [
            { key: 'ken_raw', frame: 'ken_idle_1' },
            { key: 'ken_raw', frame: 'ken_idle_2' },
            { key: 'ken_raw', frame: 'ken_idle_3' },
            { key: 'ken_raw', frame: 'ken_idle_4' },
            { key: 'ken_raw', frame: 'ken_idle_5' }
        ],
        frameRate: 12,
        repeat: -1
    });
    scene.anims.create({
        key: 'ken_jump',
        frames: [{ key: 'ken_raw', frame: 'ken_idle_3' }], 
        frameRate: 1,
        repeat: -1
    });
    scene.anims.create({
        key: 'ken_punch',
        frames: [{ key: 'ken_raw', frame: 'ken_punch_0' }],
        frameRate: 8,
        repeat: 0
    });
    scene.anims.create({
        key: 'ken_special',
        frames: [{ key: 'ken_raw', frame: 'ken_punch_0' }],
        frameRate: 5,
        repeat: 0
    });
    scene.anims.create({
        key: 'ken_hurt',
        frames: [{ key: 'ken_raw', frame: 'ken_hurt' }],
        frameRate: 1,
        repeat: 0
    });
}

// ==========================================
// ANTARMUKA PERMAINAN & UI (MINGGU 4)
// ==========================================
function createUI(scene) {
    // Label nama di dalam Game
    scene.add.text(40, 25, CHAR_DATA[scene.p1Selected].name, { font: 'bold 26px Impact', fill: '#ff3333', stroke: '#000', strokeThickness: 4 });
    scene.add.text(760, 25, CHAR_DATA[scene.p2Selected].name, { font: 'bold 26px Impact', fill: '#3333ff', stroke: '#000', strokeThickness: 4 }).setOrigin(1, 0);

    // Background Bar HP
    scene.add.rectangle(40, 60, 320, 25, 0x333333).setOrigin(0, 0).setStrokeStyle(2, 0xffffff);
    scene.add.rectangle(760, 60, 320, 25, 0x333333).setOrigin(1, 0).setStrokeStyle(2, 0xffffff);

    // HP Bar
    ui.p1Bar = scene.add.rectangle(40, 60, 320, 25, 0x00ff00).setOrigin(0, 0);
    ui.p2Bar = scene.add.rectangle(760, 60, 320, 25, 0x00ff00).setOrigin(1, 0);

    // Layar Teks K.O. & Tombol Kembali/Restart
    ui.koText = scene.add.text(400, 220, '', { font: 'bold 80px Impact', fill: '#ffcc00', stroke: '#000', strokeThickness: 8 }).setOrigin(0.5);
    
    ui.restartBtn = scene.add.text(400, 340, 'RELOAD MATCH', { font: 'bold 24px Arial', fill: '#fff', backgroundColor: '#e60000', padding: 12 })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
            scene.scene.start('CharSelect');
        })
        .setVisible(false);
}

function updateUI() {
    ui.p1Bar.width = 320 * (p1.hp / 100);
    ui.p2Bar.width = 320 * (p2.hp / 100);

    if (p1.hp <= 30) ui.p1Bar.fillColor = 0xff0000;
    if (p2.hp <= 30) ui.p2Bar.fillColor = 0xff0000;
}

function triggerGameOver(scene, winner) {
    scene.isGameOver = true;
    
    p1.body.setVelocity(0,0);
    p2.body.setVelocity(0,0);

    ui.koText.setText(`K.O.\n${winner} WINS!`);
    ui.restartBtn.setVisible(true);

    playSelectTone(150, 'sawtooth', 0.6);
}

// Dynamic Sound Synthesizer
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSelectTone(freq, type, duration) {
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch(e) {
        console.log("Audio Error Ignored");
    }
}

// Konfigurasi Game Engine Global
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1200 },
            debug: false
        }
    },
    scene: [CharSelect, GameScene]
};

const game = new Phaser.Game(config);
