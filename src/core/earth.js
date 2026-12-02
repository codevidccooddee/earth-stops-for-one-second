import * as THREE from 'three';
import { lightRig } from './engine.js';

const std = (color, roughness = 0.65, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const box = (w, h, d, material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
const seeded = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function landTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const g = c.getContext('2d');
  const sea = g.createLinearGradient(0, 0, 0, c.height); sea.addColorStop(0, '#062452'); sea.addColorStop(.5, '#12649a'); sea.addColorStop(1, '#06284b');
  g.fillStyle = sea; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 2400; i++) { const x = seeded(i + 4) * c.width, y = seeded(i + 88) * c.height; g.fillStyle = `rgba(70,160,206,${0.018 + seeded(i + 180) * .045})`; g.beginPath(); g.ellipse(x, y, 5 + seeded(i + 30) * 55, 2 + seeded(i + 51) * 18, 0, 0, Math.PI * 2); g.fill(); }
  const continents = [
    [[.055,.20],[.10,.12],[.19,.11],[.24,.16],[.28,.21],[.27,.29],[.23,.34],[.22,.40],[.18,.43],[.15,.38],[.12,.32],[.08,.30]],
    [[.23,.42],[.27,.46],[.28,.54],[.27,.63],[.25,.73],[.23,.83],[.20,.78],[.19,.68],[.18,.59],[.19,.50]],
    [[.39,.20],[.44,.16],[.49,.17],[.53,.21],[.58,.19],[.62,.20],[.68,.18],[.74,.22],[.80,.24],[.84,.29],[.82,.34],[.77,.37],[.73,.36],[.70,.41],[.65,.42],[.62,.47],[.58,.44],[.55,.40],[.51,.42],[.48,.37],[.44,.38],[.41,.33],[.37,.30]],
    [[.49,.40],[.54,.41],[.56,.47],[.55,.55],[.53,.63],[.50,.69],[.47,.65],[.45,.58],[.45,.50],[.47,.44]],
    [[.79,.52],[.84,.52],[.87,.56],[.86,.62],[.83,.65],[.80,.62],[.78,.58]],
    [[.36,.09],[.43,.08],[.48,.10],[.45,.13],[.39,.13]],
    [[.06,.87],[.18,.86],[.32,.88],[.45,.86],[.59,.88],[.75,.87],[.91,.88],[.89,.93],[.72,.95],[.55,.94],[.40,.96],[.24,.94],[.10,.94]],
  ];
  for (let n = 0; n < continents.length; n++) {
    const poly = continents[n], col = ['#597d52','#58844c','#547a4b','#4e7c50','#658659','#6d8d65','#e3edf1'][n];
    g.beginPath(); poly.forEach(([x,y],i) => { const px=x*c.width, py=y*c.height; if (!i) g.moveTo(px,py); else g.lineTo(px,py); }); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 10; g.strokeStyle = 'rgba(156,190,131,.22)'; g.stroke();
  }
  const inside = (x,y,poly) => { let hit=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++) { const [xi,yi]=poly[i],[xj,yj]=poly[j]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi+1e-8)+xi)) hit=!hit; } return hit; };
  for (let i = 0; i < 24000; i++) {
    const x = seeded(i + 1600) * c.width, y = seeded(i + 8500) * c.height;
    const landish = continents.some((poly) => inside(x/c.width,y/c.height,poly));
    if (landish) {
      const dark=seeded(i+22)<.52, a=.035+seeded(i+23)*.13;
      g.fillStyle=dark?`rgba(28,47,36,${a})`:`rgba(194,183,112,${a*.72})`;
      g.beginPath();g.ellipse(x,y,2+seeded(i+3)*11,1+seeded(i+4)*5,seeded(i+5)*Math.PI,0,Math.PI*2);g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function cloudTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
  for (let i = 0; i < 680; i++) {
    const x = seeded(i + 11) * c.width, y = seeded(i + 900) * c.height, rx = 8 + seeded(i + 30) * 50, ry = 4 + seeded(i + 40) * 17;
    const grad = g.createRadialGradient(x,y,0,x,y,rx); grad.addColorStop(0,`rgba(234,245,255,${.11+seeded(i+60)*.18})`); grad.addColorStop(1,'rgba(220,240,255,0)');
    g.fillStyle = grad; g.beginPath(); g.ellipse(x,y,rx,ry,seeded(i+90)*.4,0,Math.PI*2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function makeEarth() {
  const root = new THREE.Group();
  const map = landTexture(), clouds = cloudTexture();
  const earth = new THREE.Mesh(new THREE.SphereGeometry(2, 96, 64), new THREE.MeshStandardMaterial({ map, roughness: .88, metalness: .02 })); earth.castShadow = earth.receiveShadow = true; root.add(earth);
  const cloudShell = new THREE.Mesh(new THREE.SphereGeometry(2.025, 96, 64), new THREE.MeshStandardMaterial({ map: clouds, transparent: true, opacity: .36, depthWrite: false, roughness: 1 })); root.add(cloudShell);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(2.10, 80, 56), new THREE.MeshBasicMaterial({ color: '#43bfff', transparent: true, opacity: .11, side: THREE.BackSide, blending: THREE.AdditiveBlending })); root.add(atmo);
  const equator = new THREE.Mesh(new THREE.TorusGeometry(2.015, .012, 8, 160), new THREE.MeshBasicMaterial({ color: '#8de5ff', transparent: true, opacity: .56 })); equator.rotation.x = Math.PI / 2; root.add(equator);
  const axis = new THREE.Group();
  const axisLine = new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,5.1,10), new THREE.MeshBasicMaterial({ color: '#b6d5ff', transparent:true, opacity:.28 })); axisLine.rotation.z = Math.PI / 2; axis.add(axisLine); axis.rotation.z = Math.PI / 2; root.add(axis);
  return { root, earth, cloudShell, atmosphere: atmo, equator, axis };
}

function starField(scene) {
  const pos = [];
  for (let i = 0; i < 1800; i++) { const u = seeded(i+3), v = seeded(i+4000), a = Math.PI*2*u, z = 2*v-1, r = 90; pos.push(r*Math.sqrt(1-z*z)*Math.cos(a),r*z,r*Math.sqrt(1-z*z)*Math.sin(a)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color:'#d9e8ff', size:.11, sizeAttenuation:true, transparent:true, opacity:.86 })); scene.add(stars);
}

