
// EMBER RUSH — GRAPHICS ENGINE V2

function gradientRect(x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,top);
  g.addColorStop(1,bottom);
  rect(x,y,w,h,g);
}

function glowLine(x1,y1,x2,y2,color,width) {
  ctx.save();
  ctx.shadowColor=color;
  ctx.shadowBlur=8;
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.beginPath();
  ctx.moveTo(x1,y1);
  ctx.lineTo(x2,y2);
  ctx.stroke();
  ctx.restore();
}

function ellipse(x,y,rx,ry,color) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
}

function worldPoint(x,z) {
  const depth=1/(1+Math.max(0,z)*.065);
  return {
    x:W/2+x*W*.29*depth,
    y:H*.29+H*.49*depth,
    s:depth
  };
}

function project(l,z) {
  return worldPoint(l,z);
}

function drawCity() {
  const horizon=H*.29;

  gradientRect(0,0,W,H,
    "#080b1b","#74362c");

  // Distant industrial skyline
  for(let i=0;i<26;i++) {
    const bw=W/23;
    const x=i*bw-bw;
    const h=H*(.045+((i*71)%17)/100);
    const y=horizon-h;

    rect(x,y,bw-2,h+15,
      i%2?"#1d1b2b":"#272131");

    rect(x+bw*.35,y-10,bw*.25,10,"#252332");

    for(let r=0;r<5;r++) {
      for(let c=0;c<3;c++) {
        rect(x+4+c*bw*.24,y+7+r*13,
          Math.max(1,bw*.12),3,
          (i+r+c)%4===0?"#b75c42":"#48303a");
      }
    }
  }

  // Atmospheric glow
  const haze=ctx.createRadialGradient(
    W/2,horizon,0,W/2,horizon,W*.55);
  haze.addColorStop(0,"#ff70402a");
  haze.addColorStop(1,"#ff704000");
  rect(0,0,W,H*.65,haze);

  // Asphalt and sidewalks
  poly([
    [W*.39,horizon],[W*.61,horizon],
    [W*1.45,H],[-W*.45,H]
  ],"#39343c");

  poly([
    [W*.42,horizon],[W*.58,horizon],
    [W*1.15,H],[-W*.15,H]
  ],"#171b24");

  // Subtle asphalt reflections
  for(let i=0;i<25;i++) {
    const z=(i*7+160-distance%7)%160;
    const p=worldPoint(
      Math.sin(i*13)*1.35,z);
    rect(p.x,p.y,
      20*p.s,2*p.s,
      i%2?"#c8532920":"#4d83ac20");
  }

  // Road markings
  for(let i=0;i<24;i++) {
    const z=(i*7+168-distance%7)%168;
    for(const l of [-.5,.5]) {
      const a=worldPoint(l,z);
      const b=worldPoint(l,Math.max(0,z-2.5));

      poly([
        [a.x-2*a.s,a.y],
        [a.x+2*a.s,a.y],
        [b.x+3*b.s,b.y],
        [b.x-3*b.s,b.y]
      ],"#c5b9ae");
    }
  }

  // Street edges
  for(const side of [-1,1]) {
    const far=worldPoint(side*1.55,160);
    const near=worldPoint(side*1.55,0);

    glowLine(far.x,far.y,near.x,near.y,
      "#b85d35",2);
  }

  // Buildings rendered far to near
  const buildings=[];
  const segment=Math.floor(distance/18);

  for(let i=0;i<13;i++) {
    const z=i*18-distance%18;
    if(z<1) continue;

    for(const side of [-1,1]) {
      buildings.push({
        z,side,
        id:segment+i
      });
    }
  }

  buildings.sort((a,b)=>b.z-a.z);

  const signs=[
    "RE:FORM","CHROME","ARCADIA",
    "24 HRS","KINDLEWOOD","TECH",
    "MOLTEN","NIGHT MARKET"
  ];

  for(const b of buildings) {
    const p=worldPoint(b.side*1.95,b.z);
    const far=worldPoint(b.side*1.95,b.z+14);

    const bw=W*.43*p.s;
    const bh=H*(.55+(b.id%4)*.09)*p.s;
    const x=b.side<0?p.x-bw:p.x;
    const y=p.y-bh;

    const wall=b.id%2?"#242735":"#302a32";

    // Main facade
    gradientRect(x,y,bw,bh,wall,"#11151e");

    // Side wall creates visible depth
    const edge=b.side<0?x+bw:x;
    const farEdge=far.x;
    poly([
      [edge,y],
      [farEdge,far.y-bh*.82],
      [farEdge,far.y],
      [edge,p.y]
    ],"#171b25");

    // Structural trim
    rect(x,y,bw,3*p.s,"#67606a");
    rect(x+bw*.08,y,bw*.04,bh,"#43414b");
    rect(x+bw*.88,y,bw*.04,bh,"#43414b");

    // Window grid
    for(let r=0;r<7;r++) {
      for(let c=0;c<4;c++) {
        const wx=x+bw*(.16+c*.19);
        const wy=y+bh*(.10+r*.105);
        const ww=bw*.12;
        const wh=bh*.055;

        rect(wx-1,wy-1,ww+2,wh+2,"#11141d");

        rect(wx,wy,ww,wh,
          (r+c+b.id)%4===0?
          "#f7a25b":
          (r+c+b.id)%3===0?
          "#51848e":"#333d4b");
      }
    }

    // Ground-floor storefront
    rect(x+bw*.12,p.y-bh*.18,
      bw*.76,bh*.18,"#0d111a");

    gradientRect(x+bw*.18,p.y-bh*.13,
      bw*.64,bh*.13,
      "#57322d","#161b24");

    // Neon signage
    if(b.id%2===0 && p.s>.16) {
      const sy=p.y-bh*.24;
      rect(x+bw*.06,sy,bw*.88,24*p.s,
        "#12121c");

      glowLine(x+bw*.08,sy,
        x+bw*.92,sy,
        b.id%3===0?"#ff6845":"#ef3b55",
        2*p.s);

      text(signs[b.id%signs.length],
        x+bw*.5,sy+16*p.s,
        Math.max(4,11*p.s),
        "#ffb18b");
    }

    // Industrial utility pipe
    rect(x+bw*.04,y+bh*.15,
      5*p.s,bh*.7,"#77717b");
  }

  // Streetlights
  for(const side of [-1,1]) {
    for(let i=0;i<8;i++) {
      const z=i*24-distance%24;
      if(z<2) continue;
      const p=worldPoint(side*1.68,z);
      const height=H*.32*p.s;

      rect(p.x,p.y-height,4*p.s,height,
        "#575865");

      glowLine(p.x,p.y-height,
        p.x-side*18*p.s,p.y-height,
        "#ffc99a",4*p.s);
    }
  }
}

