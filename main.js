/*
  第一步：把整体界面布局改成左侧控制栏 + 右侧圆池的结构。

  这一版先完成静态界面：
  - 左边：标题、start/clean、3个 circle controls、鱼托盘
  - 右边：大圆形 pool + 三层 pitch zones

  暂时不加入拖拽、游动、碰撞和声音。
*/

/* -----------------------------
   基础尺寸
----------------------------- */

// 设计稿尺寸，所有坐标都基于这个尺寸
const sceneWidth = 1600;
const sceneHeight = 900;

/* -----------------------------
   创建舞台
----------------------------- */

const container = document.getElementById("container");

const stage = new Konva.Stage({
    container: "container",
    width: sceneWidth,
    height: sceneHeight
});

// 图层：背景层 + UI层
const bgLayer = new Konva.Layer();
const uiLayer = new Konva.Layer();

stage.add(bgLayer);
stage.add(uiLayer);

/* -----------------------------
   布局数据
----------------------------- */

/*
  整体采用左右布局：
  左侧是控制区
  右侧是主池塘
*/
const layout = {
    leftPanelX: 70,
    leftPanelY: 40,
    leftPanelWidth: 420,

    poolCX: 1150,
    poolCY: 450,
    poolRadius: 400,

    trayX: 70,
    trayY: 540,
    trayWidth: 420,
    trayHeight: 300
};

// 三层圆形音区
const pool = {
    cx: layout.poolCX,
    cy: layout.poolCY,
    radius: layout.poolRadius,
    outerZone: 266,
    innerZone: 125
};

/* -----------------------------
   鱼托盘数据
----------------------------- */

/*
  这里先定义托盘中要显示的鱼。
  每条数据包含：
  - 名字
  - 图片路径
  - 显示宽高

  这一步先只负责把鱼图片显示出来，
  下一步再让它们变成真正可拖拽的模板。
*/
const trayFish = [
    {
        name: "Clownfish",
        src: "assets/images/clownfish.png",
        width: 78,
        height: 52
    },
    {
        name: "Hairtail",
        src: "assets/images/hairtail.png",
        width: 88,
        height: 28
    },
    {
        name: "Urchin",
        src: "assets/images/sea urchin.png",
        width: 52,
        height: 52
    },
    {
        name: "Starfish",
        src: "assets/images/star fish.png",
        width: 62,
        height: 62
    },
    {
        name: "Sacabambaspis",
        src: "assets/images/sacabambaspis.png",
        width: 72,
        height: 42
    },
    {
        name: "Tropical Fish",
        src: "assets/images/tropical fish.png",
        width: 68,
        height: 46
    },
    {
        name: "Puffer",
        src: "assets/images/puffer.png",
        width: 62,
        height: 48
    }
];

/* -----------------------------
   响应式缩放
----------------------------- */

/*
  同时参考宽度和高度来缩放舞台，
  保证整个页面尽量完整地显示在当前屏幕里。
*/
function fitStageIntoParentContainer() {
    const containerWidth = container.offsetWidth;
    const availableHeight = window.innerHeight - 24;

    const scaleX = containerWidth / sceneWidth;
    const scaleY = availableHeight / sceneHeight;

    const scale = Math.min(scaleX, scaleY);

    stage.width(sceneWidth * scale);
    stage.height(sceneHeight * scale);
    stage.scale({ x: scale, y: scale });

    stage.batchDraw();
}

/* -----------------------------
   页面背景
----------------------------- */

/*
  画一个和页面同色的背景底板，
  让整个画面在 Konva 内保持统一。
*/
function drawPageBackground() {
    const bg = new Konva.Rect({
        x: 0,
        y: 0,
        width: sceneWidth,
        height: sceneHeight,
        fill: "#c7edf6"
    });

    bgLayer.add(bg);
}

/* -----------------------------
   左侧标题
----------------------------- */

/*
  标题单独放在左上区域，
  让界面更像一个完整的工具，而不是一个普通页面标题。
*/
function drawTitle() {
    const title = new Konva.Text({
        x: 190,
        y: 30,
        text: "Ripple",
        fontSize: 44,
        fontStyle: "normal",
        fill: "#111"
    });

    uiLayer.add(title);
}