export function createSpace(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#030710');
  scene.add(new THREE.HemisphereLight('#92b8dc','#09111d',.42));
  const sun = new THREE.DirectionalLight('#fff0cf',3.0); sun.position.set(-7,4,7); scene.add(sun);
  const rim = new THREE.DirectionalLight('#2489e5',1.9); rim.position.set(4,-2,-6); scene.add(rim);
  starField(scene);
  const globe = makeEarth(); scene.add(globe.root);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(.23,36,24), new THREE.MeshStandardMaterial({ color:'#aeb7c2', roughness:.93 })); moon.position.set(3.6,2.8,-2); scene.add(moon);
  const light = new THREE.PointLight('#d8eaff',7,18); light.position.set(0,0,5); scene.add(light);
  return { scene, globe, moon };
}

export function createClock(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#07111e'); scene.add(new THREE.HemisphereLight('#9dc9ef','#09111a',.8));
  const key = new THREE.DirectionalLight('#b7d9ff',2.8); key.position.set(-3,4,6); scene.add(key);
  const globe = makeEarth(); globe.root.scale.setScalar(.92); globe.root.position.set(0,-.2,-5.8); scene.add(globe.root);
  const group = new THREE.Group(); scene.add(group);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.35,.065,16,128), new THREE.MeshPhysicalMaterial({ color:'#d8e5f0', metalness:.82, roughness:.22, clearcoat:.8 })); group.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.28,128), new THREE.MeshPhysicalMaterial({ color:'#152638', roughness:.36, metalness:.12, clearcoat:.5 })); face.position.z=.015; group.add(face);
  const marks = new THREE.Group();
  const markMat = new THREE.MeshBasicMaterial({ color:'#eaf2fb' });
  for (let i=0;i<60;i++) { const a=i/60*Math.PI*2, major=i%5===0, tick=new THREE.Mesh(new THREE.BoxGeometry(major?.035:.014,major?.16:.07,.018),markMat); tick.position.set(Math.sin(a)*(1.17-(major?.08:0)),Math.cos(a)*(1.17-(major?.08:0)),.04); tick.rotation.z=-a; marks.add(tick); }
  group.add(marks);
  const hand = new THREE.Group(); group.add(hand);
  const handMat = new THREE.MeshStandardMaterial({ color:'#ffb84a', metalness:.45, roughness:.28, emissive:'#a94b08', emissiveIntensity:.22 });
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.035,.83,.028),handMat); arm.position.set(0,.42,.08); hand.add(arm);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(.075,24,16),new THREE.MeshStandardMaterial({ color:'#fff0cf',metalness:.5,roughness:.22 })); hub.position.z=.04; hand.add(hub);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.48,.008,8,120),new THREE.MeshBasicMaterial({color:'#4e9fd1',transparent:true,opacity:.65})); group.add(ring);
  return { scene, globe, group, hand };
}

