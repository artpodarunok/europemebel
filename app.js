(() => {
'use strict';
const {products,posts,frames}=window.EURO_MEBEL_DATA;
const intro=window.ShopIntro;
const byId = id => document.getElementById(id);
const product = id => products.find(p=>p.id===Number(id));
const post = id => posts.find(p=>p.id===Number(id));
const safe = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Переносим язык и корзину при первом визите после переименования магазина.
function get(key,fallback){
  try{
    const saved=localStorage.getItem('euromebel.'+key);
    if(saved!==null)return JSON.parse(saved);
    const old=localStorage.getItem('velmont.'+key);
    if(old!==null){
      const value=JSON.parse(old);
      localStorage.setItem('euromebel.'+key,old);
      localStorage.removeItem('velmont.'+key);
      return value;
    }
  }catch{}
  return fallback;
}
const save = (key,value) => {try{localStorage.setItem('euromebel.'+key,JSON.stringify(value))}catch{}};
let lang=get('language',0)===1?1:0;
const t=(ru,uk)=>lang?uk:ru;
const dictionary={all:['Все','Усі'],sofas:['Диваны','Дивани'],d:['Прямые диваны','Прямі дивани'],c:['Угловые диваны','Кутові дивани'],u:['П-образные диваны','П-подібні дивани'],a:['Кресла','Крісла'],o:['Офисные кресла','Офісні крісла'],b:['Кровати','Ліжка'],k:['Комплекты','Комплекти'],g:['Для террасы','Для тераси'],articles:['Публикации','Публікації'],reviews:['Отзывы','Відгуки'],offers:['Мебель','Меблі']};
const label=k=>dictionary[k][lang];
const colors=[['Томат','Томат','#BC4B45'],['Пудра','Пудра','#D5A5A0'],['Горчица','Гірчиця','#C59035'],['Коньяк','Коньяк','#8F5028'],['Изумруд','Смарагд','#0D5F49'],['Синий','Синій','#294B89'],['Молоко','Молоко','#E6DDD1'],['Графит','Графіт','#353739']];
const icons={
 arr:'M2 12h19m-6-6 6 6-6 6',out:'M5 19 19 5M6 5h13v13',close:'M5 5l14 14M19 5 5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',down:'M5 9l7 7 7-7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M12 21V3m-6 6 6-6 6 6',search:'M20.5 20.5 16 16M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0',bag:'M4.5 7.5h15l1 13h-17l1-13Zm4 1V6a3.5 3.5 0 1 1 7 0v2.5',expand:'M4 10V4h6M14 4h6v6m0 4v6h-6m-4 0H4v-6',copy:'M8 8h12v13H8zM4 16V3h11',sort:'M7 20V4M3 8l4-4 4 4m6-4v16m-4-4 4 4 4-4',check:'M3 12l6 6L21 5'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="ico glyph-'+k+'"><path d="'+icons[k]+'"/></svg>';
const ext=' target="_blank" rel="noopener noreferrer"';
const brand=byId('word1').textContent;
const logo=`<a href="#top" data-go="top" class="home"><img src="assets/icon.svg" alt="">${brand}</a>`;
const telegramUser='colins77788', viberNumber='+380934797577';
const seller='https://t.me/'+telegramUser;
const viber='viber://chat?number='+encodeURIComponent(viberNumber);
const displayNumber=viberNumber.replace(/^(\+380)(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5');
const contactLinks=()=>`<div class="contact-links">
  <a class="link" href="${seller}"${ext}>Telegram @${telegramUser} ${icon('out')}</a>
  <a class="link" href="${viber}">Viber ${displayNumber} ${icon('out')}</a>
</div>`;
const picture=key=>'assets/gallery/'+key+'.jpg';
// Рамка сохраняет пропорции предмета и оставляет вывески за пределами кадра.
function photo(key,alt='',lazy=true){
  const image=`<img src="${picture(key)}" alt="${safe(alt)}" decoding="async"${lazy?' loading="lazy"':''}>`;
  return frames[key]?`<span class="framed" style="--ratio:${frames[key]}">${image}</span>`:image;
}
const amount=(value,currency='€')=>String(value).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0'+currency;
const price=p=>(p.prices.length>1?t('от ','від '):'')+amount(p.prices[0],p.currency);
const modal=byId('dialog'),viewer=byId('viewer'),finder=byId('finder');
const state={color:0,category:'all',form:'sofas',search:'',sort:'recent',limit:12,journal:'all',month:'all',postLimit:8,cart:get('cart',[]),modal:null};
const previousCart=state.cart;
state.cart=Array.isArray(previousCart)?previousCart.filter(row=>row && product(row.id)?.prices[row.variant] && Number.isInteger(row.qty)&&row.qty>0&&row.qty<=99):[];
if(state.cart.length!==previousCart?.length)save('cart',state.cart);
const totalCount=()=>state.cart.reduce((n,x)=>n+x.qty,0);
const formatDate=date=>new Intl.DateTimeFormat(lang?'uk-UA':'ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const button=(action,title,ico='arr',custom='')=>'<button class="btn '+custom+'" data-action="'+action+'">'+title+icon(ico)+'</button>';
const goLink=(where,title)=>'<button data-go="'+where+'">'+title+'</button>';
const catLink=(cat,title=label(cat))=>'<button data-category="'+cat+'">'+title+'</button>';
const selected=(a,b)=>a===b?'selected':'';
const swatches=()=>'<div class="swatches" role="group" aria-label="'+t('Цвет кресла','Колір крісла')+'">'+colors.map((c,i)=>'<button data-color="'+i+'" style="--chip:'+c[2]+'" title="'+c[lang]+'" aria-label="'+c[lang]+'" aria-pressed="'+(i===state.color)+'"></button>').join('')+'</div>';
const colorName=()=>'<div class="shade">'+t('Цвет','Колір')+': <span data-shade>'+colors[state.color][lang]+'</span></div>';
const indexColor=()=>'<small><span data-index>0'+(state.color+1)+'</span> / 08</small>';

function columns(){
  return `<div class="cols">
    <div><b>${brand}</b><p>${t('Мебель для дома и офиса','Меблі для дому й офісу')}</p>${goLink('contacts',t('Контакты','Контакти'))}</div>
    <div><b>Каталог</b>${catLink('sofas')}${catLink('b')}${catLink('a')}${catLink('o')}</div>
    <div><b>${t('Покупателям','Покупцям')}</b>${goLink('about',t('О компании','Про компанію'))}<button data-action="delivery">${t('Доставка и оплата','Доставка й оплата')}</button><button data-action="cart">${t('Корзина','Кошик')}</button></div>
    <div><b>${t('Журнал','Журнал')}</b>${['all','reviews'].map(k=>`<button data-jump-posts="${k}">${k==='all'?label('articles'):label(k)}</button>`).join('')}</div>
    <div><b>${t('Контакты','Контакти')}</b><a href="${seller}"${ext}>Telegram</a><a href="${viber}">Viber</a></div>
  </div>`
}
function header(){
  const count=totalCount(), isOpen=document.body.classList.contains('menu-on');
  byId('header').innerHTML=`${logo}
  <div class="languages" role="group" aria-label="${t('Язык','Мова')}"><button data-lang="0" aria-label="Русский" lang="ru" aria-pressed="${!lang}">RU</button><span>/</span><button data-lang="1" aria-label="Українська" lang="uk" aria-pressed="${!!lang}">UA</button></div>
  <nav>${goLink('catalog','Каталог')}${goLink('about',t('О компании','Про компанію'))}
  <button class="open-search" data-action="find" aria-label="${t('Поиск','Пошук')}" aria-haspopup="dialog" aria-controls="finder">${icon('search')}<span>${t('Поиск','Пошук')}</span></button>
  <button class="open-cart" data-action="cart" aria-label="${t('Корзина','Кошик')} ${count}"><span class="bag-icon">${icon('bag')}</span><span class="cart-text">${t('Корзина','Кошик')}</span><span class="count ${count?'filled':''}">${count}</span></button></nav>
  <button id="menu-toggle" aria-expanded="${isOpen}" aria-controls="menu" aria-label="${isOpen?t('Закрыть меню','Закрити меню'):'Меню'}" data-action="menu"><span><b>Меню</b><b>${t('Закрыть','Закрити')}</b></span><i></i></button>`;
  byId('menu').innerHTML=`<div class="menu-sections">${['sofas','a','o','b','k','g'].map(c=>catLink(c)).join('')}</div>
    <div class="menu-items">${[27369,27509,27466,27472].map(product).filter(Boolean).map(p=>{
      return `<button data-product="${p.id}" class="mini"><span>${photo(p.media[0])}</span>${p.title[lang]}<small>${price(p)}</small></button>`
    }).join('')}</div>${columns()}`;
}
function introduction(){
  const facts=`<dl class="facts">
    <div><dt>${t('Осмотр','Огляд')}</dt><dd>${t('по договорённости в Умани','за домовленістю в Умані')}</dd></div>
    <div><dt>${t('Доставка','Доставка')}</dt><dd>${t('по всей Украине','по всій Україні')}</dd></div>
    <div><dt>Viber</dt><dd><a class="link" href="${viber}" aria-label="Viber ${displayNumber}">${displayNumber} ${icon('out')}</a></dd></div>
  </dl>`;
  byId('word2').textContent=t('Склад в Умани','Склад в Умані');
  byId('welcome').innerHTML=`<h1>${t('Мебель из Европы<br>для дома и офиса','Меблі з Європи<br>для дому й офісу')}</h1>
    <p>${t('Доставим по всей Украине. Оплата <br>после осмотра при получении.','Доставимо по всій Україні. Оплата <br>після огляду при отриманні.')}</p>
    <button class="btn" data-go="catalog">${t('Перейти в каталог','Перейти в каталог')}${icon('arr')}</button>`;
  byId('palette').innerHTML=`<div class="card-row"><span>${t('Палитра кресла','Палітра крісла')}</span>${indexColor()}</div>
    ${colorName()}${swatches()}
    <button class="link" data-go="interior">${t('Посмотреть в интерьере','Побачити в інтер’єрі')} ${icon('arr')}</button>`;
  byId('company').innerHTML=`<h2>${t('Выбираем мебель<br>в Италии и Германии','Вибираємо меблі<br>в Італії та Німеччині')}</h2>
    <p>${t('«Евро Мебель» привозит мебель с европейских распродаж. На складе в Умани можно рассмотреть обивку и проверить механизмы.','«Евро Мебель» привозить меблі з європейських розпродажів. На складі в Умані можна роздивитися оббивку й перевірити механізми.')}</p>${facts}`;
  const inside=`<div class="room"><img loading="lazy" src="assets/intro/room-${state.color}.jpg" alt="${t('Кресло в интерьере','Крісло в інтер’єрі')}"></div>
    <div class="inside"><div class="card-row">${t('Кресло в интерьере','Крісло в інтер’єрі')}${indexColor()}</div>${colorName()}${swatches()}<button class="btn" data-category="o">${t('Офисные кресла','Офісні крісла')}${icon('arr')}</button></div>`;
  byId('interior').innerHTML=inside;
  byId('phone-extra').innerHTML=`${facts}<div class="interior">${inside}</div>`;
}
function setColor(n){
  state.color=n;intro.tint(n);
  document.querySelectorAll('[data-color]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.color)===n));
  document.querySelectorAll('[data-shade]').forEach(el=>el.textContent=colors[n][lang]);
  document.querySelectorAll('[data-index]').forEach(el=>el.textContent='0'+(n+1));
}
function footer(){
  byId('contacts').innerHTML=`<div class="contact-head"><h2>${t('Связаться с нами','Зв’язатися з нами')}</h2>
  ${contactLinks()}</div>
  ${columns()}<div class="end">${logo}<span>© 2026</span><button class="link" data-go="top">${t('Наверх','Нагору')} ${icon('up')}</button></div>`;
}
function toggleMenu(open){
  document.body.classList.toggle('menu-on',open);
  byId('menu').inert=!open;
  const toggle=byId('menu-toggle');
  toggle.setAttribute('aria-expanded',open);
  toggle.setAttribute('aria-label',open?t('Закрыть меню','Закрити меню'):'Меню');
  document.querySelector('.veil').hidden=!open;
  document.querySelector('main').inert=open;
  byId('contacts').inert=open;
}
function go(where,instant=false){
  if(modal.open)modal.close();
  if(finder.open)finder.close();
  toggleMenu(false);
  let top;
  if(where==='top')top=0;
  else if(where==='about'||where==='interior'){
    top=intro.aboutTop();
    if(where==='interior'&&matchMedia('(max-width:860px)').matches)
      top=byId('phone-extra').querySelector('.interior').offsetTop-byId('header').offsetHeight-10;
  }else top=byId(where).offsetTop-byId('header').offsetHeight;
  const smooth=!instant&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({top,behavior:smooth?'smooth':'instant'});
}
function pages(){
  document.documentElement.lang=lang?'uk':'ru';
  document.querySelector('meta[name=description]').content=t('Мебель из Европы с доставкой по Украине. Диваны, кресла, кровати и комплекты. Фотографии, размеры и цены в каталоге «Евро Мебель».','Меблі з Європи з доставкою по Україні. Дивани, крісла, ліжка й комплекти. Фотографії, розміри та ціни в каталозі «Евро Мебель».');
  document.title=brand+' — '+t('Мебель из Европы для дома и офиса','Меблі з Європи для дому й офісу');
  header();introduction();catalog();journal();footer();
}


function option(v,caption,current){
  return `<option value="${v}" ${selected(v,current)}>${caption}</option>`;
}
function catalog(){
  const placeholder=t('Поиск по каталогу','Пошук у каталозі');
  byId('catalog').innerHTML=`<div class="section-head">
    <h2>Каталог<sup id="results"></sup></h2>
    <div class="tools">
      <div class="search"><label for="search">${icon('search')}</label><input type="search" id="search" autocomplete="off" value="${safe(state.search)}" placeholder="${placeholder}" aria-label="${placeholder}" enterkeyhint="search"><button class="query-clear" data-action="clear-query" aria-label="${t('Очистить поиск','Очистити пошук')}">${icon('close')}</button></div>
      <label class="select-wrap">${icon('sort')}<select aria-label="${t('Сортировка','Сортування')}" id="sort">
      ${option('recent',t('Сначала новые','Спочатку нові'),state.sort)}
      ${option('low',t('Сначала дешевле','Спочатку дешевші'),state.sort)}
      ${option('high',t('Сначала дороже','Спочатку дорожчі'),state.sort)}
      </select>${icon('down')}</label>
    </div></div>
    <div class="tagbar" id="categories">${['all','sofas','a','o','b','k','g'].map(k=>catLink(k)).join('')}</div>
    <div class="forms" id="forms">${['sofas','d','c','u'].map(k=>`<button data-form="${k}">${k==='sofas'?label('all'):label(k)}</button>`).join('')}</div>
    <div class="listing grid" id="products"></div>
    <div id="more"></div>`;
  list();
}
// Обе языковые версии участвуют в поиске независимо от языка интерфейса.
const tokens=value=>String(value).toLowerCase()
  .replace(/ё/g,'е').replace(/[’'ʼ]/g,'')
  .replace(/(\d)\s*(?:x|х|×|\*|на)\s*(?=\d)/g,'$1x')
  .match(/[0-9]+(?:x[0-9]+)+|[0-9]+|[a-zа-яієїґ]+/g)||[];
function stem(word){
  if(word.startsWith('шкірян')||word.startsWith('кожан'))return 'кож';
  if(word.startsWith('ліжк'))return 'кроват';
  if(word.startsWith('крісл'))return 'кресл';
  if(word==='стул'||word==='стілець')return 'кресл';
  if(word.startsWith('муффо'))return 'muffo';
  if(/^ка(л|ль)вера/.test(word))return 'calvera';
  if(word==='макси'||word==='максі')return 'maxi';
  if(/^кл[ао]уво/.test(word))return 'clouvou';
  return word.length<5?word:word.replace(/(ого|ыми|ими|ому|ий|ый|ой|ая|яя|ое|ые|ие|ої|их|ых|ую|ом|ів|[аоиіыь])$/,'');
}
const terms=value=>tokens(value).map(stem);
function searchRecord(p){
  const name=terms(p.title.join(' '));
  const category=terms(dictionary[p.cat].join(' '));
  const details=terms([p.size,p.bed,...p.description].join(' '));
  const sizes=[...name,...details].filter(k=>/^\d+x/.test(k));
  const dimensions=sizes.flatMap(k=>k.split('x'));
  const codes=p.sources.map(String);
  const keys=[...new Set([...name,...category,...details,...dimensions,...p.prices.map(String)])];
  return {p,codes,name,category,keys,sizes};
}
const records=products.map(searchRecord);
function queryWords(value){
  return terms(value.replace(/^(\d{1,2})\s+(\d{3})$/,'$1$2')).filter(k=>!['см','cm','арт','артикул','на','в','для','с','з','та','и'].includes(k));
}
function score(record,word){
  const {codes,name,category,keys,sizes}=record;
  if(codes.includes(word))return 25;
  if(/^\d+x/.test(word))return sizes.some(s=>('x'+s+'x').includes('x'+word+'x'))?16:0;
  if(/^\d/.test(word))return keys.includes(word)?8:codes.some(k=>word.length>=3&&k.startsWith(word))?3:0;
  if(name.some(k=>k.startsWith(word)))return 10;
  if(category.some(k=>k.startsWith(word)))return 7;
  // Упоминание кровати в описании раскладного дивана не меняет тип товара.
  if(['кроват','кресл','диван'].includes(word))return 0;
  if(keys.some(k=>k.startsWith(word)))return 4;
  return word.length>2&&keys.some(k=>k.includes(word))?2:0;
}
function lookup(query,accept=()=>true){
  const words=queryWords(query);
  if(!words.length)return query.trim()?[]:products.filter(accept);
  const hits=[];
  for(const row of records){
    if(!accept(row.p))continue;
    const points=words.map(word=>score(row,word));
    if(points.every(Boolean))hits.push({p:row.p,score:points.reduce((a,b)=>a+b,0)});
  }
  return hits.sort((a,b)=>b.score-a.score).map(row=>row.p);
}
function openFinder(){
  toggleMenu(false);
  const heading=t('Поиск по каталогу','Пошук у каталозі');
  const hint=t('Название, цвет, размер или артикул','Назва, колір, розмір чи артикул');
  const examples=[t('Угловой диван','Кутовий диван'),t('Кровать 160×200','Ліжко 160×200'),t('Кожаное кресло','Шкіряне крісло'),'MUFFO'];
  finder.innerHTML=`${closeButton()}<h2 id="finder-title">${heading}</h2>
    <form role="search">
      <div class="find-line">
        <label for="find-input">${icon('search')}</label>
        <input id="find-input" type="search" role="combobox" aria-autocomplete="list" aria-expanded="false"
          aria-controls="suggestions" aria-label="${hint}" placeholder="${hint}" enterkeyhint="search"
          autocomplete="off" value="${safe(state.search)}" autofocus>
        <button type="button" class="query-clear" data-action="clear-find" aria-label="${t('Очистить поиск','Очистити пошук')}">${icon('close')}</button>
      </div>
      <div class="examples">${examples.map(q=>`<button type="button" data-example="${q}">${q}</button>`).join('')}</div>
      <p class="find-count" aria-live="polite" aria-atomic="true"></p>
      <div id="suggestions" role="listbox" aria-label="${heading}"></div>
      <button type="submit" class="btn"></button>
    </form>`;
  updateFinder();
  finder.showModal();
  finder.scrollTop=0;
  byId('find-input').focus({preventScroll:true});
  byId('find-input').select();
}
function updateFinder(){
  const input=byId('find-input'),box=byId('suggestions');
  const value=input.value.trim(),items=lookup(value),count=items.length;
  const message=count?t('Найдено товаров','Знайдено товарів')+' · '+count:
    t('Ничего не найдено. Попробуйте другое название или размер.','Нічого не знайдено. Спробуйте іншу назву або розмір.');
  finder.querySelector('.find-count').textContent=value?message:t('Новинки','Новинки');
  finder.querySelector('.query-clear').hidden=!input.value;
  finder.querySelector('.examples').hidden=!!value&&!!count;
  box.innerHTML=items.slice(0,value?5:3).map(p=>{
    const size=p.bed||p.size;
    return `<button id="match-${p.id}" role="option" aria-selected="false" type="button" tabindex="-1" data-product="${p.id}">
      <span class="sample">${photo(p.media[0])}</span>
      <span class="match-name">${safe(p.title[lang])}<small>${article(p)}${size?' · '+safe(size)+' см':''}</small></span>
      <span class="match-price">${price(p)}</span>
    </button>`;
  }).join('');
  box.scrollTop=0;
  input.setAttribute('aria-expanded',String(!!count));
  input.removeAttribute('aria-activedescendant');
  const submit=finder.querySelector('[type="submit"]');
  submit.hidden=!count;
  submit.innerHTML=(value?t('Все результаты','Усі результати')+' · '+count:t('Весь каталог','Увесь каталог'))+icon('arr');
}
finder.addEventListener('keydown',event=>{
  if(event.isComposing||event.target.id!=='find-input'||!['ArrowUp','ArrowDown'].includes(event.key))return;
  const box=byId('suggestions'),items=[...box.children];
  if(!items.length)return;
  event.preventDefault();
  const active=items.findIndex(b=>b.getAttribute('aria-selected')==='true');
  const next=event.key==='ArrowDown'?(active+1)%items.length:active<=0?items.length-1:active-1;
  items.forEach((el,n)=>el.setAttribute('aria-selected',String(next===n)));
  event.target.setAttribute('aria-activedescendant',items[next].id);
  items[next].scrollIntoView({block:'nearest'});
});
finder.addEventListener('submit',event=>{
  event.preventDefault();
  const input=byId('find-input'),chosen=input.getAttribute('aria-activedescendant');
  if(chosen){viewProduct(byId(chosen).dataset.product);return}
  if(!byId('suggestions').childElementCount)return;
  state.search=input.value.trim();
  state.sort='recent';
  byId('search').value=state.search;
  byId('sort').value=state.sort;
  finder.close();
  setCategory('all');
  go('catalog');
});

function matches(){
  const result=lookup(state.search,p=>{
    if(state.category==='sofas')return 'cdu'.includes(p.cat)&&(state.form==='sofas'||state.form===p.cat);
    return state.category==='all'||state.category===p.cat;
  });
  if(state.sort!=='recent'){
    // UAH and EUR appear in separate groups, without a guessed exchange rate.
    result.sort((a,b)=>a.currency!==b.currency?(a.currency==='€'?-1:1):(a.prices[0]-b.prices[0])*(state.sort==='low'?1:-1));
  }
  return result;
}
function badge(p){
  return {'!':t('Внесён задаток','Внесено завдаток'),'*':t('Архивная цена','Архівна ціна'),'?':t('Уточнить цену','Уточнити ціну'),r:t('Цена из отзыва','Ціна з відгуку')}[p.flags]||'';
}
function productCard(p){
  const img=p.media[0],status=badge(p);
  const sz=p.cat==='b'?p.bed:p.size;
  const size=sz?' · '+sz.split(' / ')[0].replaceAll('×',' × ')+' см':'';
  return `<article class="tile">
    <button class="cover" data-product="${p.id}" aria-label="${safe(p.title[lang])}">
      ${photo(img,p.title[lang])}
      ${status?`<span class="status">${status}</span>`:''}
    </button>
    <div class="tile-data">
      <span class="tile-type">${label(p.cat)}${size}</span>
      <h3><button data-product="${p.id}">${safe(p.title[lang])}</button></h3>
    </div>
    <div class="tile-end"><span>${price(p)}</span>
      ${p.prices.length>1||p.flags?
        `<button class="link" data-product="${p.id}">${p.prices.length>1?t('Выбрать','Вибрати'):t('Подробнее','Докладніше')}${icon('arr')}</button>`:
        `<button class="link" data-buy="${p.id}">${t('В корзину','У кошик')}${icon('plus')}</button>`}
    </div>
  </article>`;
}
function moreBlock(total,limit,action){
  const seen=Math.min(limit,total);
  return !total?'':`<div class="more">${seen<total?button(action,t('Показать ещё','Показати ще'),'plus'):''}
    <span>${seen} ${t('из','з')} ${total}</span></div>`;
}
function list(append=false){
  byId('catalog').querySelector('.query-clear').hidden=!state.search;
  const result=matches();
  const grid=byId('products'),start=append?grid.children.length:0;
  byId('results').textContent=result.length;
  byId('forms').hidden=state.category!=='sofas';
  document.querySelectorAll('#categories button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===state.category));
  document.querySelectorAll('#forms button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.form===state.form));
  if(!append)grid.replaceChildren();
  grid.insertAdjacentHTML('beforeend',result.slice(start,state.limit).map(productCard).join(''));
  if(!result.length) grid.innerHTML=`<div class="empty"><h3>${t('Ничего не найдено','Нічого не знайдено')}</h3>
    <button class="link" data-action="reset">${t('Сбросить фильтры','Скинути фільтри')} ${icon('arr')}</button></div>`;
  byId('more').innerHTML=moreBlock(result.length,state.limit,'more');
  byId('announce').textContent=t('Найдено товаров','Знайдено товарів')+' '+result.length;
}
function setCategory(category,scroll=false){
  state.category=category;state.form='sofas';state.limit=12;
  if(scroll){state.search='';byId('search').value=''}
  list();
  if(scroll)go('catalog');
}
function postLabel(m){
  return m.title?m.title[lang]:product(m.product).title[lang];
}
function journal(){
  byId('journal').innerHTML=`<div class="section-head">
    <h2>${label('articles')}<sup id="post-total"></sup></h2>
    <label class="select-wrap"><select aria-label="${t('Месяц','Місяць')}" id="month">
      ${['all','12','11','10','09'].map((code,i)=>option(code,[t('Все месяцы','Усі місяці'),t('Декабрь','Грудень'),t('Ноябрь','Листопад'),t('Октябрь','Жовтень'),t('Сентябрь','Вересень')][i],state.month)).join('')}
    </select>${icon('down')}</label>
    </div><div class="tagbar">${['all','offers','reviews'].map(k=>`<button data-posts="${k}">${label(k)}</button>`).join('')}</div>
    <div class="grid posts" id="posts"></div><div id="postmore"></div>`;
  showPosts();
}
function showPosts(append=false){
  const items=posts.filter(m=>(state.month==='all'||m.date.slice(5,7)===state.month)
    &&(state.journal==='all'||(state.journal==='offers'&&m.product)||(state.journal==='reviews'&&m.review)));
  const container=byId('posts'),start=append?container.children.length:0;
  document.querySelectorAll('[data-posts]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.posts===state.journal));
  byId('post-total').textContent=items.length;
  if(!append)container.replaceChildren();
  container.insertAdjacentHTML('beforeend',items.slice(start,state.postLimit).map(m=>{
    const key=m.media[0];
    const visual=key?photo(key):`<span class="quote" lang="uk">${safe(m.text.split('\n')[0])}</span>`;
    return `<button class="post-card" data-post="${m.id}" data-first="${key||''}">
      <span class="cover">${visual}</span>
      <time datetime="${m.date}">${formatDate(m.date)}</time>
      <span class="post-title">${safe(postLabel(m))} ${icon('out')}</span></button>`;
  }).join(''));
  if(!items.length)container.innerHTML=`<div class="empty"><h3>${t('Нет публикаций за этот месяц','Немає публікацій за цей місяць')}</h3>${button('allposts',t('Все месяцы','Усі місяці'))}</div>`;
  byId('postmore').innerHTML=moreBlock(items.length,state.postLimit,'postmore');
}
function filterPosts(key,jump=false){
  state.journal=key;state.postLimit=8;
  if(jump){state.month='all';byId('month').value='all'}
  showPosts();
  if(jump)go('journal');
}


const closeButton=()=>`<button class="circle dismiss" data-action="close" aria-label="${t('Закрыть','Закрити')}">${icon('close')}</button>`;
function dialog(type,html){
  toggleMenu(false);
  modal.className=type;
  modal.innerHTML=closeButton()+html;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('.dismiss').focus({preventScroll:true});
}
function stageMedia(key,alt,expanded){
  const img=photo(key,alt,false);
  return expanded?img:`<button class="zoom" data-action="expand" aria-label="${t('Увеличить фото','Збільшити фото')}">${img}<span class="circle">${icon('expand')}</span></button>`;
}
const galleryFrame=()=>`<div class="gallery"><div class="slide"></div><div class="thumbs"></div></div>`;
function showMedia(){
  const {media,at,name}=state.modal;
  if(!media?.length)return;
  const root=viewer.open?viewer:modal,key=media[at];
  const arrows=media.length>1?`<button data-step="-1" class="circle prev" aria-label="${t('Назад','Назад')}">${icon('left')}</button>
    <button data-step="1" class="circle next" aria-label="${t('Далее','Далі')}">${icon('right')}</button>
    <span class="position">${at+1} / ${media.length}</span>`:'';
  root.querySelector('.slide').innerHTML=stageMedia(key,name,viewer.open)+arrows;
  const strip=root.querySelector('.thumbs');
  if(!strip||media.length<=1)return;
  if(!strip.children.length){
    strip.innerHTML=media.map((k,i)=>`<button data-slide="${i}" aria-label="Фото ${i+1}">${photo(k)}</button>`).join('');
  }
  [...strip.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===at));
  const active=strip.children[at];
  if(active)strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
}
function slide(n){
  const m=state.modal;
  if(!m?.media?.length)return;
  m.at=(n+m.media.length)%m.media.length;showMedia();
}
function enlarge(){
  viewer.innerHTML=closeButton()+'<div class="slide"></div>';
  viewer.setAttribute('aria-label',state.modal.name);
  viewer.showModal();showMedia();
}
function variants(p){
  if(p.prices.length===1)return [''];
  if(p.id===25130)return [t('Серый','Сірий'),t('Светлый','Світлий')];
  const bed=[t('Без матраса','Без матраца'),t('С матрасом','З матрацом')];
  if(p.id===24890)return ['160 × 200','180 × 200'].flatMap(size=>bed.map(n=>size+' · '+n));
  return bed;
}
const details=(name,value)=>value?`<div><dt>${name}</dt><dd>${value}</dd></div>`:'';
function original(m){
  if(!m.text)return '';
  return `<details class="original"><summary>${t('Текст публикации на украинском','Текст публікації')} ${icon('plus')}</summary>
    <p lang="uk">${safe(m.text)}</p></details>`;
}
function viewProduct(id){
  const p=product(id);
  if(!p)return;
  const m=post(p.sources[0]??p.id);
  state.modal={kind:'product',p,variant:0,at:0,media:p.media,name:p.title[lang]};
  const messages={
    '!':t('За этот товар внесли задаток. Уточните у продавца, освободился ли он.','За цей товар внесли завдаток. Уточніть у продавця, чи звільнився він.'),
    '*':t('В объявлении указана временная цена. Запросите актуальную у продавца.','В оголошенні вказано тимчасову ціну. Запитайте актуальну в продавця.'),
    '?':t('Уточните окончательную цену у продавца.','Уточніть остаточну ціну в продавця.'),
    r:t('Это стоимость заказа из отзыва. Узнайте условия для своего города.','Це вартість замовлення з відгуку. Дізнайтеся умови для свого міста.')
  };
  const note=messages[p.flags]||t('Наличие и стоимость доставки подтверждает продавец.','Наявність і вартість доставки підтверджує продавець.');
  const pick=p.prices.length>1?`<div class="variants">${variants(p).map((v,i)=>`<button data-option="${i}" aria-pressed="${!i}"><span>${v}</span>${amount(p.prices[i])}</button>`).join('')}</div>`:'';
  const order=p.flags?`<a class="btn" href="${requestLink(p)}"${ext}>${t('Уточнить в Telegram','Уточнити в Telegram')}${icon('out')}</a>`:button('add',t('В корзину','У кошик'),'plus');
  const related=p.sources.length>1?`<details class="original"><summary>${t('Все публикации о модели','Усі публікації про модель')} (${p.sources.length}) ${icon('plus')}</summary>
    ${p.sources.map(n=>`<button class="post-row" data-post="${n}">${formatDate(post(n).date)} ${icon('out')}</button>`).join('')}</details>`:'';
  dialog('detail',`${galleryFrame()}
    <div class="info">
      <div class="kind">${label(p.cat)} · ${article(p)}</div>
      <h2 id="modal-title">${safe(p.title[lang])}</h2>
      <p class="cost" id="variant-price">${amount(p.prices[0],p.currency)}</p>
      <p class="description">${safe(p.description[lang])}</p>
      <dl class="specs">${details(p.size.includes('×')?t('Размеры','Розміри'):t('Ширина','Ширина'),p.size&&p.size.replaceAll('×',' × ')+' см')}
        ${details(t('Спальное место','Спальне місце'),p.bed&&p.bed.replaceAll('×',' × ')+' см')}
        ${details(t('Цена на','Ціна на'),formatDate(m.date))}</dl>
      ${pick}${order}
      <p class="fine">${safe(note)}</p>
      ${contactLinks()}
      ${original(m)}${related}
    </div>`);
  showMedia();
}
function viewPost(id,key){
  const m=post(id);
  if(!m)return;
  const name=postLabel(m);
  state.modal={kind:'post',at:Math.max(0,m.media.indexOf(key)),media:m.media,name};
  dialog(m.media.length?'detail':'small-modal',`${m.media.length?galleryFrame():''}
    <div class="info"><div class="kind">${brand} · ${formatDate(m.date)}</div>
      <h2 id="modal-title">${safe(name)}</h2>
      ${m.product?`<button class="btn" data-product="${m.product}">${t('К карточке товара','До картки товару')}${icon('arr')}</button>`:''}
      ${contactLinks()}
      ${m.text?`<p class="kind original-title">${t('Текст на украинском','Текст публікації')}</p><p class="source-text" lang="uk">${safe(m.text)}</p>`:''}
    </div>`);
  showMedia();
}
const article=p=>'Арт. '+p.id;
function requestLink(p){
  const message=t('Здравствуйте! Уточните, пожалуйста, цену и наличие','Вітаю! Уточніть, будь ласка, ціну й наявність')+' — '+p.title[lang]+' · '+article(p);
  return seller+'?text='+encodeURIComponent(message);
}
function rows(){
  return state.cart.map(({id,qty,variant})=>{
    const p=product(id);
    return {p,qty,variant,choice:variants(p)[variant],sum:p.prices[variant]*qty};
  })
}
function total(){
  const totals={};
  for(const {p,sum} of rows())totals[p.currency]=(totals[p.currency]||0)+sum;
  return Object.entries(totals).map(([currency,n])=>amount(n,currency)).join(' + ');
}
function orderText(){
  return [t('Здравствуйте! Подскажите, пожалуйста, наличие и стоимость доставки.','Вітаю! Підкажіть, будь ласка, наявність і вартість доставки.'),
    ...rows().map(({p,qty,choice,sum})=>`${p.title[lang]}${choice?' · '+choice:''} × ${qty} — ${amount(sum,p.currency)} · ${article(p)}`),
    t('Итого без доставки','Разом без доставки')+' — '+total()].join('\n\n');
}
function addToCart(id,variant=0){
  const p=product(id);
  if(!p||p.flags||p.prices[variant]===undefined)return;
  const found=state.cart.find(row=>row.id===p.id&&row.variant===variant);
  if(found)found.qty=Math.min(99,found.qty+1);
  else state.cart.push({id:p.id,variant,qty:1});
  syncCart();
  cart();
}
function syncCart(){
  save('cart',state.cart);
  const count=totalCount(),node=byId('header').querySelector('.count');
  node.textContent=count;node.classList.toggle('filled',count>0);
  node.parentElement.setAttribute('aria-label',t('Корзина','Кошик')+' '+count);
}
function cart(){
  state.modal={kind:'cart'};
  const title=`<h2 id="modal-title">${t('Корзина','Кошик')}<sup>${totalCount()}</sup></h2>`;
  if(!state.cart.length){
    dialog('drawer',`${title}<div class="empty">${icon('bag')}<h3>${t('Корзина пока пуста','Кошик поки порожній')}</h3>
       <button class="btn" data-go="catalog">${t('Перейти в каталог','Перейти в каталог')}${icon('arr')}</button></div>`);return;
  }
  const order=orderText(),link=order.length<=1600?seller+'?text='+encodeURIComponent(order):seller;
  dialog('drawer',`${title}<div class="lines">${rows().map(({p,qty,choice,sum,variant},index)=>`<div class="cart-row">
    <button data-product="${p.id}">${photo(p.media[0],p.title[lang])}</button>
    <div class="line-data"><button data-product="${p.id}">${p.title[lang]}</button>
      <small>${choice||label(p.cat)}</small><div class="qty">
        <button data-qty="-1" data-line="${index}" aria-label="${t('Уменьшить','Зменшити')}" ${qty===1?'disabled':''}>${icon('minus')}</button>${qty}
        <button data-qty="1" data-line="${index}" aria-label="${t('Увеличить','Збільшити')}" ${qty>=99?'disabled':''}>${icon('plus')}</button></div>
    </div>
    <div class="line-price"><span>${amount(sum,p.currency)}</span>
      <button class="plain" data-remove="${index}">${t('Удалить','Видалити')}</button>
    </div></div>`).join('')}</div>
    <div class="cart-foot">
      <div class="card-row"><b>${t('Итого','Разом')}</b><b>${total()}</b></div>
      <p class="fine">${t('Без доставки. Продавец подтвердит цену и наличие в чате.','Без доставки. Продавець підтвердить ціну й наявність у чаті.')}
        ${order.length>1600?t('Скопируйте список и вставьте его в чат.','Скопіюйте список і вставте його в чат.'):t('В Telegram откроется черновик. Для Viber скопируйте заказ и вставьте его в чат.','У Telegram відкриється чернетка. Для Viber скопіюйте замовлення та вставте його в чат.')}</p>
      <a class="btn" href="${link}"${ext}>${t('Оформить в Telegram','Оформити в Telegram')} ${icon('out')}</a>
      <button class="link copy" data-action="copy">${t('Копировать заказ','Копіювати замовлення')} ${icon('copy')}</button>
      <a class="link" href="${viber}">Viber ${displayNumber} ${icon('out')}</a>
      <button class="link" data-action="close">${t('Продолжить покупки','Продовжити покупки')}${icon('arr')}</button>
    </div>`);
}
async function copyOrder(el){
  try{
    await navigator.clipboard.writeText(orderText());
    el.innerHTML=t('Заказ скопирован','Замовлення скопійовано')+' '+icon('check');
  }catch{
    const text=document.createElement('textarea');text.readOnly=true;text.value=orderText();
    text.setAttribute('aria-label',t('Текст заказа','Текст замовлення'));el.replaceWith(text);text.select();
  }
}
function delivery(){
  state.modal={kind:'delivery'};
  dialog('small-modal',`<div class="info">
    <h2 id="modal-title">${t('Доставка и оплата','Доставка й оплата')}</h2>
    <p>${t('Мебель можно посмотреть на складе «Евро Мебель» в Умани по предварительной договорённости.','Меблі можна оглянути на складі «Евро Мебель» в Умані за попередньою домовленістю.')}</p>
    <p>${t('Доставляем по Украине. Стоимость и срок зависят от города и от того, где сейчас находится мебель. Для расчёта отправьте продавцу список товаров и город.','Доставляємо Україною. Вартість і термін залежать від міста й від того, де зараз меблі. Для розрахунку надішліть продавцеві список товарів і місто.')}</p>
    <p>${t('Оплата после осмотра при получении. Для отдельных моделей под заказ продавец может запросить предоплату. Наличие и условия уточняйте перед заказом.','Оплата після огляду при отриманні. Для окремих моделей під замовлення продавець може попросити передоплату. Наявність і умови уточнюйте перед замовленням.')}</p>
    <a class="btn" href="${seller}"${ext}>${t('Написать в Telegram','Написати в Telegram')} ${icon('out')}</a>
    <a class="link" href="${viber}">Viber ${displayNumber} ${icon('out')}</a>
  </div>`);
}


function changeLanguage(value){
  if(lang===value)return;
  const headerHeight=byId('header').offsetHeight;
  const current=document.elementFromPoint(40,headerHeight+32)?.closest('article,.post-card,section,footer');
  const prev=current?.getBoundingClientRect().top;
  const selector=current?.matches('article')?'#products [data-product="'+current.querySelector('[data-product]').dataset.product+'"]':current?.matches('.post-card')?'#posts [data-post="'+current.dataset.post+'"]':current?.id?'#'+current.id:null;
  lang=value;save('language',lang);
  pages();intro.layout();
  if(selector&&selector!=='#intro'&&!document.body.classList.contains('menu-on')){
    const el=document.querySelector(selector);
    if(el)scrollBy(0,el.getBoundingClientRect().top-prev);
  }
}
document.addEventListener('click',event=>{
  const el=event.target.closest('a,button');
  if(!el||el.disabled)return;
  const d=el.dataset;
  if(d.go){event.preventDefault();go(d.go);return}
  if(d.lang!==undefined){changeLanguage(+d.lang);return}
  if(d.color!==undefined){setColor(+d.color);return}
  if(d.category){setCategory(d.category,!el.closest('#categories'));return}
  if(d.form){state.form=d.form;state.limit=12;list();return}
  if(d.posts){filterPosts(d.posts);return}
  if(d.jumpPosts){filterPosts(d.jumpPosts,true);return}
  if(d.example){byId('find-input').value=d.example;updateFinder();byId('find-input').focus();return}
  if(d.product){viewProduct(d.product);return}
  if(d.post){viewPost(d.post,d.first);return}
  if(d.buy){addToCart(d.buy);return}
  if(d.step){slide(state.modal.at+Number(d.step));return}
  if(d.slide!==undefined){slide(+d.slide);return}
  if(d.option!==undefined){
    const m=state.modal;
    m.variant=+d.option;
    byId('variant-price').textContent=amount(m.p.prices[m.variant],m.p.currency);
    modal.querySelectorAll('[data-option]').forEach(b=>b.setAttribute('aria-pressed',b===el));
    if(m.p.id===25130)slide(m.media.indexOf(m.variant?'25130-0':'25130-6'));
    return;
  }
  if(d.remove!==undefined||d.qty){
    if(d.remove!==undefined)state.cart.splice(+d.remove,1);
    else state.cart[+d.line].qty+=Number(d.qty);
    const y=modal.scrollTop;
    syncCart();cart();modal.scrollTop=y;
    if(d.qty)modal.querySelector('[data-line="'+d.line+'"][data-qty="'+d.qty+'"]')?.focus({preventScroll:true});
    return;
  }
  switch(d.action){
    case 'menu':toggleMenu(!document.body.classList.contains('menu-on'));break;
    case 'closemenu':toggleMenu(false);break;
    case 'close':el.closest('dialog').close();break;
    case 'find':openFinder();break;
    case 'clear-find':byId('find-input').value='';updateFinder();byId('find-input').focus();break;
    case 'clear-query':state.search='';byId('search').value='';state.limit=12;list();byId('search').focus();break;
    case 'cart':cart();break;
    case 'expand':enlarge();break;
    case 'add':addToCart(state.modal.p.id,state.modal.variant);break;
    case 'reset':state.sort='recent';byId('sort').value='recent';setCategory('all',true);break;
    case 'more':state.limit+=12;list(true);break;
    case 'postmore':state.postLimit+=12;showPosts(true);break;
    case 'allposts':filterPosts('all',true);break;
    case 'copy':copyOrder(el);break;
    case 'delivery':delivery();break;
  }
});
document.querySelector('.veil').addEventListener('click',()=>toggleMenu(false));
document.addEventListener('input',e=>{
  if(e.target.id==='find-input')updateFinder();
  if(e.target.id==='search'){
    state.search=e.target.value;state.limit=12;list();
  }
});
document.addEventListener('change',e=>{
  if(e.target.id==='sort'){state.sort=e.target.value;state.limit=12;list()}
  if(e.target.id==='month'){state.month=e.target.value;state.postLimit=8;showPosts()}
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='search'&&e.key==='Enter'){e.preventDefault();e.target.blur();go('catalog');return}
  if(e.key==='/'&&!modal.open&&!finder.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,select,textarea')){
    e.preventDefault();openFinder();return;
  }
  if(e.key==='Escape'&&document.body.classList.contains('menu-on')){
    toggleMenu(false);byId('menu-toggle').focus({preventScroll:true});return;
  }
  if(!modal.open||!state.modal?.media?.length||e.target.matches('input,textarea,select'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();slide(state.modal.at+(e.key==='ArrowRight'?1:-1));
  }
});
for(const surface of [modal,viewer,finder]){
  let start=null;
  surface.addEventListener('click',ev=>{
    if(ev.target!==surface)return;
    const r=surface.getBoundingClientRect();
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)surface.close();
  });
  surface.addEventListener('touchstart',e=>{
    start=e.touches.length===1&&e.target.closest('.slide')?e.touches[0]:null;
  },{passive:true});
  surface.addEventListener('touchend',e=>{
    if(!start)return;
    const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(x)>50&&Math.abs(x)>2*Math.abs(y))slide(state.modal.at+(x>0?-1:1));
    start=null;
  },{passive:true});
}
modal.addEventListener('close',()=>{if(!modal.open){modal.replaceChildren();state.modal=null}});
viewer.addEventListener('close',()=>{viewer.replaceChildren();if(modal.open)showMedia()});
pages();intro.init();
if(['#catalog','#journal','#contacts','#about'].includes(location.hash))go(location.hash.slice(1),true);
})();

