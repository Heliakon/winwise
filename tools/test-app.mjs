#!/usr/bin/env node
// Interface regressions: service links, history, selection summary, safety guidance, and accessibility basics.
// Runs the production app.js against a small stand-in for the browser, so there is nothing to install.
// Layout, focus, and real history still need a check in a browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const page = read('src/index.html');
const PUBLIC = page.match(/<link rel="canonical" href="([^"]+)">/)[1];
const LANGUAGES = ['en', 'pl', 'sv'];
const sources = ['services.js', 'script-builder.js', 'i18n-pl.js', 'i18n-sv.js', 'i18n.js', 'app.js'].map(name => read(`src/${name}`)).join('\n');
const settle = () => new Promise(resolve => setTimeout(resolve, 5));

class Element {
  constructor() {
    this.innerHTML = ''; this.textContent = ''; this.hidden = false; this.open = false; this.dataset = {}; this.listeners = {}; this.attributes = {};
    this.classList = {add() {}, remove() {}, toggle() {}, contains: () => false};
  }
  get children() { return this.innerHTML ? [{}] : []; }
  addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); }
  dispatch(type, event = {}) { for (const listener of this.listeners[type] ?? []) listener(event); }
  setAttribute(name, value) { this.attributes[name] = value; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  removeAttribute(name) { delete this.attributes[name]; }
  querySelectorAll() { return []; }
  matches() { return false; }
  before() {}
  contains() { return false; }
  dispatchEvent() {}
  focus() { this.focused = (this.focused ?? 0) + 1; }
  select() { this.selected = true; }
  showModal() { assert(!this.open, 'showModal on an open dialog'); this.open = true; }
  // The browser reports a closed dialog in a later task.
  close() { if (this.open) { this.open = false; setTimeout(() => this.dispatch('close')); } }
}

async function openApp(url, {language = 'en', state = null, clipboard = 'ok'} = {}) {
  const elements = new Map(), copied = [], windowTarget = new Element(), documentTarget = new Element();
  const find = selector => { if (!elements.has(selector)) elements.set(selector, new Element()); return elements.get(selector); };
  find('link[rel="canonical"]').href = PUBLIC;
  find('#winwise-template').textContent = read('src/script-template.ps1');
  const entries = [{url: new URL(url), state}];
  let index = 0;
  const current = () => entries[index];
  const travel = step => setTimeout(() => {
    if (!entries[index + step]) return;
    index += step;
    windowTarget.dispatch('popstate'); windowTarget.dispatch('hashchange');
  });
  const document = Object.assign(documentTarget, {
    querySelector: find, querySelectorAll: () => [], getElementById: id => find(`#${id}`), createElement: () => new Element(),
    documentElement: new Element(), body: new Element()
  });
  document.activeElement = document.body;
  const context = vm.createContext({
    Intl, URL, setTimeout, clearTimeout, document, CustomEvent: class {},
    navigator: {languages: [language], clipboard: clipboard === 'ok' ? {writeText: async text => { copied.push(text); }} : undefined},
    window: windowTarget,
    location: {get hash() { return current().url.hash; }, get protocol() { return current().url.protocol; }, get origin() { return current().url.origin; }, get pathname() { return current().url.pathname; }},
    history: {
      get state() { return current().state; },
      pushState(value, _, hash) { entries.splice(index + 1, Infinity, {url: new URL(hash, current().url), state: structuredClone(value)}); index += 1; },
      replaceState(value, _, hash) { entries[index] = {url: new URL(hash, current().url), state: structuredClone(value)}; },
      back() { travel(-1); }
    }
  });
  vm.runInContext(sources, context);
  await settle();
  const run = code => vm.runInContext(code, context);
  return {
    run, find, copied, entries,
    dialog: find('#detail-dialog'), content: () => find('#dialog-content').innerHTML,
    hash: () => current().url.hash, position: () => index,
    selected: () => Array.from(run('[...state.selected]'), String),
    requested: () => Array.from(run('[...state.requested]'), String),
    async travel(step) { travel(step); await settle(); },
    // Typing a new hash adds an entry without state, as the address bar does.
    async type(hash) { entries.splice(index + 1, Infinity, {url: new URL(hash, current().url), state: null}); index += 1; windowTarget.dispatch('popstate'); windowTarget.dispatch('hashchange'); await settle(); },
    async click(selector, dataset = {}, extra = {}) { documentTarget.dispatch('click', {target: {closest: wanted => (wanted === selector ? Object.assign(new Element(), {dataset}, extra) : null)}, preventDefault() {}, stopPropagation() {}}); await settle(); },
    async check(kind, id, checked) { documentTarget.dispatch('change', {target: {dataset: {[kind]: id}, checked, matches: wanted => wanted === `[data-${kind}]`}}); await settle(); }
  };
}
const shows = (app, id) => app.dialog.open && app.content().includes(`data-copy-link="${id}"`);