function makePerson(x,z,scale=1) {
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(scale);
  const coat=new THREE.MeshPhysicalMaterial({color:'#263e58',roughness:.74}), skin=new THREE.MeshStandardMaterial({color:'#c89578',roughness:.86}), dark=new THREE.MeshStandardMaterial({color:'#15202e',roughness:.65});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.72,8,18),coat); torso.position.y=.82; g.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.19,24,18),skin); head.position.y=1.46; g.add(head);
  const legGeo=new THREE.CapsuleGeometry(.075,.58,6,12);
  for(const s of [-1,1]){const leg=new THREE.Mesh(legGeo,dark);leg.position.set(s*.12,.28,0);g.add(leg);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.48,6,12),coat);arm.position.set(s*.32,.9,0);arm.rotation.z=s*.12;g.add(arm);}
  return g;
}

function makeCar() {
  const g=new THREE.Group(); const bodyMat=new THREE.MeshPhysicalMaterial({color:'#c53635',metalness:.35,roughness:.32,clearcoat:.8}), glass=new THREE.MeshPhysicalMaterial({color:'#14283b',metalness:.18,roughness:.2,transparent:true,opacity:.86}), tire=new THREE.MeshStandardMaterial({color:'#15191e',roughness:.95});
  const body=box(1.8,.5,.8,bodyMat);body.position.y=.55;g.add(body); const cabin=box(.92,.42,.68,glass);cabin.position.set(-.12,.96,0);g.add(cabin);
  for(const x of [-.58,.58])for(const z of [-.43,.43]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.11,24),tire);w.rotation.z=Math.PI/2;w.position.set(x,.28,z);g.add(w);}
  const lamp=new THREE.MeshStandardMaterial({color:'#ffe8aa',emissive:'#ffc56b',emissiveIntensity:1.2});for(const z of [-.26,.26]){const h=new THREE.Mesh(new THREE.SphereGeometry(.08,12,8),lamp);h.position.set(.91,.56,z);g.add(h);}
  return g;
}

