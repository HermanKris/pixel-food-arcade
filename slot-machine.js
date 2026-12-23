let activeMode=null;
let slotMode=false,slotRunning=false;
const baseReset=reset,baseStart=start,baseLock=lock;
function syncMode(){const person=phase==='person';$('slot-machine').hidden=!(slotMode&&person);document.querySelector('.wheel-wrap').hidden=slotMode&&person;$('turns').hidden=slotMode||!person;$('spin').hidden=slotMode&&person;document.body.classList.toggle('slot-mode',slotMode);$('back-home').disabled=busy||nearbyBusy;$('slot-next').disabled=nearbyBusy;$('slot-winner').hidden=$('slot-next').hidden; if(slotMode&&person){$('round').textContent='ROUND 01 / LUCKY MACHINE';$('title').textContent='拉一下，今天听谁的？';$('desc').textContent='不用填人数，大家按抽出的生活规则选人。';$('status').hidden=true;$('hint').textContent='一次拉杆 / 主规则 + 备用规则';}else $('status').hidden=false;}
lock=function(){baseLock();syncMode();};
function chooseMode(value){if(busy)return;if(nearbyBusy)return;
 if(activeMode===value){$('mode-home').hidden=true;$('play-layout').hidden=false;$('play-nav').hidden=false;syncMode();return;}
 activeMode=value;slotMode=value==='slot';baseReset();$('mode-home').hidden=true;$('play-layout').hidden=false;$('play-nav').hidden=false;$('play-mode-name').textContent=slotMode?'像素老虎机':'六孔轮盘赌';$('slot-next').hidden=true;$('slot-result').textContent='今天的决定人，会是谁？';$('slot-backup').textContent='';for(let i=0;i<3;i++)$('reel-'+i).textContent='?';syncMode();$('play-nav').scrollIntoView({block:'start'});}
$('slot-choice').onclick=()=>chooseMode('slot');$('cylinder-choice').onclick=()=>chooseMode('cylinder');
$('back-home').onclick=()=>{if(busy||nearbyBusy)return;$('mode-home').hidden=false;$('play-layout').hidden=true;$('play-nav').hidden=true;document.body.classList.remove('slot-mode');$('mode-home').scrollIntoView({block:'start'});};
$('lever').onclick=async()=>{if(busy||nearbyBusy||slotRunning)return;playTone(220);slotRunning=true;busy=true;lock();$('lever').disabled=true;$('slot-next').hidden=true;$('slot-result').textContent='齿轮转动中…';$('slot-backup').textContent='';const pick=drawSlotRules();const fields=['time','subject','criterion'];const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const machine=$('slot-machine');machine.classList.add('pulling');
for(let i=0;i<3;i++){const reel=$('reel-'+i);reel.classList.add('rolling');for(const speed of (reduced?[1]:[90,160,280])){reel.style.animationDuration=speed+'ms';reel.textContent=SLOT_RULES[randomIndex(SLOT_RULES.length)][fields[i]];await new Promise(resolve=>setTimeout(resolve,speed*(i+1)));}reel.textContent=pick.primary[fields[i]];reel.classList.remove('rolling');playTone(330+i*110);}
machine.classList.remove('pulling');$('slot-result').textContent=`决定人：${pick.primary.time}，${pick.primary.subject}方面${pick.primary.criterion}的人。`;$('slot-backup').textContent=`备用：${pick.backup.time}，${pick.backup.subject}方面${pick.backup.criterion}的人。并列时在并列者中比较备用规则；无人能判断则全员比较。仍无法区分时，由参与者中生日（月日）距离今天最近的下一位决定；同日生日按年龄较长者优先。`;machine.classList.remove('revealed');void machine.offsetWidth;machine.classList.add('revealed');$('slot-next').hidden=false;slotRunning=false;busy=false;lock();$('lever').disabled=false;};
$('slot-next').onclick=()=>{winner=$('slot-winner').value.trim()||'按规则选出的饭搭子';pending='food';start();};
reset=function(){if(busy)return;baseReset();$('slot-winner').value='';$('slot-next').hidden=true;$('slot-backup').textContent='';$('slot-result').textContent='今天的决定人，会是谁？';for(let i=0;i<3;i++)$('reel-'+i).textContent='?';syncMode();};
start=function(){playTone(300);baseStart();syncMode();};$('spin').onclick=()=>start();$('reset').onclick=()=>reset();

chips();reset();
