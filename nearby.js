let nearbyBusy=false,nearbyRequest=0,nearbyAbort=null,nearbyPool=[],nearbySelection=[],appliedShops=[];
function nearbyMessage(message,error=false){$('nearby-status').textContent=message;$('nearby-status').classList.toggle('error',error);}
function syncNearbyControls(){
 const unavailable=busy||pending==='done'||nearbyBusy;
 $('find-nearby').disabled=unavailable;$('nearby-radius').disabled=unavailable;$('shuffle-nearby').disabled=unavailable||nearbyPool.length<8;
 $('cancel-nearby').hidden=!nearbyBusy;
 if(nearbyBusy){$('spin').disabled=true;$('reset').disabled=true;$('edit-food').disabled=true;}
}
function displayShops(){
 $('nearby-results').replaceChildren();
 nearbySelection.forEach((shop,i)=>{const item=document.createElement('li');const title=document.createElement('strong');title.textContent=`${'ABCDEFGH'[i]} · ${shop.name}`;const detail=document.createElement('span');detail.textContent=`约 ${shop.distance<1000?shop.distance+' 米':(shop.distance/1000).toFixed(1)+' 公里'} · ${shop.address}`;const link=document.createElement('a');link.href=shop.mapUrl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='在高德查看';item.append(title,detail,link);$('nearby-results').append(item);});
 $('nearby-preview').hidden=!nearbySelection.length;syncNearbyControls();
}
function selectNearby(){const shuffled=[...nearbyPool];for(let i=shuffled.length-1;i>0;i--){const j=randomIndex(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}nearbySelection=shuffled.slice(0,8);displayShops();
 if(nearbySelection.length===8){
   appliedShops=[...nearbySelection];
   foods=appliedShops.map(shop=>shop.name);
   chips();saveMenu();
 }
}
function mapLink(shop,label){const a=document.createElement('a');a.href=shop.mapUrl;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';return a;}
async function findNearby(){
 if(busy||pending==='done'||nearbyBusy)return;
 if(location.protocol==='file:'){nearbyMessage('定位查店需要本地服务。请按 README 启动 npm start，再打开 http://localhost:8787。',true);return;}
 if(!window.isSecureContext){nearbyMessage('定位需要 HTTPS 或 localhost，请使用安全链接打开。',true);return;}
 const version=++nearbyRequest;nearbyBusy=true;nearbyAbort=new AbortController();const requestController=nearbyAbort;lock();let timeout;
 try{
  nearbyMessage('正在检查地图服务…');timeout=setTimeout(()=>requestController.abort(),35000);
  const configRes=await fetch('./api/config',{signal:nearbyAbort.signal,cache:'no-store'});if(!configRes.ok)throw new Error('查店服务未启动，请使用 npm start 启动实验版。');const config=await configRes.json();
  if(!config.nearbyEnabled)throw new Error('在线版暂未启用附近餐厅查询，请手动编辑菜单。');
  if(version!==nearbyRequest)return;nearbyMessage('请在浏览器提示中允许位置访问…');const position=await getPosition();if(version!==nearbyRequest||nearbyAbort.signal.aborted)return;
  const radius=Number($('nearby-radius').value);nearbyMessage('正在查找附近餐饮店…');
  const res=await fetch('./api/nearby-restaurants',{method:'POST',headers:{'Content-Type':'application/json'},signal:nearbyAbort.signal,cache:'no-store',body:JSON.stringify({latitude:position.coords.latitude,longitude:position.coords.longitude,radius})});
  const data=await res.json();if(!res.ok)throw new Error(data.error||'查询失败，请稍后再试');if(version!==nearbyRequest)return;
  if(!Array.isArray(data.restaurants))throw new Error('店铺数据格式不正确，请重试');
  nearbyPool=data.restaurants.filter(shop=>{try{const u=new URL(shop.mapUrl);return typeof shop.name==='string'&&shop.name.length<=80&&u.protocol==='https:'&&u.hostname==='uri.amap.com'&&Number.isFinite(shop.distance);}catch{return false;}});
  selectNearby();const accuracy=position.coords.accuracy>300?' 当前定位精度较低，建议核对店铺距离。':'';
  nearbyMessage(nearbyPool.length>=8?`从附近 ${nearbyPool.length} 家候选中抽出 8 家。已填入菜单。${accuracy}`:`只找到 ${nearbyPool.length} 家，尚未修改菜单。请扩大范围重试，或手动填写八个选项。${accuracy}`);
 }catch(e){if(version===nearbyRequest)nearbyMessage(e.name==='AbortError'?'查询超时，请重试。':e.message,true);}
 finally{clearTimeout(timeout);if(version===nearbyRequest){nearbyBusy=false;nearbyAbort=null;lock();}}
}
$('find-nearby').onclick=findNearby;
$('cancel-nearby').onclick=()=>{nearbyRequest++;nearbyAbort?.abort();nearbyAbort=null;nearbyBusy=false;nearbyMessage('已取消，原菜单未变。');lock();};
$('shuffle-nearby').onclick=()=>{if(busy||nearbyBusy||pending==='done')return;selectNearby();nearbyMessage('已从本次查询结果重新抽选，无需再次获取位置。');};