export function createCity(E) {
  const scene=new THREE.Scene();scene.background=new THREE.Color('#70859a');scene.fog=new THREE.Fog('#8997a0',24,62);
  scene.add(new THREE.HemisphereLight('#dce8f1','#4c5360',1.0));const sun=new THREE.DirectionalLight('#fff0d2',2.5);sun.position.set(-8,12,7);sun.castShadow=true;scene.add(sun);
  const group=new THREE.Group();scene.add(group);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(50,60),new THREE.MeshStandardMaterial({color:'#4d5155',roughness:.92}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;group.add(ground);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(8,60),new THREE.MeshStandardMaterial({color:'#252c33',roughness:.96}));road.rotation.x=-Math.PI/2;road.position.y=.012;group.add(road);
  const stripeMat=new THREE.MeshStandardMaterial({color:'#d8d0b0',roughness:.8});for(let z=-25;z<25;z+=4){const s=new THREE.Mesh(new THREE.PlaneGeometry(.14,1.9),stripeMat);s.rotation.x=-Math.PI/2;s.position.set(0,.025,z);group.add(s);}
  const facade=['#6d7a85','#8a7869','#647782','#9a8a74','#657071'];
  for(let side of [-1,1])for(let i=0;i<5;i++){
    const w=2.2+seeded(i+side*12)*1.4,h=4.5+seeded(i+side*20)*5,z=-16+i*7.4;
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,2.8),new THREE.MeshStandardMaterial({color:facade[(i+(side===1?1:0))%facade.length],roughness:.82}));b.position.set(side*(5.9+w*.5),h/2,z);b.castShadow=b.receiveShadow=true;group.add(b);
    const winMat=new THREE.MeshStandardMaterial({color:'#23394a',metalness:.12,roughness:.25,emissive:'#172c3b',emissiveIntensity:.16});
    for(let yy=1.1;yy<h-.5;yy+=1.25)for(let xx=-w/2+.35;xx<w/2-.2;xx+=.62){const win=box(.34,.52,.035,winMat);win.position.set(b.position.x+xx,yy,z+1.43);group.add(win);}
  }
  const person=makePerson(-1.35,2.4,1.0);group.add(person);
  const car=makeCar();car.position.set(-5.7,.02,0);group.add(car);
  const windGroup=new THREE.Group();const windMat=new THREE.MeshBasicMaterial({color:'#d8e8ee',transparent:true,opacity:.55});
  for(let i=0;i<24;i++){const line=box(1.2+seeded(i+3)*2,.018,.022,windMat);line.position.set(-3.3+seeded(i+90)*6,1.1+seeded(i+40)*4,-10+seeded(i+100)*22);windGroup.add(line);}group.add(windGroup);
  const debrisGroup=new THREE.Group();const debrisMat=new THREE.MeshStandardMaterial({color:'#b4a18a',roughness:.9});for(let i=0;i<14;i++){const d=box(.12+seeded(i+7)*.3,.12+seeded(i+22)*.25,.12+seeded(i+33)*.3,debrisMat);d.position.set(-5+seeded(i+100)*10,.4+seeded(i+120)*3,-4+seeded(i+140)*10);d.rotation.set(seeded(i+200),seeded(i+210),seeded(i+220));debrisGroup.add(d);}group.add(debrisGroup);
  return {scene,group,person,car,windGroup,debrisGroup};
}

export function createCoast(E) {
  const scene=new THREE.Scene();scene.background=new THREE.Color('#788da0');scene.fog=new THREE.Fog('#91a6b0',20,75);
  scene.add(new THREE.HemisphereLight('#d7eaff','#313e48',.95));const sun=new THREE.DirectionalLight('#ffe2bc',2.4);sun.position.set(-7,10,6);scene.add(sun);
  const land=new THREE.Mesh(new THREE.PlaneGeometry(34,40),new THREE.MeshStandardMaterial({color:'#786c58',roughness:.96}));land.rotation.x=-Math.PI/2;land.position.set(0,-.04,9);land.receiveShadow=true;scene.add(land);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(16,20),new THREE.MeshStandardMaterial({color:'#30383d',roughness:.92}));road.rotation.x=-Math.PI/2;road.position.set(0,0,5);scene.add(road);
  const waterMat=new THREE.MeshPhysicalMaterial({color:'#0d5d86',roughness:.18,metalness:.12,clearcoat:.95,transparent:true,opacity:.96});
  const water=new THREE.Mesh(new THREE.PlaneGeometry(42,34,1,1),waterMat);water.rotation.x=-Math.PI/2;water.position.set(0,.04,-17);scene.add(water);
  const surge=new THREE.Mesh(new THREE.SphereGeometry(1,48,28),new THREE.MeshPhysicalMaterial({color:'#2685a5',roughness:.2,metalness:.1,clearcoat:.9,transparent:true,opacity:.85}));surge.scale.set(16,1.4,3.3);surge.position.set(0,1.1,-1.5);scene.add(surge);
  const houseMat=new THREE.MeshStandardMaterial({color:'#b8b0a0',roughness:.85}), roofMat=new THREE.MeshStandardMaterial({color:'#583f38',roughness:.8});
  for(let i=0;i<5;i++){const x=-8+i*4,z=4+seeded(i+18)*7,h=2.2+seeded(i+31)*1.3;const hse=box(2.1,h,2.4,houseMat);hse.position.set(x,h/2,z);hse.castShadow=hse.receiveShadow=true;scene.add(hse);const roof=new THREE.Mesh(new THREE.ConeGeometry(1.65,.8,4),roofMat);roof.position.set(x,h+.35,z);roof.rotation.y=Math.PI/4;scene.add(roof);}
  return {scene,water,surge};
}