// Every service has a stable link that opens its own details without selecting anything.
let app = await openApp(PUBLIC);
const ids = Array.from(app.run('SERVICES.map(s => s.id)'), String);
for (const language of LANGUAGES) {
  app.run(`setLanguage('${language}', false)`);
  for (const id of ids) {
    const link = app.run(`serviceLink('${id}')`);
    assert.equal(link, `${PUBLIC}#service/${id}`);
    assert.equal(app.run(`linkedService(${JSON.stringify(new URL(link).hash)}).id`), id);
  }
}
assert.equal((await openApp(`${PUBLIC}index.html?utm=x&user=me#builder`)).run("serviceLink('Fax')"), `${PUBLIC}index.html#service/Fax`, 'query strings must not be shared');

// Direct entry and reload open the details; closing leaves a normal directory address and no extra entries.
for (const language of LANGUAGES) {
  app = await openApp(`${PUBLIC}#service/Spooler`, {language});
  assert(shows(app, 'Spooler'));
  assert.equal(app.run('state.view'), 'directory');
  assert.deepEqual(app.requested(), []);
  app.dialog.close(); await settle();
  assert.equal(app.hash(), '#directory');
  assert.equal(app.entries.length, 1);
  assert.equal(app.find('#service-list [data-service="Spooler"]').focused, 1, 'focus moves to the service row');
}
assert(shows(await openApp(`${PUBLIC}#service/spooler`), 'Spooler'), 'service names are case-insensitive');
app = await openApp(`${PUBLIC}#service/Fax`, {state: {view: 'builder', opened: true}});
assert(shows(app, 'Fax'));
assert.equal(app.run('state.view'), 'builder', 'reload keeps the page behind the dialog');

// The intro stays away for every address except the bare homepage and #directory.
for (const [hash, intro] of [['', 'waiting'], ['#directory', 'waiting'], ['#service/Spooler', 'ready'], ['#service/Unknown', 'ready'], ['#builder', 'ready']]) {
  const documentElement = {dataset: {}};
  vm.runInNewContext(read('src/appearance-init.js'), {window: {}, localStorage: {getItem: () => null}, location: {hash}, document: {documentElement, querySelector: () => ({})}});
  assert.equal(documentElement.dataset.intro, intro, `intro for "${hash}"`);
}

// Unknown and malformed links fall back to the directory with a message and never echo the address.
for (const bad of ['Nope', '', '%E0%A4%A', '%', '%00', 'Spooler/extra', 'Spooler%20', '__proto__', 'constructor', '<img src=x onerror=alert(1)>', 'https://example.com', 'x'.repeat(5000)]) {
  for (const language of LANGUAGES) {
    app = await openApp(`${PUBLIC}#service/${bad}`, {language});
    assert(!app.dialog.open, bad);
    assert.equal(app.hash(), '#directory');
    assert.equal(app.run('state.view'), 'directory');
    assert.equal(app.find('#toast').textContent, app.run("t('toast.unknownService')"));
    assert.deepEqual(app.requested(), []);
  }
}
app = await openApp(`${PUBLIC}#something-else`);
assert.equal(app.run('state.view'), 'directory');
for (const view of ['directory', 'builder', 'tools', 'backup', 'repair']) assert.equal((await openApp(`${PUBLIC}#${view}`)).run('state.view'), view, 'existing addresses keep working');

