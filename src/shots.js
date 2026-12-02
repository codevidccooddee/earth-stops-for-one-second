// Ten cinematic shots. Each shot animates one visible channel: a single object transform
// or the camera path. Captions are the narration layer and remain independently timed.
import * as THREE from 'three';
import { ctx, clamp, lerp, eio, eo } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { pill, label } from './core/look2d.js';
import { createSpace, createClock, createCity, createCoast } from './core/earth.js';

export function buildShots(E) {
  const shots = [], cues = [];
  const add = (o) => (shots.push(o), o), cue = (t, type, extra = {}) => cues.push({ t: +Math.max(0,t).toFixed(3), type, ...extra });
  const cut = (i) => i === 0 ? 0 : Math.max(0, L(i) - 0.04);
  const cam = camera(34), space = createSpace(E), clock = createClock(E), city = createCity(E), coast = createCoast(E);
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const look = { aperture: 0, bloom: .24, vignette: .28, grain: .012, warm: .025 };
  const render = (scene, target, blit, extra={}) => { cam.lookAt(target); E.render(scene,cam,{...look,...extra}); blit(); };
  const fadeText = (text,x,y,k,col='#F5D076',size=64) => { if(k<=0)return; ctx.save();ctx.globalAlpha=clamp(k);ctx.font=`900 ${size}px Inter`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=11;ctx.strokeStyle='rgba(4,10,18,.85)';ctx.strokeText(text,x,y);ctx.fillStyle=col;ctx.fillText(text,x,y);ctx.restore(); };

  // 01 — Sunrise rim and a deliberate, slowly turning Earth.
  { const at=cut(0), g=space.globe; g.root.position.set(0,0,-6.7);
    add({id:'S01',at,note:'Earth turns in space; equatorial question on screen',draw(lt,d,t,blit){
      g.root.rotation.y = -0.18 + Math.min(lt,2.6)*.22;
      cam.position.set(0,0.2,4.2); render(space.scene,V(0,0,-6.7),blit,{bloom:.38});
      fadeText('WHAT IF EARTH STOPPED?',540,350,.9,'#FFFDF7',54);
    }}); cue(at,'whoosh'); }
  // 02 — The clock's second hand stops; Earth remains still behind it.
  { const at=cut(1), h=clock.hand;
    add({id:'S02',at,note:'Clock second hand: approach, pause, restart',draw(lt,d,t,blit){
      // A visible 1.0-second pause, with continuous hand position at both edges.
      h.rotation.z = lt < .8 ? -lt*1.6 : lt < 1.8 ? -1.28 : -1.28-(lt-1.8)*1.6;
      const freeze=clamp((lt-.8)/.18), resume=clamp((lt-1.8)/.3);
      cam.position.set(0,.25,4.7); render(clock.scene,V(0,0,0),blit,{bloom:.28});
      pill(freeze>.55&&resume<.2?'1 SECOND':'',540,340,freeze>.55&&resume<.2?1:0,'#FFD27A','rgba(5,10,18,.8)',78);
    }}); cue(at+.1,'tock'); cue(at+1.05,'thud',{gain:.45}); cue(at+2.1,'whoosh'); }
  // 03 — Equator speed: a stationary globe, slow camera push only.
  { const at=cut(2), g=space.globe;
    add({id:'S03',at,note:'Equator highlighted; 1,670 km/h and latitude caveat',draw(lt,d,t,blit){
      g.root.rotation.y = .32;
      const k=eio(lt/d); cam.position.set(0,0.1,5.6-1.1*k); render(space.scene,V(0,0,-6.7),blit,{bloom:.34});
      pill('≈ 1,670 km/h',540,370,1,'#FFD27A'); pill('AT THE EQUATOR',540,470,.82,'#FFFFFF');
    }}); }
  // 04 — A person and street hold still; one clean camera track reveals the scale.
  { const at=cut(3);
    add({id:'S04',at,note:'Human scale in the city; camera pushes toward the street',draw(lt,d,t,blit){
      const k=eio(lt/d); cam.position.set(1.4-1.0*k,2.25,9.2-2.4*k); render(city.scene,V(0,1.6,0),blit,{bloom:.18,warm:.015});
      pill('YOU ARE MOVING TOO',540,350,.92,'#FFFDF7');
    }}); cue(at,'whoosh'); }
  // 05 — The one-second distance is shown as a moving marker; no other scene motion.
  { const at=cut(4), marker=new THREE.Group(), markMat=new THREE.MeshStandardMaterial({color:'#ffd27a',emissive:'#b65c13',emissiveIntensity:.8});
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.3,12),markMat);bar.rotation.z=Math.PI/2;bar.position.set(0,1.25,1);marker.add(bar);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),markMat);head.position.set(-1.15,1.25,1);marker.add(head);city.group.add(marker);
    add({id:'S05',at,note:'460 metres at the equator in one second',draw(lt,d,t,blit){
      const k=eo(clamp(lt/Math.min(1.7,d)));head.position.x=-1.15+2.3*k;
      cam.position.set(-.4,2.1,7.4);render(city.scene,V(0,1.4,0),blit,{bloom:.3});
      pill('≈ 460 METRES IN ONE SECOND',540,360,.78,'#FFD27A');
    }}); cue(at+.2,'slide',{dur:1.2,gain:.55}); }
  // 06 — Relative wind and debris cues, expressed as a single translating wind field.
  { const at=cut(5), d=cut(6)-cut(5);
    add({id:'S06',at,note:'Relative wind over a city; fixed buildings, moving air streaks',draw(lt,d,t,blit){
      city.car.position.x = -5.7 + 11.2*clamp(lt/Math.max(d,.01)); cam.position.set(-.2,2.35,8.7);render(city.scene,V(0,2,0),blit,{bloom:.22});
      pill('MOMENTUM DOES NOT VANISH',540,350,.72,'#FFFDF7');
    }}); cue(at,'whoosh',{dur:2.1}); cue(at+Math.max(.4,d*.56),'thud',{gain:.55}); }
  // 07 — Coastal water moves inland as one coherent surge; no global wall of water claim.
  { const at=cut(6), d=cut(7)-cut(6), {surge}=coast;
    add({id:'S07',at,note:'Regional coast surge: wave advances toward town',draw(lt,d,t,blit){
      const k=eo(clamp(lt/Math.max(d,.01)));surge.position.z=-2.5+8.2*k;
      cam.position.set(0,4.8,15);render(coast.scene,V(0,1.4,-5),blit,{bloom:.3});
      pill('REGIONAL SURGES',540,350,.9,'#FFFDF7');
    }}); cue(at,'slide',{dur:Math.min(2.1,d),gain:.8}); cue(at+Math.max(.5,d*.72),'slam',{gain:.5}); }
  // 08 — Earth's rotation resumes; the camera remains fixed on the globe.
  { const at=cut(7), g=space.globe;
    add({id:'S08',at,note:'Earth restarts; air and water are not reset',draw(lt,d,t,blit){
      const k=clamp(lt/Math.max(d,.01));g.root.rotation.y=.32+2.2*k*k;
      cam.position.set(0,0,5);render(space.scene,V(0,0,-6.7),blit,{bloom:.42});
      pill('NO RESET BUTTON',540,350,.92,'#FFD27A');
    }}); cue(at,'thud',{gain:.68}); cue(at+.35,'whoosh'); }
  // 09 — A dark, steady Earth; single camera retreat. No fabricated body count.
  { const at=cut(8), g=space.globe;
    add({id:'S09',at,note:'Scale returns to Earth; uncertainty replaces invented death toll',draw(lt,d,t,blit){
      g.root.rotation.y=.68;const k=eio(lt/d);cam.position.set(0,.1,4.4+2.2*k);render(space.scene,V(0,0,-6.7),blit,{bloom:.2});
      pill('NO TRUSTWORTHY DEATH TOLL',540,365,.72,'#FFFDF7');
    }}); cue(at,'slide',{dur:1.4,gain:.4}); }
  // 10 — The closing Earth rotates at its ordinary steady rate, with a gentle camera pullback.
  { const at=cut(9), g=space.globe;
    add({id:'S10',at,note:'Quiet final Earth: steady motion keeps daily life feeling still',draw(lt,d,t,blit){
      g.root.rotation.y=.68+lt*.14;const k=eio(lt/d);cam.position.set(0,.2,5.7+1.8*k);render(space.scene,V(0,0,-6.7),blit,{bloom:.32});
      fadeText('A PLANET THAT NEVER STOPS',540,360,eo(clamp(lt/1.1)),'#FFFDF7',54);
    }}); cue(at,'sparkle',{dur:1.1,gain:.38}); }
  return { shots, cues };
}
