function showSelectedShop(index){$('shop-result').replaceChildren();const shop=appliedShops[foods.map((name,i)=>name.trim()?i:null).filter(i=>i!==null)[index]];if(!shop||shop.name!==items()[index])return;const p=document.createElement('p');p.textContent=shop.address;$('shop-result').append(p,mapLink(shop,'在高德地图查看这家店'));}

function revealMeal(index) {
  $('status').textContent='✦ 今日吃饭任务：已决定！';
  $('meal').textContent=items()[index];
  $('chosen').textContent=`由 ${winner} 启动的今日菜单`;
  showSelectedShop(index);
  $('receipt').hidden=false;
  $('spin').textContent='再来一局 ↺';
}