// Back, Forward, Escape, and close. The selection survives all of them.
app = await openApp(`${PUBLIC}#builder`);
await app.check('individual', 'WSearch', true);
const chosen = app.selected();
await app.click('[data-service]', {service: 'WSearch'});
assert.equal(app.hash(), '#service/WSearch');
assert(shows(app, 'WSearch'));
await app.travel(-1);
assert(!app.dialog.open); assert.equal(app.hash(), '#builder'); assert.equal(app.run('state.view'), 'builder');
await app.travel(1);
assert(shows(app, 'WSearch')); assert.equal(app.run('state.view'), 'builder');
app.dialog.close(); await settle();
assert.equal(app.hash(), '#builder'); assert.equal(app.position(), 0, 'closing goes back instead of adding an entry');
await app.type('#service/Fax');
assert(shows(app, 'Fax')); assert.equal(app.run('state.view'), 'builder');
await app.type('#service/Spooler');
assert(shows(app, 'Spooler')); await app.travel(-1); assert(shows(app, 'Fax'));
await app.type('#service/%');
assert(!app.dialog.open); assert.equal(app.hash(), '#directory');
assert.deepEqual(app.selected(), chosen);

// Leaving the details for another page must not trigger an extra step back.
app = await openApp(`${PUBLIC}#directory`);
await app.click('[data-service]', {service: 'Fax'});
await app.click('[data-add-script]', {addScript: 'Fax'});
assert.equal(app.hash(), '#builder'); assert.equal(app.run('state.view'), 'builder');
assert.deepEqual(app.selected(), ['Fax']); assert(!app.dialog.open);
// The change guide opened from a service still closes back to the page behind it.
await app.click('[data-service]', {service: 'Fax'});
await app.click('[data-dialog]', {dialog: 'guide'});
app.dialog.close(); await settle();
assert.equal(app.hash(), '#builder'); assert(!app.dialog.open);

// Switching language keeps the open service, its address, and the selection.
await app.click('[data-service]', {service: 'Fax'});
await app.click('[data-language]', {language: 'pl'});
assert.equal(app.hash(), '#service/Fax'); assert(shows(app, 'Fax'));
assert(app.content().includes(app.run("LOCALES.pl.data.services.Fax.summary")));
assert.deepEqual(app.selected(), ['Fax']);

// Copying: the current site online, the public guide offline, and a selectable field when copying fails.
app = await openApp('http://localhost:8000/#service/Fax');
await app.click('[data-copy-link]', {copyLink: 'Fax'}, {parentElement: {querySelector: () => null}});
assert.deepEqual(app.copied, ['http://localhost:8000/#service/Fax']);
for (const language of LANGUAGES) {
  app = await openApp('file:///C:/Users/private-name/Downloads/winwise.html#service/Fax', {language, clipboard: 'blocked'});
  assert.equal(app.run("serviceLink('Fax')"), `${PUBLIC}#service/Fax`);
  assert(!/private-name|file:/.test(app.content()), 'the local path must stay out of the dialog');
  assert(app.content().includes(app.run("t('details.copyPublicLink')")));
  assert(app.content().includes('heliakon.github.io/winwise'));
  const field = new Element(), manual = Object.assign(new Element(), {hidden: true, querySelector: () => field});
  await app.click('[data-copy-link]', {copyLink: 'Fax'}, {parentElement: {querySelector: () => manual}});
  assert.equal(manual.hidden, false); assert(field.selected && field.focused);
}

