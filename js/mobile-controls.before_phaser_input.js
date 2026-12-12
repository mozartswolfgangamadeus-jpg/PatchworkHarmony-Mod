(function () {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    if (document.getElementById("ph-mobile-controls")) return;

    const KEY = {
        LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40,
        SPACE: 32, SHIFT: 16, Q: 81, W: 87
    };

    const names = {
        37: ["ArrowLeft", "ArrowLeft"],
        38: ["ArrowUp", "ArrowUp"],
        39: ["ArrowRight", "ArrowRight"],
        40: ["ArrowDown", "ArrowDown"],
        32: [" ", "Space"],
        16: ["Shift", "ShiftLeft"],
        81: ["q", "KeyQ"],
        87: ["w", "KeyW"]
    };

    const held = new Set();

    function key(code, down) {
        const currentGame = window.game;
        if (!currentGame || !currentGame.input || !currentGame.input.keyboard) return;

        const keyboard = currentGame.input.keyboard;
        const k = keyboard.addKey(code);

        if (down) {
            if (held.has(code)) return;
            held.add(code);

            if (typeof keyboard.onKeyDown === "function") {
                keyboard.onKeyDown({
                    keyCode: code,
                    which: code,
                    preventDefault: function(){},
                    stopPropagation: function(){}
                });
            } else {
                k.isDown = true;
                k.timeDown = currentGame.time.time;
                k._justPressed = true;
                k.duration = 0;
            }
        } else {
            if (!held.has(code)) return;
            held.delete(code);

            if (typeof keyboard.onKeyUp === "function") {
                keyboard.onKeyUp({
                    keyCode: code,
                    which: code,
                    preventDefault: function(){},
                    stopPropagation: function(){}
                });
            } else {
                k.isDown = false;
                k.timeUp = currentGame.time.time;
                k._justReleased = true;
            }
        }
    }

    const style = document.createElement("style");
    style.textContent = `
    #ph-mobile-controls {
        position:fixed;
        inset:0;
        z-index:999999;
        pointer-events:none;
        font-family:Arial,sans-serif;
        user-select:none;
        -webkit-user-select:none;
    }

    .ph-side {
        position:absolute;
        top:0;
        bottom:0;
        width:22vw;
        max-width:190px;
        min-width:100px;
        display:flex;
        flex-direction:column;
        justify-content:flex-end;
        align-items:center;
        padding:12px 5px max(18px,env(safe-area-inset-bottom));
        box-sizing:border-box;
        gap:12px;
    }

    .ph-left {left:0}
    .ph-right {right:0}

    .ph-caption {
        color:rgba(255,255,255,.8);
        font-size:10px;
        font-weight:bold;
        letter-spacing:1px;
        text-shadow:0 1px 4px #000;
        text-align:center;
    }

    .ph-joystick {
        width:124px;
        height:124px;
        max-width:19vw;
        max-height:19vw;
        min-width:94px;
        min-height:94px;
        border-radius:50%;
        background:rgba(255,255,255,.13);
        border:2px solid rgba(255,255,255,.45);
        position:relative;
        pointer-events:auto;
        touch-action:none;
        box-shadow:0 3px 12px #0005;
    }

    .ph-stick {
        position:absolute;
        width:48%;
        height:48%;
        left:26%;
        top:26%;
        border-radius:50%;
        background:rgba(255,255,255,.65);
        border:2px solid rgba(255,255,255,.8);
        box-sizing:border-box;
        box-shadow:0 2px 8px #0005;
        pointer-events:none;
    }

    .ph-buttons {
        display:grid;
        grid-template-columns:repeat(2,minmax(54px,76px));
        gap:9px;
        justify-content:center;
        width:100%;
    }

    .ph-btn {
        min-height:52px;
        border:1px solid #ffffff70;
        border-radius:14px;
        background:rgba(35,35,35,.82);
        color:white;
        font-size:11px;
        font-weight:bold;
        padding:5px 3px;
        display:flex;
        align-items:center;
        justify-content:center;
        text-align:center;
        line-height:1.3;
        pointer-events:auto;
        touch-action:none;
        -webkit-tap-highlight-color:transparent;
        box-shadow:0 2px 8px #0005;
        backdrop-filter:blur(5px);
    }

    .ph-btn.active {
        background:rgba(255,255,255,.42);
        transform:scale(.94);
    }

    .ph-primary {
        background:rgba(65,125,100,.9);
        border-color:#a8e8c5;
    }

    .ph-wide {grid-column:span 2}

    @media(max-width:700px) {
        .ph-side {
            width:23vw;
            min-width:90px;
        }
        .ph-joystick {
            width:108px;
            height:108px;
        }
        .ph-btn {
            min-height:46px;
            font-size:10px;
        }
    }
    `;
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = "ph-mobile-controls";

    const left = document.createElement("div");
    left.className = "ph-side ph-left";

    const right = document.createElement("div");
    right.className = "ph-side ph-right";

    const caption = document.createElement("div");
    caption.className = "ph-caption";
    caption.textContent = "DI CHUYỂN";

    const joystick = document.createElement("div");
    joystick.className = "ph-joystick";

    const stick = document.createElement("div");
    stick.className = "ph-stick";
    joystick.appendChild(stick);

    const buttonTitle = document.createElement("div");
    buttonTitle.className = "ph-caption";
    buttonTitle.textContent = "HÀNH ĐỘNG";

    const buttons = document.createElement("div");
    buttons.className = "ph-buttons";

    function addButton(label, code, extra) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ph-btn " + (extra || "");
        btn.textContent = label;

        btn.addEventListener("pointerdown", e => {
            e.preventDefault();
            btn.setPointerCapture(e.pointerId);
            btn.classList.add("active");
            key(code, true);
        });

        function release(e) {
            if (e) e.preventDefault();
            btn.classList.remove("active");
            key(code, false);
        }

        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointercancel", release);
        btn.addEventListener("lostpointercapture", release);

        buttons.appendChild(btn);
    }

    // Joystick: điều khiển liên tục theo hướng nghiêng
    let joystickPointer = null;
    let directions = new Set();

    function updateJoystick(e) {
        const rect = joystick.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        let dx = (e.clientX - cx) / (rect.width / 2);
        let dy = (e.clientY - cy) / (rect.height / 2);

        const distance = Math.hypot(dx, dy);
        if (distance > 1) {
            dx /= distance;
            dy /= distance;
        }

        stick.style.transform =
            `translate(${dx * 32}px, ${dy * 32}px)`;

        const next = new Set();
        const deadzone = 0.32;

        if (dx < -deadzone) next.add(KEY.LEFT);
        if (dx > deadzone) next.add(KEY.RIGHT);
        if (dy < -deadzone) next.add(KEY.UP);
        if (dy > deadzone) next.add(KEY.DOWN);

        directions.forEach(code => {
            if (!next.has(code)) key(code, false);
        });

        next.forEach(code => {
            if (!directions.has(code)) key(code, true);
        });

        directions = next;
    }

    function resetJoystick() {
        directions.forEach(code => key(code, false));
        directions.clear();
        stick.style.transform = "translate(0,0)";
        joystickPointer = null;
    }

    joystick.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (joystickPointer !== null) return;
        joystickPointer = e.pointerId;
        joystick.setPointerCapture(e.pointerId);
        updateJoystick(e);
    });

    joystick.addEventListener("pointermove", e => {
        if (e.pointerId === joystickPointer) {
            e.preventDefault();
            updateJoystick(e);
        }
    });

    joystick.addEventListener("pointerup", e => {
        if (e.pointerId === joystickPointer) resetJoystick();
    });

    joystick.addEventListener("pointercancel", resetJoystick);
    joystick.addEventListener("lostpointercapture", resetJoystick);

    addButton("NHẢY", KEY.UP, "ph-primary");
    addButton("SPACE / SKIP", KEY.SPACE, "ph-primary");
    addButton("TƯƠNG TÁC", KEY.SHIFT);
    addButton("THAO TÁC Q", KEY.Q);
    addButton("THAO TÁC W", KEY.W);
    addButton("ĐI XUỐNG", KEY.DOWN, "ph-wide");

    left.appendChild(caption);
    left.appendChild(joystick);

    right.appendChild(buttonTitle);
    right.appendChild(buttons);

    root.appendChild(left);
    root.appendChild(right);
    document.body.appendChild(root);

    window.addEventListener("blur", () => {
        [...held].forEach(code => key(code, false));
        resetJoystick();
    });
})();
