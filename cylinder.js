function personName(i){return names[i].trim()||`饭搭子 ${i+1}`;}
function disk(x,y,r,color){pixel.fillStyle=color;for(let dy=-r;dy<=r;dy++){const dx=Math.floor(Math.sqrt(r*r-dy*dy));pixel.fillRect(Math.round(x)-dx,Math.round(y)+dy,dx*2+1,1);}}
function drawCylinder(){
  pixel.fillStyle='#313b3e';pixel.fillRect(0,0,160,160);
  // Technical grid, corner fasteners and the fixed firing-position indicator.
  pixel.fillStyle='#3e494b';for(let i=16;i<160;i+=16){pixel.fillRect(i,0,1,160);pixel.fillRect(0,i,160,1);}
  for(const [x,y] of [[8,8],[151,8],[8,151],[151,151]]){pixel.fillStyle='#99a39a';pixel.fillRect(x-2,y-2,5,5);pixel.fillStyle='#242d30';pixel.fillRect(x-1,y,3,1);}
  disk(82,84,62,'#20282c');disk(80,80,62,'#171f24');disk(80,80,59,'#9da9a3');disk(80,80,56,'#65736f');disk(80,80,51,'#7f8d84');
  for(let i=0;i<12;i++){const a=cylinderAngle+i*TAU/12;const x=Math.round(80+55*Math.cos(a)),y=Math.round(80+55*Math.sin(a));pixel.fillStyle='#303b3e';pixel.fillRect(x-2,y-2,5,5);}
  for(let i=0;i<6;i++){
    const a=-Math.PI/2-i*TAU/6+cylinderAngle,x=80+36*Math.cos(a),y=80+36*Math.sin(a);
    const won=pending==='food'&&i===(attempts-1)%6;
    const fill=won?'#ffd36b':emptyChambers.includes(i)?'#a9c5a6':'#242e34';
    disk(x+1,y+2,17,'#414e4a');disk(x,y,16,'#1a2429');disk(x,y,13,'#bdc3ad');disk(x,y,11,fill);
    pixel.fillStyle=won||emptyChambers.includes(i)?'#293638':'#e6e6c9';
    pixel.font='bold 9px monospace';pixel.textAlign='center';pixel.textBaseline='middle';pixel.fillText(won?'★':String(i+1).padStart(2,'0'),Math.round(x),Math.round(y)+1);
  }
  disk(80,80,13,'#273337');disk(80,80,10,'#c2c7b2');disk(80,80,7,'#6d7d72');pixel.save();pixel.translate(80,80);pixel.rotate(cylinderAngle);pixel.fillStyle='#2b373b';pixel.fillRect(-5,-2,10,4);pixel.restore();
  pixel.fillStyle=pending==='food'?'#ffd36b':'#ff8f9e';pixel.fillRect(76,13,9,6);pixel.fillRect(78,19,5,4);pixel.fillRect(80,23,1,3);
  ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,800,800);ctx.drawImage(cylinder,0,0,800,800);
}
function renderTurns(){
  $('turns').replaceChildren();$('turns').hidden=phase!=='person';
  for(let i=0;i<count;i++){const badge=document.createElement('span');badge.className='turn';
    if(pending==='food'&&i===chosenTurn)badge.className+=' won';else if(started&&i===turn&&!pending)badge.className+=' current';else if(passed.includes(i))badge.className+=' passed';
    badge.textContent=`${String(i+1).padStart(2,'0')} ${personName(i)}${started&&i===turn&&!pending?' · 当前':passed.includes(i)?' · 抽过空签':''}`;$('turns').append(badge);
  }
}
function setupCylinder(){
  $('round').textContent='ROUND 01 / CYLINDER';$('title').textContent='咔哒一下，谁来决定？';
  updateProgress();
  $('spin').textContent='开始转动 · 随机起手';
  $('status').textContent='随机选择起手玩家，随后依次轮流，最多六次揭晓。';
  $('hint').textContent='六孔一签 / 每次前进一格 / 六次内必定揭晓';
  $('wheel-wrap').classList.add('cylinder-mode');$('cylinder-label').hidden=false;
  canvas.setAttribute('aria-label',`六孔左轮弹巢剖面，${count} 人参与，随机起手，最多转动六次`);
  renderTurns();
}
function updateProgress(){
  $('desc').textContent=`${count} 人参与 · 已转动 ${attempts} / 6 次 · 剩余 ${6-attempts} 个孔位`;
  $('cylinder-label').textContent=`CHAMBER / ${String(attempts).padStart(2,'0')} OF 06`;
}
function spinCylinder(){
  // A single hidden winning chamber; a random starter keeps overall player odds equal.
  if(!started){winningChamber=randomIndex(6);turn=randomIndex(count);started=true;renderTurns();}
  busy=true;lock();$('status').textContent=`第 ${attempts+1} / 6 次，${personName(turn)} 正在转动…`;
  $('spin').textContent=`转动弹巢 · ${personName(turn)}`;
  const base=cylinderAngle,end=base+TAU/6,began=performance.now();
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?80:1500;
  function tick(now){const t=Math.min((now-began)/duration,1);cylinderAngle=base+(end-base)*(1-Math.pow(1-t,3));draw();
    if(t<1){requestAnimationFrame(tick);return;}
    busy=false;attempts++;
    if(attempts-1===winningChamber){
      chosenTurn=turn;winner=personName(turn);pending='food';
      $('status').textContent=`✦ 第 ${attempts} 次转动：${winner} 抽中决定签！`;
      $('spin').textContent='进入第二轮 →';
      canvas.setAttribute('aria-label',`弹巢 ${attempts} 号孔抽中决定签，决定人是 ${winner}`);
    }else{
      const previous=personName(turn);emptyChambers.push(attempts-1);passed.push(turn);turn=(turn+1)%count;
      $('status').textContent=`${previous} 抽到空签。还剩 ${6-attempts} 个孔位，现在轮到 ${personName(turn)}。`;
      $('spin').textContent=`转动弹巢 · ${personName(turn)}`;
      canvas.setAttribute('aria-label',`空签；已转动 ${attempts} / 6 次，下一位是 ${personName(turn)}`);
    }
    updateProgress();renderTurns();draw();lock();
  }
  requestAnimationFrame(tick);
}
