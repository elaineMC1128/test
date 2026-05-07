const stageWidth = 1400;
const stageHeight = 700;

const stage = new Konva.Stage({
    container: "container",
    width: stageWidth,
    height: stageHeight
});

const bgLayer = new Konva.Layer();
const lineLayer = new Konva.Layer();
const fishLayer = new Konva.Layer();
const uiLayer = new Konva.Layer();

stage.add(bgLayer);
stage.add(lineLayer);
stage.add(fishLayer);
stage.add(uiLayer);

const introOverlay = document.getElementById("intro-overlay");
const enterButton = document.getElementById("enter-button");
const appShell = document.getElementById("app-shell");

let audioReady = false;
let isRunning = true;
let fishIdCounter = 0;

const pool = {
    x: 120,
    y: 40,
    width: 1160,
    height: 470
};

const palette = {
    x: 0,
    y: 560,
    width: stageWidth,
    height: 140
};

const triggerLines = [];
const liveFish = [];

const paletteFish = [
    { type: "clownfish", src: "assets/images/clownfish.png", x: 100, y: 595, width: 90, height: 58 },
    { type: "hairtail", src: "assets/images/hairtail.png", x: 280, y: 605, width: 100, height: 35 },
    { type: "seaUrchin", src: "assets/images/sea urchin.png", x: 455, y: 592, width: 60, height: 60 },
    { type: "starfish", src: "assets/images/star fish.png", x: 635, y: 592, width: 72, height: 72 },
    { type: "puffer", src: "assets/images/puffer.png", x: 830, y: 600, width: 72, height: 52 },
    { type: "tropicalFish", src: "assets/images/tropical fish.png", x: 1015, y: 600, width: 72, height: 52 },
    { type: "sacabambaspis", src: "assets/images/sacabambaspis.png", x: 1190, y: 598, width: 78, height: 52 }
];

const synths = {
    clownfish: new Tone.Synth({
        oscillator: { type: "triangle" },
        envelope: { attack: 0.01, decay: 0.08, sustain: 0.15, release: 0.15 }
    }).toDestination(),

    hairtail: new Tone.Synth({
        oscillator: { type: "sine" },
        envelope: { attack: 0.02, decay: 0.12, sustain: 0.3, release: 0.25 }
    }).toDestination(),

    seaUrchin: new Tone.Synth({
        oscillator: { type: "square" },
        envelope: { attack: 0.001, decay: 0.04, sustain: 0.05, release: 0.05 }
    }).toDestination(),

    starfish: new Tone.Synth({
        oscillator: { type: "triangle" },
        envelope: { attack: 0.02, decay: 0.12, sustain: 0.2, release: 0.4 }
    }).toDestination(),

    puffer: new Tone.Synth({
        oscillator: { type: "sine" },
        envelope: { attack: 0.01, decay: 0.08, sustain: 0.15, release: 0.2 }
    }).toDestination(),

    tropicalFish: new Tone.Synth({
        oscillator: { type: "triangle" },
        envelope: { attack: 0.005, decay: 0.06, sustain: 0.1, release: 0.1 }
    }).toDestination(),

    sacabambaspis: new Tone.Synth({
        oscillator: { type: "square" },
        envelope: { attack: 0.005, decay: 0.09, sustain: 0.15, release: 0.16 }
    }).toDestination()
};

const fishPitchSets = {
    clownfish: ["C5", "E5", "G5"],
    hairtail: ["C3", "G3", "A3"],
    seaUrchin: ["E4", "G4", "A4"],
    starfish: ["A4", "C5", "E5"],
    puffer: ["D4", "F4", "A4"],
    tropicalFish: ["G4", "A4", "C5"],
    sacabambaspis: ["C4", "D4", "G4"]
};

enterButton.addEventListener("click", async () => {
    await Tone.start();
    audioReady = true;
    introOverlay.style.display = "none";
    appShell.classList.add("active");
});

