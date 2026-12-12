(() => {
  const send = (type,data={}) => {
    const record = {
      type,
      time: new Date().toISOString(),
      ...data
    };

    fetch("/__debug", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(record)
    }).catch(()=>{});
  };

  send("DEBUG_STARTED");

  window.addEventListener("error",e => {
    send("JS_ERROR",{
      message:e.message,
      file:e.filename,
      line:e.lineno
    });
  });

  document.addEventListener("pointerdown",e => {
    const b=e.target.closest(".ph-btn");
    if(b) send("TOUCH_DOWN",{button:b.textContent});
  },true);

  document.addEventListener("pointerup",e => {
    const b=e.target.closest(".ph-btn");
    if(b) send("TOUCH_UP",{button:b.textContent});
  },true);

  document.addEventListener("pointercancel",e => {
    const b=e.target.closest(".ph-btn");
    if(b) send("TOUCH_CANCEL",{button:b.textContent});
  },true);

  window.addEventListener("keydown",e => {
    if(e.keyCode===32 || e.keyCode===16)
      send("NATIVE_KEYDOWN",{code:e.keyCode});
  },true);

  window.addEventListener("keyup",e => {
    if(e.keyCode===32 || e.keyCode===16)
      send("NATIVE_KEYUP",{code:e.keyCode});
  },true);

  let hooked=null;
  let previous="";

  function hookGame(){
    const g=window.game;
    if(!g || !g.input || !g.input.keyboard) return;

    const kb=g.input.keyboard;
    if(hooked===kb) return;
    hooked=kb;

    ["onKeyDown","onKeyUp"].forEach(name=>{
      const original=kb[name];
      if(typeof original!=="function") return;

      kb[name]=function(e){
        send("PHASER_"+name.toUpperCase(),{
          code:e && (e.keyCode || e.which)
        });
        return original.apply(this,arguments);
      };
    });

    send("PHASER_KEYBOARD_HOOKED");
  }

  setInterval(()=>{
    hookGame();

    const g=window.game;
    if(!g || !g.input || !g.input.keyboard) return;

    const kb=g.input.keyboard;
    const s=g.state && g.state.getCurrentState
      ? g.state.getCurrentState() : null;


    if(!s) return;

    ["inBox","stopCutscene","collectFirstGear"].forEach(name => {
      const fn = s[name];
      if (typeof fn !== "function" || fn.__debugWrapped) return;

      const wrapped = function() {
        send("METHOD_ENTER", {
          method:name,
          cutscenePlaying:this.cutscenePlaying,
          hasFirstGear:this.hasFirstGear,
          boxVisible:this.boxScene && this.boxScene.visible
        });

        const result = fn.apply(this, arguments);

        send("METHOD_EXIT", {
          method:name,
          cutscenePlaying:this.cutscenePlaying,
          hasFirstGear:this.hasFirstGear,
          boxVisible:this.boxScene && this.boxScene.visible
        });

        return result;
      };

      wrapped.__debugWrapped = true;
      s[name] = wrapped;
    });


    const k=kb.addKey(32);
    let managerDown=null;

    try {
      managerDown=kb.isDown(32);
    } catch(e) {}

    const data={
      state:g.state.current,
      cutscenePlaying:s.cutscenePlaying,
      hasFirstGear:s.hasFirstGear,
      playedBoxScene:s.playedBoxScene,
      timer:s.timer,
      timerRequired:s.TIMER_VALUE,
      boxExists:!!(s.boxScene && s.boxScene.exists),
      spacebarExists:!!(s.spacebar4 && s.spacebar4.exists),
      keyIsDown:k.isDown,
      managerIsDown:managerDown,
      mobileSpace:!!(window.__phKeys && window.__phKeys.has(32)),
      spacePresses:window.__phSpacePresses || 0
    };

    const signature=JSON.stringify({
      state:data.state,
      cutscenePlaying:data.cutscenePlaying,
      hasFirstGear:data.hasFirstGear,
      playedBoxScene:data.playedBoxScene,
      timerReady:data.timer>=data.timerRequired,
      boxExists:data.boxExists,
      spacebarExists:data.spacebarExists,
      keyIsDown:data.keyIsDown,
      managerIsDown:data.managerIsDown,
      mobileSpace:data.mobileSpace,
      spacePresses:data.spacePresses
    });

    if(signature!==previous){
      previous=signature;
      send("GAME_STATE",data);
    }
  },250);
})();