/* -----------------------------
   start / clean 按钮
----------------------------- */

/*
  左上控制按钮。
  现在先做静态占位，后面再接功能。
*/
function drawTopButtons() {
    const startBtn = new Konva.Rect({
        x: 70,
        y: 175,
        width: 155,
        height: 72,
        fill: "#d9d9d9",
        cornerRadius: 2
    });

    const cleanBtn = new Konva.Rect({
        x: 285,
        y: 175,
        width: 155,
        height: 72,
        fill: "#d9d9d9",
        cornerRadius: 2
    });

    const startText = new Konva.Text({
        x: 70,
        y: 198,
        width: 155,
        text: "start",
        align: "center",
        fontSize: 28,
        fill: "#111"
    });

    const cleanText = new Konva.Text({
        x: 285,
        y: 198,
        width: 155,
        text: "clean",
        align: "center",
        fontSize: 28,
        fill: "#111"
    });

    uiLayer.add(startBtn, cleanBtn, startText, cleanText);
}

/* -----------------------------
   circle 控制条
----------------------------- */

/*
  左侧中部的 3 条 current 控制。
  目前先画成静态 slider，后面再做真正的交互逻辑。
*/
function drawCircleControls() {
    const labels = [
        { text: "circle 1", y: 330, value: "clockwise" },
        { text: "circle 2", y: 388, value: "counter-clockwise" },
        { text: "circle 3", y: 446, value: "clockwise" }
    ];

    labels.forEach((item) => {
        const label = new Konva.Text({
            x: 70,
            y: item.y,
            text: item.text,
            fontSize: 24,
            fill: "#111"
        });

        const track = new Konva.Line({
            points: [190, item.y + 12, 385, item.y + 12],
            stroke: "#cfcfcf",
            strokeWidth: 18,
            lineCap: "round"
        });

        const thumb = new Konva.Circle({
            x: 220,
            y: item.y + 12,
            radius: 18,
            fill: "#efefef"
        });

        const valueText = new Konva.Text({
            x: 410,
            y: item.y,
            text: item.value,
            fontSize: 24,
            fill: "#111"
        });

        uiLayer.add(label, track, thumb, valueText);
    });
}

/* -----------------------------
   鱼托盘区域
----------------------------- */

/*
  左下区域作为 fish tray。
  先画一个大底板，再画 4 个占位鱼按钮。
  下一步会把这里替换成真正的 fish template。
*/
/* -----------------------------
   鱼托盘区域
----------------------------- */

/*
  这一版托盘不再使用占位圆圈，而是开始显示真实鱼图片。
  这样可以先把视觉风格建立起来，也方便下一步直接把这些鱼变成可拖拽模板。
*/
function drawFishTray() {
    // 托盘背景
    const trayBg = new Konva.Rect({
        x: layout.trayX,
        y: layout.trayY,
        width: layout.trayWidth,
        height: layout.trayHeight,
        fill: "#d9d9d9",
        cornerRadius: 20
    });

    uiLayer.add(trayBg);

    // 托盘中的鱼排布参数
    const columns = 2;
    const rows = 2;
    const cellW = 160;
    const cellH = 130;
    const startX = layout.trayX + 20;
    const startY = layout.trayY + 20;

    trayFish.forEach((fish, index) => {
        const col = index % columns;
        const row = Math.floor(index / columns);

        // 如果你当前只想显示前4条鱼，可以先限制
        if (row >= rows) return;

        const cellX = startX + col * cellW;
        const cellY = startY + row * cellH;

        // 每个鱼的浅色底圆
        const fishBg = new Konva.Circle({
            x: cellX + 65,
            y: cellY + 45,
            radius: 55,
            fill: "#f4f4f4"
        });

        uiLayer.add(fishBg);

        // 加载鱼图片
        const imageObj = new Image();

        imageObj.onload = function () {
            const fishImage = new Konva.Image({
                x: cellX + 65 - fish.width / 2,
                y: cellY + 45 - fish.height / 2,
                image: imageObj,
                width: fish.width,
                height: fish.height
            });

            uiLayer.add(fishImage);
            uiLayer.draw();
        };

        imageObj.onerror = function () {
            console.error("鱼图片加载失败：", fish.src);
        };

        imageObj.src = fish.src;

        // 鱼名字
        const fishLabel = new Konva.Text({
            x: cellX + 20,
            y: cellY + 95,
            width: 90,
            text: fish.name,
            align: "center",
            fontSize: 16,
            fill: "#111"
        });

        uiLayer.add(fishLabel);
    });
}

