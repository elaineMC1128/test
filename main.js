window.onload = () => {
    let isAudioStarted = false;
    let isPlaying = false;

    const baseNotes = ["C5", "A4", "G4", "E4", "D4", "C4"];
    const fishColours = ['#FF7E7E', '#FFB37E', '#F7D774', '#C8F7A6', '#7FE5D7', '#7FB7E5', '#9C84F4'];

    // 存储每条赛道当前的速度 (默认 2)
    let trackSpeeds = [2, 2, 2, 2, 2, 2];
    let activeFishes = [];

    const synths = {};
    const setupSynths = async () => {
        await Tone.start();
        const reverb = new Tone.Reverb(2).toDestination();
        await reverb.generate();
        for (let i = 1; i <= 7; i++) {
            synths[i] = new Tone.PolySynth(Tone.Synth).connect(reverb);
            synths[i].volume.value = -10;
        }
    };

    const poolW = 800, poolH = 400, tankH = 120;
    const stage = new Konva.Stage({
        container: 'canvas-container',
        width: poolW + 120, // 增加宽度给右侧 6 个控制器
        height: poolH + tankH + 60
    });

    const layer = new Konva.Layer();
    stage.add(layer);

    const rows = 6, cols = 8;
    const cellW = poolW / cols, cellH = poolH / rows;

    // --- 绘制背景与触发竖线 ---
    for (let i = 0; i <= cols; i++) {
        layer.add(new Konva.Line({
            points: [i * cellW, 0, i * cellW, poolH],
            stroke: 'white', strokeWidth: i === 0 || i === cols ? 4 : 2,
            opacity: 0.8
        }));
    }
    // 赛道横线
    for (let j = 0; j <= rows; j++) {
        layer.add(new Konva.Line({
            points: [0, j * cellH, poolW, j * cellH],
            stroke: 'white', strokeWidth: 2, opacity: 0.3
        }));
    }

    // --- 右侧 6 个速度控制器 ---
    const controlAreaX = poolW + 30;
    for (let i = 0; i < rows; i++) {
        const sliderY = i * cellH + 10;
        const sliderH = cellH - 20;

        // 轨道
        layer.add(new Konva.Line({
            points: [controlAreaX + 20, sliderY, controlAreaX + 20, sliderY + sliderH],
            stroke: '#ddd', strokeWidth: 4, lineCap: 'round'
        }));

        const handle = new Konva.Circle({
            x: controlAreaX + 20,
            y: sliderY + sliderH / 2,
            radius: 10,
            fill: '#7FB7E5',
            draggable: true,
            dragBoundFunc: pos => ({
                x: controlAreaX + 20,
                y: Math.max(sliderY, Math.min(sliderY + sliderH, pos.y))
            })
        });

        handle.on('dragmove', () => {
            // 映射速度：滑块越往上，该赛道速度越快 (0.5 - 8)
            const val = 1 - (handle.y() - sliderY) / sliderH;
            trackSpeeds[i] = 0.5 + val * 7.5;
        });
        layer.add(handle);
    }

    // --- 底部鱼缸 (无限源) ---
    const fishTankY = poolH + 40;
    fishColours.forEach((colour, i) => {
        const typeId = i + 1;
        const sourceX = (i + 0.5) * (poolW / 7);
        const sourceY = fishTankY + 40;
        layer.add(new Konva.Circle({ x: sourceX, y: sourceY, radius: 25, fill: colour, opacity: 0.2 }));

        const f = new Konva.Circle({
            x: sourceX, y: sourceY, radius: 25, fill: colour,
            stroke: 'white', strokeWidth: 3, draggable: true
        });

        f.on('dragend', () => {
            let r = Math.floor(f.y() / cellH);
            if (f.y() < poolH && r >= 0 && r < rows) {
                addFishToTrack(f.x(), r, typeId, colour);
            }
            f.to({ x: sourceX, y: sourceY, duration: 0.2, easing: Konva.Easings.BackEaseOut });
        });
        layer.add(f);
    });

    function addFishToTrack(startX, row, typeId, colour) {
        const fish = new Konva.Circle({
            x: Math.min(startX, poolW - 25),
            y: row * cellH + cellH / 2,
            radius: 20,
            fill: colour,
            stroke: 'white', strokeWidth: 2,
            draggable: true
        });

        const fishData = {
            node: fish,
            row: row,
            type: typeId,
            dir: 1, // 1 向右, -1 向左
            lastCol: -1
        };
        activeFishes.push(fishData);

        fish.on('dragend', () => {
            if (fish.y() > poolH) {
                fish.destroy();
                activeFishes = activeFishes.filter(item => item.node !== fish);
            } else {
                // 更新所在的赛道
                fishData.row = Math.floor(fish.y() / cellH);
                fish.y(fishData.row * cellH + cellH / 2);
            }
        });
        layer.add(fish);
    }

    // --- 动画引擎 (往返游动 + 触发) ---
    const anim = new Konva.Animation(() => {
        if (!isPlaying) return;

        activeFishes.forEach(fObj => {
            const f = fObj.node;
            if (f.isDragging()) return;

            // 根据所在赛道的速度游动
            const speed = trackSpeeds[fObj.row];
            f.x(f.x() + speed * fObj.dir);

            // 边界碰撞反向
            if (f.x() >= poolW - 20) { fObj.dir = -1; f.x(poolW - 20); }
            if (f.x() <= 20) { fObj.dir = 1; f.x(20); }

            // 经过竖线触发声音
            let currentCol = Math.floor(f.x() / cellW);
            if (currentCol !== fObj.lastCol) {
                if (isAudioStarted) {
                    synths[fObj.type].triggerAttackRelease(baseNotes[fObj.row], "16n", Tone.now());
                    // 撞击反馈：鱼闪烁一下
                    f.opacity(0.5);
                    setTimeout(() => f.opacity(1), 50);
                }
                fObj.lastCol = currentCol;
            }
        });
    }, layer);

    // --- 播放按钮 ---
    const btn = document.getElementById('play-pause-btn');
    btn.onclick = async () => {
        if (!isAudioStarted) { await setupSynths(); isAudioStarted = true; }
        if (!isPlaying) {
            anim.start(); isPlaying = true;
            btn.innerText = "PAUSE POOL"; btn.style.backgroundColor = "#7FE5D7";
        } else {
            anim.stop(); isPlaying = false;
            btn.innerText = "START POOL"; btn.style.backgroundColor = "#FF7E7E";
        }
    };

    layer.draw();
};v