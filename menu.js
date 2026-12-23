function saveMenu() {
  try { localStorage.setItem('pixel-food-menu', JSON.stringify(foods)); } catch {}
}
function chips() {
  $('chips').replaceChildren();
  foods.forEach((name, index) => {
    const row = document.createElement('div');
    row.className = 'menu-row';
    const input = document.createElement('input');
    input.value = name;
    input.maxLength = 80;
    input.placeholder = '填写餐品';
    input.setAttribute('aria-label', '餐品 ' + (index + 1));
    input.oninput = () => {
      foods[index] = input.value;
      appliedShops[index] = null;
      saveMenu();
    };
    const remove = document.createElement('button');
    remove.textContent = '×';
    remove.setAttribute('aria-label', '删除餐品 ' + (index + 1));
    remove.onclick = () => {
      foods.splice(index, 1);
      appliedShops.splice(index, 1);
      chips();
      saveMenu();
    };
    row.append(input, remove);
    $('chips').append(row);
  });
}
$('edit-food').onclick = () => {
  foods.push('');
  chips();
  saveMenu();
  $('chips').lastElementChild.firstElementChild.focus();
};