function drawObject(o) {
  if(o.z>100) return;

  const p=project(o.lane,o.z);
  const x=p.x,y=p.y,s=p.s;
  const w=W*.19*s;

  if(o.type==="coin") {
    ctx.save();
    ctx.shadowColor="#ffb52d";
    ctx.shadowBlur=12*s;

    const spin=.4+.6*Math.abs(
      Math.sin(distance*.13+o.z*.1));

    ellipse(x,y-23*s,10*s*spin,13*s,
      "#c48a19");

    ellipse(x,y-23*s,8*s*spin,11*s,
      "#ffd465");

    text("€",x,y-19*s,12*s,"#7b4b10");
    ctx.restore();
    return;
  }

  const icons={
    shield:"S",boost:"B",
    magnet:"M",double:"2×"
  };

  if(icons[o.type]) {
    ctx.save();
    ctx.shadowBlur=18*s;
    ctx.shadowColor="#ff5722";

    ellipse(x,y-35*s,20*s,20*s,"#b7371b");
    ellipse(x,y-35*s,16*s,16*s,"#ff8842");

    text(icons[o.type],x,y-29*s,
      17*s,"white");

    ctx.restore();
    return;
  }

  ellipse(x,y+3*s,w*.65,8*s,"#0006");

  if(o.type==="pipe") {
    const h=100*s;

    gradientRect(x-w*.65,y-h,7*s,h,
      "#777e8c","#303440");

    gradientRect(x+w*.65,y-h,7*s,h,
      "#777e8c","#303440");

    gradientRect(x-w*.75,y-h,
      w*1.5,35*s,"#b45432","#6b3024");

    glowLine(x-w*.7,y-h+3*s,
      x+w*.7,y-h+3*s,
      "#ff9b4b",2*s);

    text("SLIDE",x,y-h+22*s,
      11*s,"#fff1d8");

    return;
  }

  if(o.type==="vehicle") {
    const h=108*s;

    // Tires
    rect(x-w*.6,y-32*s,w*.18,32*s,"#090b11");
    rect(x+w*.42,y-32*s,w*.18,32*s,"#090b11");

    // Armored body
    gradientRect(x-w/2,y-h,w,h,
      "#535d70","#252a35");

    poly([
      [x-w/2,y-h],
      [x-w*.35,y-h-20*s],
      [x+w*.35,y-h-20*s],
      [x+w/2,y-h]
    ],"#69717d");

    // Rear window
    gradientRect(x-w*.36,y-h*.85,
      w*.72,h*.30,
      "#101a28","#2d3e4c");

    // Bumper
    rect(x-w*.53,y-14*s,w*1.06,
      10*s,"#151821");

    // Security lights
    glowLine(x-w*.3,y-h-15*s,
      x,y-h-15*s,"#ff3948",6*s);

    glowLine(x,y-h-15*s,
      x+w*.3,y-h-15*s,"#378bff",6*s);

    glowLine(x-w*.4,y-24*s,
      x-w*.2,y-24*s,"#ff303c",4*s);

    glowLine(x+w*.2,y-24*s,
      x+w*.4,y-24*s,"#ff303c",4*s);

    text("SECURITY",x,y-h*.36,
      9*s,"#d7e3ed");

    return;
  }

  const h=(o.type==="crate"?49:38)*s;
  const depth=12*s;

  // Three-dimensional cargo container
  gradientRect(x-w/2,y-h,w,h,
    "#77717a","#35343d");

  poly([
    [x-w/2,y-h],
    [x-w/2+depth,y-h-depth],
    [x+w/2+depth,y-h-depth],
    [x+w/2,y-h]
  ],"#a29a98");

  poly([
    [x+w/2,y-h],
    [x+w/2+depth,y-h-depth],
    [x+w/2+depth,y-depth],
    [x+w/2,y]
  ],"#272832");

  rect(x-w/2,y-h,w,4*s,"#a9a0a0");
  rect(x-w/2,y-4*s,w,4*s,"#171922");

  for(let i=0;i<3;i++) {
    poly([
      [x-w/2+i*w/3,y-h+8*s],
      [x-w/2+i*w/3+w*.12,y-h+8*s],
      [x-w/2+i*w/3+w*.25,y-7*s],
      [x-w/2+i*w/3+w*.13,y-7*s]
    ],"#e39a3e");
  }
}

