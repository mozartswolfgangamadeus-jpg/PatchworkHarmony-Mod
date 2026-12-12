(function () {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    if (document.getElementById("ph-mobile-controls")) return;

    const KEY = {
        LEFT: 37,
        UP: 38,
        RIGHT: 39,
        DOWN: 40,
        SPACE: 32,
        SHIFT: 16,
        Q: 81,
        W: 87
    };

    function sendKey(type, code) {
        const names = {
            37: "ArrowLeft",
            38: "ArrowUp",
            39: "ArrowRight",
            40: "ArrowDown",
            32: " ",
            16: "Shift",
            81: "q",
            87: "w"
        };

        const event = new KeyboardEvent(type, {
            key: names[code],
            code: {
                37: "ArrowLeft",
                38: "ArrowUp",
                39: "ArrowRight",
                40: "ArrowDown",
                32: "Space",
                16: "ShiftLeft",
                81: "KeyQ",
                87: "KeyW"
            }[code],
            keyCode: code,
            which: code,
            bubbles: true,
            cancelable: true
        });

        window.dispatchEvent(event);
    }

    const style = document.createElement("style");
    style.textContent = `
    #ph-mobile-controls {
        position: fixed;
        inset: 0;
        z-index: 999999;
        pointer-events: none;
        font-family: Arial, sans-serif;
        user-select: none;
        -webkit-user-select: none;
    }

    .ph-side {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 22vw;
        max-width: 190px;
        min-width: 95px;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        padding: 12px 5px max(15px, env(safe-area-inset-bottom));
        box-sizing: border-box;
        gap: 12px;
    }

    .ph-left { left: 0; }
    .ph-right { right: 0; }

    .ph-pad {
        display: grid;
        grid-template-columns: repeat(2, minmax(38px, 58px));
        gap: 9px;
        justify-content: center;
    }

    .ph-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(38px, 65px));
        gap: 9px;
        width: 100%;
        justify-content: center;
    }

    .ph-btn {
        pointer-events: auto;
        touch-action: none;
        -webkit-tap-highlight-color: transparent;
        border: 1px solid rgba(255,255,255,.35);
        border-radius: 15px;
        background: rgba(255,255,255,.15);
        color: white;
        min-width: 38px;
        min-height: 48px;
        padding: 7px 4px;
        font-size: 13px;
        font-weight: bold;
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,.25);
        backdrop-filter: blur(4px);
    }

    .ph-btn.active {
        background: rgba(255,255,255,.42);
        transform: scale(.94);
    }

    .ph-wide {
        grid-column: span 2;
        min-height: 43px;
    }

    .ph-start {
        background: rgba(75,155,105,.55);
        border-color: rgba(150,255,190,.65);
    }

    @media (orientation: portrait) {
        .ph-side {
            width: 25vw;
            min-width: 85px;
            padding-bottom: max(22px, env(safe-area-inset-bottom));
        }
        .ph-pad, .ph-actions {
            gap: 6px;
        }
        .ph-btn {
            min-height: 43px;
            font-size: 11px;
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

    const pad = document.createElement("div");
    pad.className = "ph-pad";

    const actions = document.createElement("div");
    actions.className = "ph-actions";

    function addButton(parent, label, code, extra) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ph-btn " + (extra || "");
        btn.textContent = label;

        let pressed = false;

        function down(e) {
            e.preventDefault();
            if (pressed) return;
            pressed = true;
            btn.classList.add("active");
            sendKey("keydown", code);
        }

        function up(e) {
            if (e) e.preventDefault();
            if (!pressed) return;
            pressed = false;
            btn.classList.remove("active");
            sendKey("keyup", code);
        }

        btn.addEventListener("pointerdown", down);
        btn.addEventListener("pointerup", up);
        btn.addEventListener("pointercancel", up);
        btn.addEventListener("lostpointercapture", up);
        btn.addEventListener("contextmenu", e => e.preventDefault());

        parent.appendChild(btn);
        return btn;
    }

    addButton(pad, "↑", KEY.UP);
    addButton(pad, "↓", KEY.DOWN);
    addButton(pad, "←", KEY.LEFT);
    addButton(pad, "→", KEY.RIGHT);

    addButton(actions, "JUMP ↑", KEY.UP);
    addButton(actions, "SPACE", KEY.SPACE);
    addButton(actions, "SHIFT", KEY.SHIFT);
    addButton(actions, "Q", KEY.Q);
    addButton(actions, "W", KEY.W);
    addButton(actions, "START", KEY.SPACE, "ph-wide ph-start");

    left.appendChild(pad);
    right.appendChild(actions);
    root.appendChild(left);
    root.appendChild(right);
    document.body.appendChild(root);

    window.addEventListener("blur", function () {
        root.querySelectorAll(".ph-btn.active").forEach(btn => {
            btn.classList.remove("active");
        });
        [37,38,39,40,32,16,81,87].forEach(code => sendKey("keyup", code));
    });
})();