function drawBackground() {
    const shadow = new Konva.Rect({
        x: pool.x,
        y: pool.y + 10,
        width: pool.width,
        height: pool.height,
        cornerRadius: 22,
        fill: "rgba(0,0,0,0.12)"
    });

    const border = new Konva.Rect({
        x: pool.x - 10,
        y: pool.y - 10,
        width: pool.width + 20,
        height: pool.height + 20,
        cornerRadius: 24,
        fill: "#f3f3f0"
    });

    const water = new Konva.Rect({
        x: pool.x,
        y: pool.y,
        width: pool.width,
        height: pool.height,
        cornerRadius: 18,
        fill: "rgba(172,215,224,0.82)"
    });

    const sand = new Konva.Rect({
        x: palette.x,
        y: palette.y,
        width: palette.width,
        height: palette.height,
        fill: "#ead8a6"
    });

    const paletteLabel = new Konva.Text({
        x: 0,
        y: 570,
        width: stageWidth,
        text: "Drag fish into the pool",
        align: "center",
        fontSize: 20,
        fill: "#4a4a4a"
    });

    bgLayer.add(shadow, border, water, sand, paletteLabel);
}

function drawTriggerLines() {
    const lineXPositions = [pool.x + 230, pool.x + 580, pool.x + 910];
    const lineYPositions = [pool.y + 155, pool.y + 315];

    lineXPositions.forEach((x, i) => {
        const line = new Konva.Line({
            points: [x, pool.y, x, pool.y + pool.height],
            stroke: "rgba(255,255,255,0.82)",
            strokeWidth: 4,
            dash: [12, 10]
        });
        triggerLines.push({
            id: `v${i}`,
            orientation: "vertical",
            pos: x,
            node: line
        });
        lineLayer.add(line);
    });

    lineYPositions.forEach((y, i) => {
        const line = new Konva.Line({
            points: [pool.x, y, pool.x + pool.width, y],
            stroke: "rgba(255,255,255,0.6)",
            strokeWidth: 4,
            dash: [12, 10]
        });
        triggerLines.push({
            id: `h${i}`,
            orientation: "horizontal",
            pos: y,
            node: line
        });
        lineLayer.add(line);
    });
}

function addPaletteFish(fishData) {
    const imageObj = new Image();

    imageObj.onload = () => {
        const templateFish = new Konva.Image({
            x: fishData.x,
            y: fishData.y,
            image: imageObj,
            width: fishData.width,
            height: fishData.height
        });

        templateFish.fishType = fishData.type;
        templateFish.fishSrc = fishData.src;

        templateFish.on("mouseenter", () => {
            stage.container().style.cursor = "grab";
            templateFish.scale({ x: 1.08, y: 1.08 });
            fishLayer.draw();
        });

        templateFish.on("mouseleave", () => {
            stage.container().style.cursor = "default";
            templateFish.scale({ x: 1, y: 1 });
            fishLayer.draw();
        });

        templateFish.on("mousedown touchstart", () => {
            createDraggableFish(templateFish);
        });

        fishLayer.add(templateFish);
        fishLayer.draw();
    };

    imageObj.src = fishData.src;
}

function createDraggableFish(templateFish) {
    const clone = new Konva.Image({
        x: templateFish.x(),
        y: templateFish.y(),
        image: templateFish.image(),
        width: templateFish.width(),
        height: templateFish.height(),
        draggable: true
    });

    clone.fishType = templateFish.fishType;
    clone.idNum = fishIdCounter++;

    clone.on("dragstart", () => {
        stage.container().style.cursor = "grabbing";
        clone.moveToTop();
    });

    clone.on("dragend", () => {
        const cx = clone.x() + clone.width() / 2;
        const cy = clone.y() + clone.height() / 2;

        if (isInsidePool(cx, cy)) {
            stage.container().style.cursor = "default";
            makeFishSwim(clone);
        } else {
            clone.destroy();
            fishLayer.draw();
            stage.container().style.cursor = "default";
        }
    });

    fishLayer.add(clone);
    clone.moveToTop();
    fishLayer.draw();
    clone.startDrag();
}

function isInsidePool(x, y) {
    return (
        x >= pool.x &&
        x <= pool.x + pool.width &&
        y >= pool.y &&
        y <= pool.y + pool.height
    );
}

