// Each action combines a character pose with its own prop and gesture.
window.POGG_MOTIONS = (() => {
  const frames = (...values) => values.map(transform => ({transform}));
  const tilt = (deg = 7) => frames('rotate(0)', `rotate(-${deg}deg)`, `rotate(${deg}deg)`, 'rotate(0)');
  const bounce = (height = 12) => frames('translateY(0)', `translateY(-${height}px)`, 'translateY(0)', `translateY(-${height}px)`, 'translateY(0)');
  const gesture = (deg = 25) => frames('rotate(0)', `rotate(${deg}deg)`, 'rotate(0)', `rotate(${deg}deg)`, 'rotate(0)');
  const bob = {actor:bounce(5)};
  return {
    wave: {actor:tilt(3), right:gesture(-28)},
    nod: {actor:frames('rotate(0)', 'rotate(5deg) scaleY(.97)', 'rotate(0)'), prop:frames('translateY(-65px) rotate(-20deg)','translateY(0) rotate(0)','translateY(0) rotate(0)')},
    eat: {actor:bounce(3), right:gesture(-65), prop:frames('translate(40px,55px)','translate(0,0) scale(.9)','translate(35px,45px)','translate(0,0) scale(.5)'), mouth:'chew'},
    draw: {right:gesture(28), prop:frames('rotate(-8deg)','rotate(8deg)','rotate(-8deg)','rotate(8deg)'), effect:frames('scale(0)','scale(.3)','scale(.7)','scale(1)')},
    ring: {right:gesture(-18), prop:gesture(22), effect:bounce(9)},
    stand: {actor:frames('translateY(30px) scaleY(.85)','translateY(0) scaleY(1)','translateY(0) scaleY(1)'), left:frames('rotate(-15deg)','rotate(0)')},
    cook: {right:gesture(40), prop:frames('rotate(0)','rotate(-12deg) translateY(-7px)','rotate(0)','rotate(-10deg)','rotate(0)'), effect:bounce(14)},
    drive: {actor:frames('translateX(-40px)','translateX(45px)','translateX(10px)','translateX(0)'), right:gesture(18), left:gesture(-25), prop:tilt(4)},
    clap: {right:frames('rotate(0)','rotate(48deg)','rotate(0)','rotate(48deg)','rotate(0)','rotate(48deg)','rotate(0)'), left:frames('rotate(0)','rotate(-95deg)','rotate(0)','rotate(-95deg)','rotate(0)','rotate(-95deg)','rotate(0)'), effect:bounce(7)},
    swim: {actor:frames('rotate(0)','rotate(72deg) translate(-15px,-20px)','rotate(72deg) translate(-15px,25px)','rotate(0)'), right:gesture(65),left:gesture(-65),prop:bounce(8)},
    run: {actor:frames('translateX(0)','translateX(65px) rotate(8deg)','translateX(-65px) rotate(-8deg)','translateX(0)'),right:gesture(40),left:gesture(-45),legs:'fast'},
    laugh: {actor:frames('scale(1)','scale(1.04,.95) rotate(-4deg)','scale(1)','scale(1.04,.95) rotate(4deg)','scale(1)'),mouth:'open',eyes:'happy',effect:bounce(15)},
    moon: {actor:bounce(25),right:gesture(-50),prop:frames('translateY(35px) scale(.5)','translateY(0) scale(1)','translateY(-10px) scale(1)')},
    dance: {actor:tilt(10),right:gesture(-25),left:gesture(-65),legs:'dance',effect:tilt(16)},
    fly: {actor:frames('translateY(0)','translateY(-50px) rotate(-10deg)','translateY(-40px) rotate(10deg)','translateY(0)'),right:gesture(-65),left:gesture(-110),effect:frames('translateX(-15px)','translateX(25px)','translateX(-15px)')},
    sneeze: {actor:frames('rotate(0)','rotate(-8deg) scaleY(1.04)','rotate(-8deg) scaleY(1.04)','rotate(14deg) scaleY(.9)','rotate(0)'),right:gesture(-55),mouth:'open',effect:frames('scale(0)','scale(0)','scale(.2)','scale(1.3)','scale(.8)')},
    ball: {actor:tilt(5),legs:'kick',prop:frames('translate(0,0)','translate(25px,-95px)','translate(55px,0)','translate(25px,-55px)','translate(0,0)')},
    piano: {right:gesture(38),left:gesture(-65),prop:bounce(2),effect:frames('translateY(25px) scale(.7)','translateY(0) scale(1)','translateY(-20px) scale(.7)')},
    pet: {actor:frames('rotate(0)','rotate(12deg) scaleY(.93)','rotate(12deg) scaleY(.93)','rotate(0)'),left:gesture(-20),prop:bounce(12)},
    camp: {actor:frames('translateX(0)','translateX(-28px)','translateX(-28px)','translateX(0)'),right:gesture(-18),prop:frames('scale(.7)','scale(1)','scale(1)'),effect:bounce(5)},
    cycle: {actor:bounce(4),legs:'cycle',right:gesture(12),left:gesture(-35),prop:frames('translateX(-15px) rotate(-3deg)','translateX(15px) rotate(3deg)','translateX(0) rotate(0)')},
    shiver: {actor:frames('translateX(-3px)','translateX(3px)','translateX(-3px)','translateX(3px)','translateX(-3px)','translateX(3px)','translateX(0)'),right:gesture(14),left:gesture(-25),effect:bounce(10)},
    read: {actor:tilt(2),right:frames('rotate(30deg)','rotate(30deg)'),left:frames('rotate(-55deg)','rotate(-55deg)'),prop:frames('rotate(-4deg)','rotate(4deg)','rotate(-4deg)')},
    jump: {actor:frames('scale(1.05,.9)','translateY(-65px) scale(.96,1.02)','scale(1.05,.9)','scale(1)'),right:gesture(-45),left:gesture(-80)},
    walk: {actor:frames('translateX(0)','translateX(30px)','translateX(60px)','translateX(0)'),right:gesture(16),left:gesture(-18),legs:'walk'},
    hide: {actor:[{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(48px) scale(.7)',offset:.3},{opacity:0,transform:'translateX(48px) scale(.7)',offset:.7},{opacity:1,transform:'translateX(0)'}],prop:frames('scale(.3)','scale(1)','scale(1)','scale(.3)')},
    yawn: {actor:frames('scale(1)','scale(.97,1.04)','scale(.97,1.04)','scale(1)'),right:gesture(-65),mouth:'open',eyes:'sleepy'},
    grow: {actor:frames('scale(.7)','scale(1.15)','scale(1.15)','scale(1)'),effect:frames('scale(.2)','scale(1)','scale(.2)')},
    sit: {actor:frames('translateY(0) scaleY(1)','translateY(24px) scaleY(.82)','translateY(24px) scaleY(.82)','translateY(0) scaleY(1)'),legs:'sit',prop:frames('translateX(35px)','translateX(0)','translateX(0)')},
    shout: {actor:frames('scale(1)','scale(1.04)','scale(1)','scale(1.04)','scale(1)'),right:gesture(-55),mouth:'open',effect:frames('scale(.4)','scale(1.2)','scale(.6)','scale(1.2)')},
    sing: {actor:tilt(5),right:gesture(-65),mouth:'open',prop:tilt(8),effect:frames('translateY(20px)','translateY(-15px)','translateY(0)')},
    sleep: {actor:frames('rotate(0)','rotate(-65deg) translate(-12px,18px) scale(.85)','rotate(-65deg) translate(-12px,18px) scale(.85)','rotate(0)'),eyes:'closed',effect:frames('translateY(12px) scale(.7)','translateY(-15px) scale(1)','translateY(-25px) scale(.8)')},
    party: {actor:bounce(15),right:gesture(-35),left:gesture(-75),prop:tilt(12),effect:bounce(22)},
    sail: {actor:tilt(5),right:gesture(-25),prop:frames('translateX(-30px) rotate(-5deg)','translateX(25px) rotate(5deg)','translateX(0) rotate(-5deg)')},
    drink: {actor:tilt(3),right:gesture(-65),prop:frames('translate(35px,55px) rotate(0)','translate(0,0) rotate(-25deg)','translate(0,0) rotate(-25deg)','translate(35px,55px) rotate(0)')},
    holiday: {actor:tilt(8),right:gesture(-20),left:gesture(-30),prop:frames('scale(.7)','scale(1)','scale(1)'),effect:tilt(7)},
    bath: {actor:bounce(6),right:gesture(35),left:gesture(-35),prop:bounce(3),effect:frames('translateY(25px) scale(.5)','translateY(-15px) scale(1)','translateY(-35px) scale(.6)')},
    light: {actor:bounce(4),right:gesture(-25),prop:[{opacity:.2},{opacity:1},{opacity:.3},{opacity:1}],effect:[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1.4)'},{opacity:.2,transform:'scale(.7)'},{opacity:1,transform:'scale(1)'}]},
    phone: {actor:tilt(3),right:gesture(-48),prop:frames('translateY(45px) rotate(15deg)','translateY(0) rotate(-12deg)','translateY(0) rotate(-12deg)','translateY(45px) rotate(15deg)')},
    slide: {actor:frames('translate(-45px,-40px) rotate(-12deg)','translate(55px,8px) rotate(12deg)','translate(55px,8px)','translate(0,0)'),prop:frames('scale(.8)','scale(1)','scale(1)')},
    swing: {actor:frames('translate(-35px,-15px) rotate(-12deg)','translate(35px,-15px) rotate(12deg)','translate(-35px,-15px) rotate(-12deg)','translate(0,0)'),right:gesture(-18),left:gesture(-70),prop:tilt(10)},
    climb: {actor:frames('translate(0,0)','translate(12px,-14px)','translate(0,-28px)','translate(12px,-45px)','translate(0,0)'),right:gesture(-35),left:gesture(-115),legs:'climb'},
    brush: {actor:tilt(2),right:gesture(-65),prop:frames('translateX(-7px)','translateX(7px)','translateX(-7px)','translateX(7px)','translateX(-7px)','translateX(7px)'),effect:bounce(6)}
  };
})();
