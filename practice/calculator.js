(() => {
  const root = document.querySelector('#calculator');
  const el = id => root.querySelector('#' + id);
  const put = (id, value) => el(id).textContent = value;
  const packages = [...document.querySelectorAll('.package')].map(card => ({
    name: card.querySelector('strong').textContent,
    hours: card.querySelector('small').textContent.split('·')[0].trim(),
    prices: card.lastElementChild.querySelector('strong').textContent.replace(/\s/g, '').match(/\d+/g).map(Number)
  }));
  let selected = packages.length - 1;
  packages.forEach(({name}, i) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => { selected = i; update(); };
    el('duration').append(button);
  });
  const ranges = root.querySelectorAll('[type=range]');
  ranges.forEach(range => {
    range.oninput = () => range.previousElementSibling.value = range.value;
  });
  for (const button of el('loads').children) {
    button.onclick = () => { el('load').value = parseInt(button.textContent); update(); };
  }

  function update() {
    const pack = packages[selected];
    const currency = el('currency').value;
    const price = pack.prices[el('currency').selectedIndex];
    const money = n => n.toLocaleString('ru-RU', {style:'currency', currency, minimumFractionDigits:0, maximumFractionDigits:2});
    root.querySelectorAll('.unit').forEach(span => span.textContent = currency === 'EUR' ? '€' : '$');
    [...el('duration').children].forEach((b,i) => b.setAttribute('aria-pressed', i === selected));
    put('tuition', pack.hours + ' · ' + money(price));
    el('extras').hidden = !el('travel').checked;
    ranges.forEach(range => range.value = range.previousElementSibling.value);
    const load = el('load').valueAsNumber;
    for (const b of el('loads').children) b.setAttribute('aria-pressed', parseInt(b.textContent) === load);
    const invalid = root.querySelector('input:invalid:not([hidden] *)');
    const graph = root.querySelector('svg');
    graph.style.visibility = invalid ? 'hidden' : 'visible';
    el('discuss').href = 'https://wa.me/995599056195?text=' + encodeURIComponent(
      'Здравствуйте! Интересует обучение массажу: ' + pack.name + ', ' + pack.hours + '.' +
      (invalid ? '' : ' Планирую проводить ' + load + ' сеанс(ов) в неделю.') + ' Какие даты доступны?');
    if (invalid) {
      put('payback', 'Проверьте данные');
      put('sessions', 'Укажите целое число от ' + invalid.min + ' до ' + invalid.max + '.');
      for (const id of ['total','margin','month','year','start','balance']) put(id, '…');
      return;
    }
    const extras = el('extras').hidden ? 0 : [...el('extras').querySelectorAll('input')].reduce((sum,input) => sum + input.valueAsNumber, 0);
    const total = price + extras;
    const margin = el('price').valueAsNumber - el('cost').valueAsNumber;
    const rent = el('rent').valueAsNumber;
    const beforeRent = margin * load * 52 / 12;
    const month = beforeRent - rent;
    const balances = [-total];
    let term;
    for (let i = 1; i <= 12; i++) {
      const gain = beforeRent * (el('ramp').checked ? Math.min(i / 4, 1) : 1) - rent;
      const prev = balances[i-1];
      balances.push(prev + gain);
      if (prev < 0 && prev + gain >= 0) term = i - 1 - prev / gain;
    }
    const end = balances[12];
    if (month > 0 && term === undefined) term = 12 - end / month;
    put('payback', month <= 0 ? 'Не окупится' : term < 0.1 ? '< 0,1 мес.' : '≈ ' + term.toLocaleString('ru-RU',{maximumFractionDigits:1}) + ' мес.');
    put('sessions', month <= 0 ? 'Аренда и расходники поглощают всю выручку или превышают её.' :
      'Нужно провести сеансов: ' + Math.ceil((total + rent * term) / margin - 1e-9));
    put('total', money(total));
    put('margin', money(margin));
    put('month', money(month));
    put('year', money(end + total));
    put('start', money(-total));
    put('balance', money(end));
    const top = Math.max(0,end);
    const bottom = Math.min(...balances);
    const y = value => 6 + 98 * (top - value) / (top - bottom);
    const zero = graph.querySelector('line');
    zero.setAttribute('y1', y(0));
    zero.setAttribute('y2', y(0));
    graph.querySelector('polyline').setAttribute('points', balances.map((v,i) => [30*i,y(v)].join(',')).join(' '));
    const dot = graph.querySelector('circle');
    dot.style.display = term <= 12 ? '' : 'none';
    dot.setAttribute('cx', (term || 0) * 30);
    dot.setAttribute('cy', y(0));
  }
  root.hidden = false;
  root.addEventListener('input', update);
  update();
})();