/* -----------------------------
   右侧大圆池
----------------------------- */

/*
  右侧是主交互空间。
  现在先画：
  - 外圈阴影
  - 白色池壁
  - 蓝色水面
*/
function drawPool() {
    const shadow = new Konva.Circle({
        x: pool.cx,
        y: pool.cy + 12,
        radius: pool.radius + 18,
        fill: "rgba(0,0,0,0.10)"
    });

    const border = new Konva.Circle({
        x: pool.cx,
        y: pool.cy,
        radius: pool.radius + 18,
        fill: "#f3f3f0"
    });

    const water = new Konva.Circle({
        x: pool.cx,
        y: pool.cy,
        radius: pool.radius,
        fill: "#8fd0ec"
    });

    bgLayer.add(shadow, border, water);
}

/* -----------------------------
   池塘分区圆环
----------------------------- */

/*
  三层圆环代表不同 pitch zones。
  你草图里是从外到内的同心圆结构，这里先完全按这个逻辑来画。
*/
function drawPitchZones() {
    const outer = new Konva.Circle({
        x: pool.cx,
        y: pool.cy,
        radius: pool.outerZone,
        stroke: "rgba(255,255,255,0.7)",
        strokeWidth: 4
    });

    const middle = new Konva.Circle({
        x: pool.cx,
        y: pool.cy,
        radius: pool.middleZone,
        stroke: "rgba(255,255,255,0.7)",
        strokeWidth: 4
    });

    const inner = new Konva.Circle({
        x: pool.cx,
        y: pool.cy,
        radius: pool.innerZone,
        stroke: "rgba(255,255,255,0.7)",
        strokeWidth: 4
    });

    bgLayer.add(outer, middle, inner);
}

/* -----------------------------
   pitch zone 标签
----------------------------- */

/*
  文字先按你的草图方式摆放：
  - Hi 在上方外圈附近
  - Mid 在中心
  - Lo 在中心偏下
*/
function drawZoneLabels() {
    const hi = new Konva.Text({
        x: pool.cx - 15,
        y: pool.cy - 340,
        text: "Hi",
        fontSize: 20,
        fontStyle: "bold",
        fill: "#1c4b82"
    });

    const mid = new Konva.Text({
        x: pool.cx - 26,
        y: pool.cy - 190,
        text: "Mid",
        fontSize: 20,
        fontStyle: "bold",
        fill: "#1c4b82"
    });

    const lo = new Konva.Text({
        x: pool.cx - 20,
        y: pool.cy -6,
        text: "Lo",
        fontSize: 20,
        fontStyle: "bold",
        fill: "#1c4b82"
    });

    uiLayer.add(hi, mid, lo);
}

/* -----------------------------
   水流图标
----------------------------- */

/*
  右上角放一个简化的 current 图标，
  之后可以替换成更明确的方向提示或真实控件反馈。
*/
function drawCurrentIcon() {
    const icon = new Konva.Text({
        x: pool.cx + 165,
        y: pool.cy - 205,
        text: "↻",
        fontSize: 34,
        fill: "rgba(255,255,255,0.75)"
    });

    uiLayer.add(icon);
}

/* -----------------------------
   初始化绘制
----------------------------- */

drawPageBackground();
drawTitle();
drawTopButtons();
drawCircleControls();
drawFishTray();
drawPool();
drawPitchZones();
drawZoneLabels();
drawCurrentIcon();

bgLayer.draw();
uiLayer.draw();

/* -----------------------------
   启动响应式缩放
----------------------------- */

fitStageIntoParentContainer();
window.addEventListener("resize", fitStageIntoParentContainer);