// Summary and script: the same services in the same order, with names, consequences, and drill-down links.
const scriptIds = app => app.run('currentScript()').match(/\$SelectedServices = @\(([^)]*)\)/)[1].split(',').map(id => id.slice(1, -1));
const summary = app => app.find('#selected-services').innerHTML;
const summaryIds = app => [...summary(app).matchAll(/<code>([^<]+)<\/code>/g)].map(match => match[1]);
const escape = text => text.replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
function checkSummary(app, label) {
  const listed = summaryIds(app);
  assert.deepEqual(listed, app.selected(), label);
  if (!listed.length) { assert(summary(app).includes(app.run("t('builder.empty')")), `${label}: empty state`); assert(app.find('#download-script').disabled); return; }
  assert.deepEqual(listed, scriptIds(app), `${label}: summary and script differ`);
  assert(!app.find('#download-script').disabled);
  for (const id of listed) {
    const service = app.run(`SERVICES.find(s => s.id === '${id}')`);
    for (const text of [service.name, service.tradeoff]) assert(summary(app).includes(escape(text)), `${label}: ${id} is missing "${text}"`);
    assert(summary(app).includes(`data-service="${id}"`), `${label}: ${id} has no details link`);
  }
}
app = await openApp(`${PUBLIC}#builder`);
checkSummary(app, 'nothing selected');
await app.click('#use-preset');
assert.deepEqual(app.selected().sort(), ['Fax', 'RemoteRegistry', 'RetailDemo']); checkSummary(app, 'preset');
await app.check('individual', 'WSearch', true);
assert.deepEqual(app.selected().slice(-2), ['workfolderssvc', 'WSearch']); checkSummary(app, 'preset and Windows Search');
for (const language of ['pl', 'sv', 'en']) {
  await app.click('[data-language]', {language}); checkSummary(app, language);
  assert(summary(app).includes(app.run("t('builder.includedWith', {names: 'Windows Search', name: 'Work Folders'})")), `${language}: reason for Work Folders`);
  assert.equal(summary(app).split('class="selection-inclusion"').length, 2, 'only the added service needs a reason');
}
await app.click('[data-remove-service]', {removeService: 'workfolderssvc'});
assert(app.selected().includes('workfolderssvc'), 'Work Folders stays while Windows Search is selected');
await app.click('[data-remove-service]', {removeService: 'WSearch'});
assert(!app.selected().includes('workfolderssvc')); checkSummary(app, 'Windows Search removed');
await app.check('feature', 'printing', true); checkSummary(app, 'feature selected');
await app.check('feature', 'printing', false); checkSummary(app, 'feature removed');
await app.click('#clear-selection'); checkSummary(app, 'cleared');
for (const id of Array.from(app.run('SCRIPT_IDS'))) { await app.check('individual', id, true); checkSummary(app, `with ${id}`); }