function makeFishSwim(fishNode) {
    fishNode.draggable(false);

    const speed = randomRange(0.8, 1.8);
    const angle = Math.random() * Math.PI * 2;

    const fishObj = {
        id: fishNode.idNum,
        type: fishNode.fishType,
        node: fishNode,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        cooldown: 0,
        lastCrossState: {},
        radius: Math.max(fishNode.width(), fishNode.height()) * 0.35
    };

    triggerLines.forEach((line) => {
        fishObj.lastCrossState[line.id] = getLineSide(fishObj, line);
    });

    liveFish.push(fishObj);
}

function getFishCenter(fishObj) {
    return {
        x: fishObj.node.x() + fishObj.node.width() / 2,
        y: fishObj.node.y() + fishObj.node.height() / 2
    };
}

function getLineSide(fishObj, line) {
    const c = getFishCenter(fishObj);
    return line.orientation === "vertical" ? c.x < line.pos : c.y < line.pos;
}

function triggerFishSound(fishType, axisHint = "vertical") {
    if (!audioReady) return;

    const synth = synths[fishType];
    const pitches = fishPitchSets[fishType];
    if (!synth || !pitches) return;

    let pitch;
    if (axisHint === "vertical") {
        pitch = pitches[Math.floor(Math.random() * pitches.length)];
    } else {
        pitch = pitches[Math.max(0, pitches.length - 1 - Math.floor(Math.random() * pitches.length))];
    }

    synth.triggerAttackRelease(pitch, "8n");
}

function updateFishMovement() {
    for (const fishObj of liveFish) {
        const node = fishObj.node;

        if (fishObj.cooldown > 0) fishObj.cooldown--;

        node.x(node.x() + fishObj.vx);
        node.y(node.y() + fishObj.vy);

        if (fishObj.vx < 0) {
            node.scaleX(-1);
            node.offsetX(node.width());
        } else {
            node.scaleX(1);
            node.offsetX(0);
        }

        const left = pool.x;
        const right = pool.x + pool.width - node.width();
        const top = pool.y;
        const bottom = pool.y + pool.height - node.height();

        if (node.x() <= left) {
            node.x(left);
            fishObj.vx *= -1;
        }
        if (node.x() >= right) {
            node.x(right);
            fishObj.vx *= -1;
        }
        if (node.y() <= top) {
            node.y(top);
            fishObj.vy *= -1;
        }
        if (node.y() >= bottom) {
            node.y(bottom);
            fishObj.vy *= -1;
        }

        for (const line of triggerLines) {
            const oldSide = fishObj.lastCrossState[line.id];
            const newSide = getLineSide(fishObj, line);

            if (oldSide !== newSide) {
                fishObj.lastCrossState[line.id] = newSide;

                if (fishObj.cooldown <= 0) {
                    triggerFishSound(fishObj.type, line.orientation);
                    flashLine(line.node);
                    fishObj.cooldown = 18;
                }
            }
        }
    }

    resolveFishCollisions();
    fishLayer.batchDraw();
    lineLayer.batchDraw();
}

function resolveFishCollisions() {
    for (let i = 0; i < liveFish.length; i++) {
        for (let j = i + 1; j < liveFish.length; j++) {
            const a = liveFish[i];
            const b = liveFish[j];

            const ca = getFishCenter(a);
            const cb = getFishCenter(b);

            const dx = cb.x - ca.x;
            const dy = cb.y - ca.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const minDist = a.radius + b.radius;

            if (dist > 0 && dist < minDist) {
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;

                a.node.x(a.node.x() - nx * overlap * 0.5);
                a.node.y(a.node.y() - ny * overlap * 0.5);
                b.node.x(b.node.x() + nx * overlap * 0.5);
                b.node.y(b.node.y() + ny * overlap * 0.5);

                const tempVx = a.vx;
                const tempVy = a.vy;
                a.vx = b.vx;
                a.vy = b.vy;
                b.vx = tempVx;
                b.vy = tempVy;
            }
        }
    }
}

function flashLine(lineNode) {
    lineNode.to({
        opacity: 0.25,
        duration: 0.08,
        yoyo: true
    });
}

function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

drawBackground();
drawTriggerLines();
paletteFish.forEach(addPaletteFish);

bgLayer.draw();
lineLayer.draw();
fishLayer.draw();
uiLayer.draw();

const anim = new Konva.Animation(() => {
    if (!isRunning) return;
    updateFishMovement();
}, fishLayer);

anim.start();