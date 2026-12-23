const rows = [...document.querySelectorAll('li')];
const search = document.querySelector('input');
const language = document.querySelector('select');
const lang = row => row.querySelector('span').textContent;
for (const name of [...new Set(rows.map(lang))].sort()) {
  language.add(new Option(name === '—' ? 'Non renseigné' : name, name));
}
function filter() {
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const row of rows) {
    const matches = row.textContent.toLowerCase().includes(query);
    row.hidden = !matches || (language.value !== '' && lang(row) !== language.value);
    if (!row.hidden) count++;
  }
  document.querySelector('small').textContent = count;
  document.querySelector('#empty').hidden = count !== 0;
}
search.oninput = language.onchange = filter;
document.querySelector('.filters').hidden = false;
filter();

const locale = document.querySelector('#locale');
const theme = document.querySelector('#theme');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
function preference(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch { return null; }
}
let mode = preference('theme') || 'auto';
let langCode = preference('language') || (navigator.language.startsWith('fr') ? 'fr' : 'en');
function renderTheme() {
  const dark = mode === 'auto' ? systemTheme.matches : mode === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const labels = langCode === 'fr' ? ['Système', 'Clair', 'Sombre'] : ['System', 'Light', 'Dark'];
  const i = ['auto', 'light', 'dark'].indexOf(mode);
  theme.textContent = ['◐', '☀', '☾'][i];
  theme.title = `${labels[i]} → ${labels[(i+1)%3]}`;
  theme.setAttribute('aria-label', (langCode === 'fr' ? 'Thème : ' : 'Theme: ') + theme.title);
}
function translate() {
  document.documentElement.lang = langCode;
  const en = langCode === 'en';
  for (const el of document.querySelectorAll('[data-en]')) {
    el.dataset.fr ??= el.firstChild.nodeValue;
    el.firstChild.nodeValue = el.dataset[langCode];
  }
  document.title = 'edikabe — ' + document.querySelector('h1').firstChild.nodeValue;
  locale.textContent = en ? 'FR' : 'EN';
  locale.setAttribute('aria-label', en ? 'Français' : 'English');
  search.placeholder = en ? 'Search repositories…' : 'Rechercher un dépôt…';
  search.setAttribute('aria-label', search.placeholder);
  language.setAttribute('aria-label', en ? 'Language' : 'Langage');
  const unknown = language.querySelector('[value="—"]');
  if (unknown) unknown.textContent = en ? 'Unspecified' : 'Non renseigné';
  renderTheme();
}
locale.onclick = () => {
  langCode = langCode === 'fr' ? 'en' : 'fr';
  preference('language', langCode);
  translate();
};
theme.onclick = () => {
  mode = {auto:'light', light:'dark', dark:'auto'}[mode];
  preference('theme', mode);
  renderTheme();
};
systemTheme.addEventListener('change', renderTheme);
translate();
locale.hidden = theme.hidden = false;