// Headings never skip a level, and an accessible name always contains the visible label.
function headings(html, level, label) {
  for (const [, next] of html.matchAll(/<h([1-6])\b/g)) { assert(+next <= level + 1, `${label}: h${level} is followed by h${next}`); level = +next; }
}
const words = html => html.replace(/<svg.*?<\/svg>|<(\w+)[^>]*(?:aria-hidden="true"|class="sr-only")[^>]*>.*?<\/\1>/gs, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;|[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
function names(html, label) {
  for (const [, attributes, content] of html.matchAll(/<(?:button|a)\b([^>]*)>(.*?)<\/(?:button|a)>/gs)) {
    const name = attributes.match(/aria-label="([^"]*)"/);
    if (name) assert(words(name[1]).includes(words(content)), `${label}: "${name[1]}" does not contain "${words(content)}"`);
  }
}
const section = id => page.slice(page.indexOf(`<section id="${id}"`), page.indexOf('</section>\n    <', page.indexOf(`<section id="${id}"`)));
headings(page.slice(page.indexOf('<main'), page.indexOf('<section id="builder"')), 0, 'directory');
names(page.replace(/<button id="theme-toggle".*?<\/button>/s, ''), 'page');
for (const id of ['en', 'pl', 'sv']) assert(page.includes(`<button type="button" data-language="${id}" lang="${id}" aria-pressed=`), 'language buttons use their visible text as the name');
for (const language of LANGUAGES) {
  app = await openApp(`${PUBLIC}#builder`, {language});
  await app.click('#use-preset');
  for (const id of ['tools', 'backup', 'repair']) headings(app.run(`LOCALES.${language}.pages?.${id}`) ?? section(id), 0, `${language} ${id}`);
  headings(app.find('#builder').innerHTML, 1, `${language} builder`);
  for (const html of [app.find('#builder').innerHTML, summary(app), app.find('#service-list').innerHTML, app.find('#categories').innerHTML]) names(html, language);
  for (const mode of ['Light', 'Dark']) assert(words(app.run(`t('theme.switchTo${mode}')`)).includes(words(app.run(`t('theme.${mode.toLowerCase()}')`))), `${language}: theme button`);
  for (const code of ['showGuide()', 'showSources()', 'showInventory()', 'showRunInstructions()', 'previewScript()', "showFeatureServices('printing')", ...ids.map(id => `serviceDetails('${id}')`)]) {
    app.run(code);
    assert.equal(app.content().match(/<h2 id="dialog-title">[^<]+<\/h2>/g)?.length, 1, `${language} ${code}: one dialog title`);
    headings(app.content(), 1, `${language} ${code}`); names(app.content(), `${language} ${code}`);
  }

  // Managed-PC guidance comes before the preset and beside both download buttons.
  const builder = app.find('#builder').innerHTML, before = (html, first, second) => html.includes(first) && html.indexOf(first) < html.indexOf(second);
  assert(before(builder, app.run("t('builder.managed')"), 'class="preset-card"'), `${language}: managed-PC warning`);
  assert(before(builder, app.run("t('builder.managedShort')"), 'id="download-script"'), `${language}: reminder`);
  app.run('previewScript()'); assert(app.content().includes(app.run("t('builder.managedShort')")), `${language}: preview reminder`);

  // Unblocking one file and the session policy stay separate, and nothing changes a policy permanently.
  app.run('showRunInstructions()');
  const commands = [...app.content().matchAll(/<pre id="([^"]+)">([^<]+)<\/pre>/g)].map(match => match[2].replace(/&quot;/g, '"'));
  assert(!commands.some(command => /Unblock-File/.test(command) && /Set-ExecutionPolicy/.test(command)));
  for (const command of commands.filter(text => text.includes('Set-ExecutionPolicy'))) assert(command.includes('-Scope Process'));
  for (const command of commands.filter(text => !/YourName|YOUR-RUN/.test(text))) assert(read('README.md').includes(command), `README is missing: ${command}`);

  // The clean install warns first, needs the drive identified twice, and never singles out a disk number to erase.
  const repair = app.run(`LOCALES.${language}.pages?.repair`) ?? section('repair');
  const clean = repair.slice(repair.indexOf('<h4>3.'), repair.indexOf('</ol>', repair.indexOf('<h4>3.')));
  const steps = clean.split('<li>').slice(1);
  assert.equal(steps.length, 7, `${language}: clean-install steps`);
  assert(before(clean, 'role="note"', '<ol') && clean.includes('href="#backup"'));
  assert(before(clean, '<code>detail disk</code>', steps[6]));
  for (const step of steps) assert(!/<strong>(Disk|Dysk) \d/.test(step), `${language}: a disk number is not an instruction`);
}

console.log(`PASS: ${ids.length} service links, history, copy fallbacks, summary and script parity, safety guidance, headings and accessible names in ${LANGUAGES.length} languages.`);