function drawVivienne() {
  const p=project(visualLane,0);
  const scale=Math.min(W/400,H/650)*1.05;
  const lift=jump>0?
    Math.sin(jump/.85*Math.PI)*100*scale:0;

  const phase=distance*.28;
  const stride=Math.sin(phase);
  const bob=Math.abs(Math.sin(phase))*3;
  const crouch=slide>0?.55:1;

  ellipse(p.x,p.y+4,24*scale,8*scale,"#0007");

  ctx.save();
  ctx.translate(p.x,p.y-lift-bob);
  ctx.scale(scale,scale*crouch);

  function limb(x1,y1,x2,y2,width,color) {
    ctx.lineCap="round";
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
  }

  if(shield || boost>0) {
    ctx.save();
    ctx.shadowBlur=20;
    ctx.shadowColor="#ff7132";
    ctx.strokeStyle="#ff9a49";
    ctx.lineWidth=2.5;
    ctx.beginPath();
    ctx.ellipse(0,-62,36,72,0,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }

  // Articulated running legs
  for(const side of [-1,1]) {
    const swing=stride*side;
    const kneeX=side*11+swing*4;
    const kneeY=-25-swing*9;
    const footX=side*13-swing*7;
    const footY=-2-Math.max(0,swing)*17;

    limb(side*9,-49,kneeX,kneeY,
      13,"#34303c");

    limb(kneeX,kneeY,footX,footY,
      10,"#201f2b");

    limb(footX,footY-6,footX,footY,
      13,"#10131d");

    ellipse(footX,footY+1,8,4,"#151720");

    limb(kneeX+side*3,kneeY,
      footX+side*3,footY-5,
      2,"#8d3038");
  }

  // Torso and leather jacket
  poly([
    [-21,-98],[-11,-103],[11,-103],
    [21,-98],[16,-76],[12,-57],
    [15,-48],[-15,-48],[-12,-57],
    [-16,-76]
  ],"#292631");

  poly([
    [-20,-97],[-12,-99],[-9,-58],
    [-15,-49],[-17,-76]
  ],"#49404b");

  poly([
    [20,-97],[12,-99],[9,-58],
    [15,-49],[17,-76]
  ],"#141620");

  rect(-14,-53,28,5,"#12141b");
  rect(-3,-53,6,5,"#b8a4a0");

  limb(-18,-96,-14,-68,2,"#cf3841");
  limb(18,-96,14,-68,2,"#cf3841");

  // Running arms and elbows
  for(const side of [-1,1]) {
    const swing=-stride*side;
    const elbowX=side*25;
    const elbowY=-77+swing*8;
    const handX=side*19;
    const handY=-64+swing*14;

    limb(side*19,-94,elbowX,elbowY,
      11,"#35303b");

    limb(elbowX,elbowY,handX,handY,
      9,"#25232e");

    ellipse(handX,handY,5,6,"#a75e59");
    limb(handX,handY-3,handX,handY+3,
      8,"#171821");
  }

  // Neck and head
  rect(-6,-109,12,13,"#b96e64");
  ellipse(0,-117,12,15,"#bc7067");

  // Layered black and crimson hair
  const sway=Math.sin(phase*.5)*6;

  poly([
    [-13,-124],[-8,-133],[6,-134],
    [14,-125],[16,-107],
    [20+sway,-76],[10+sway,-81],
    [4+sway,-70],[-5+sway,-80],
    [-17+sway,-74],[-15,-106]
  ],"#160f1c");

  poly([
    [-8,-130],[-3,-130],[-6,-108],
    [-4+sway,-79],[-9+sway,-84]
  ],"#9e2637");

  poly([
    [7,-130],[11,-125],[10,-106],
    [17+sway,-79],[12+sway,-85]
  ],"#c43842");

  limb(-11,-120,-9,-102,2,"#51404d");
  limb(3,-129,5,-109,2,"#65404b");

  ctx.restore();

  // Ember trail
  if(boost>0 || shield) {
    for(let i=0;i<16;i++) {
      const px=p.x+Math.sin(i*7+distance)*25;
      const py=p.y+
        ((i*11+distance*4)%80);

      ellipse(px,py,2,4,
        i%2?"#ffbd53":"#ff5429");
    }
  }
}

function draw() {
  drawCity();

  objects.slice()
    .sort((a,b)=>b.z-a.z)
    .forEach(drawObject);

  drawVivienne();

  // Subtle security pursuit lighting
  const pulse=(Math.sin(performance.now()/400)+1)/2;
  const glow=ctx.createLinearGradient(
    0,H,0,H*.84);

  glow.addColorStop(0,
    `rgba(170,35,55,${.08+pulse*.08})`);

  glow.addColorStop(1,"#00000000");
  rect(0,H*.84,W,H*.16,glow);
}
