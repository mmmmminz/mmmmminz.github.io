import { LIMIT, wordCount, dimensions, parseSeed, dateSeed, answerFor, spell, grade, optionsFor, syllable, toneIndex, accented } from './engine.js?v=2'
import { paint } from './landscape.js'

const $ = id => document.getElementById(id)
const el = (tag, cls = '', text = '') => {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  return node
}
const names = { han: '汉字', initial: '声母', final: '韵母', tone: '声调' }
const colors = { hit: '位置正确', near: '位置不对', miss: '未命中' }
const tones = ['','一声','二声','三声','四声','轻声']
const guess = $('guess')
let seed, isDaily, answer, target, historyRows, hints, picks, finished, legacy
let timer, composing = false

function notify(text) {
  clearTimeout(timer)
  $('toast').textContent = text
  $('toast').classList.add('show')
  timer = setTimeout(() => $('toast').classList.remove('show'), 2400)
}
function note(message = '', error = false) {
  $('note').textContent = message
  $('note').classList.toggle('error', error)
}
function openInfo(title, ...nodes) {
  $('infoTitle').textContent = title
  $('details').replaceChildren(...nodes)
  $('infoDialog').showModal()
}
for (const dialog of document.querySelectorAll('dialog')) {
  const close = el('button', 'close')
  close.setAttribute('aria-label', '关闭')
  close.innerHTML = '<svg><use href="#close"/></svg>'
  close.onclick = () => dialog.close()
  dialog.append(close)
  dialog.onclick = e => {
    const b = dialog.getBoundingClientRect()
    if (e.target.closest('[data-close]') || (e.target === dialog &&
      (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom))) dialog.close()
  }
}

function pinyin(unit, marks = {}) {
  const { initial, final, tone } = unit
  const py = el('span', 'py' + (initial.length + final.length >= 6 ? ' long' : ''))
  py.append(el('span', marks.initial, initial))
  const tail = el('span', marks.final)
  const index = toneIndex(final)
  const vowel = final[index] || ''
  const middle = el('span', 'vowel' + (vowel === 'ü' ? ' uu' : ''), vowel === 'i' && tone !== '5' ? 'ı' : vowel)
  if (tone !== '5') {
    const strokes = ['', 'M1 3h10', 'M3 5 9 1', 'M1.5 1 6 5 10.5 1', 'M3 1 9 5']
    const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    mark.setAttribute('viewBox', '0 0 12 6')
    mark.setAttribute('class', 'tone ' + (marks.tone || ''))
    const path = document.createElementNS(mark.namespaceURI, 'path')
    path.setAttribute('d', strokes[tone])
    mark.append(path)
    middle.append(mark)
  }
  tail.append(final.slice(0, index), middle, final.slice(index + 1))
  py.append(tail)
  return py
}

function explain(unit, marks) {
  const details = dimensions.map(key => {
    const line = el('div', 'explain')
    const value = key === 'tone' ? tones[unit.tone] : unit[key]
    line.append(el('b', '', names[key] + '　' + (value || '无')),
      el('span', marks[key], value ? colors[marks[key]] : '—'))
    return line
  })
  openInfo(unit.han + '　' + accented(unit), ...details)
}

function cell(unit, marks, click) {
  const tile = el(click ? 'button' : 'div', 'cell')
  if (click) {
    tile.type = 'button'
    tile.onclick = click
  }
  if (!unit) {
    tile.classList.add('empty')
    if (click) tile.setAttribute('aria-label', '输入四字词语')
    return tile
  }
  if (unit.sound) tile.append(pinyin(unit, marks || {}))
  tile.append(el('span', 'hanzi ' + (marks?.han || ''), unit.han))
  let label = unit.han + (unit.sound ? ' ' + accented(unit) : '')
  if (marks) {
    tile.classList.add('filled')
    if (marks.han === 'hit') {
      tile.classList.add('correct')
      if (dimensions.some(key => unit[key] && marks[key] !== 'hit')) tile.classList.add('split')
    }
    label += '，' + dimensions.filter(key => unit[key]).map(key => names[key] + colors[marks[key]]).join('，')
  }
  tile.setAttribute('aria-label', label)
  return tile
}

function gradedRow({word, sounds}) {
  const units = spell(word, sounds)
  return { word, sounds: units.map(u => u.sound), units, marks: grade(units, target) }
}
function showRow(row, demo = false) {
  const line = el('div', 'line')
  row.units.forEach((unit, i) => {
    const marks = row.marks[i]
    line.append(cell(unit, marks, demo ? null : () => explain(unit, marks)))
  })
  return line
}
function selectSound(word, index) {
  const chosen = spell(word, picks)[index]
  const list = el('div','choices')
  for (const sound of optionsFor(word, index)) {
    const button = el('button', chosen.sound === sound ? 'selected' : '', accented(syllable(chosen.han, sound)))
    button.onclick = () => {
      picks[index] = sound
      $('infoDialog').close()
      preview()
    }
    list.append(button)
  }
  openInfo('「' + chosen.han + '」的读音', list)
}
function readInput() {
  return guess.value.replace(/\s+/g, '')
}
function preview() {
  const active = $('active')
  if (!active) return
  const word = readInput()
  const valid = /^[\p{Script=Han}]{0,4}$/u.test(word)
  const units = valid ? spell(word, picks) : []
  $('clear').hidden = !guess.value
  active.replaceChildren()
  let multi = false
  for (let i = 0; i < 4; i++) {
    const editable = units[i] && optionsFor(word, i).length > 1
    const tile = cell(units[i], undefined, editable ? () => selectSound(word, i) : () => guess.focus())
    if (editable) {
      tile.classList.add('editable')
      tile.setAttribute('aria-label', tile.getAttribute('aria-label') + '，选择读音')
      multi = true
    } else tile.tabIndex = -1
    if (i === units.length && document.activeElement === guess) tile.classList.add('focus')
    active.append(tile)
  }
  if (!valid && !composing) note('请只输入四个汉字', true)
  else if (units.some(u => !u.sound)) note('有汉字暂时查不到读音，请换一个字', true)
  else note(multi ? '轻点带小三角的字格可切换读音' : '')
}

function render(reveal = false) {
  const won = historyRows.at(-1)?.word === answer
  finished = won || historyRows.length >= LIMIT
  const board = $('board')
  board.replaceChildren()
  historyRows.forEach((row, i) => {
    const line = showRow(row)
    if (reveal && i === historyRows.length - 1) line.classList.add('reveal')
    board.append(line)
  })
  $('play').hidden = finished
  $('result').hidden = !finished
  $('hint').hidden = finished
  if (finished) {
    $('progress').textContent = '共猜了 ' + historyRows.length + ' 次'
    $('summary').textContent = won ? '猜对了！' : '本题答案'
    $('solution').textContent = answer + ' · ' + target.map(accented).join(' ')
  } else {
    $('progress').replaceChildren('还可猜', el('strong', '', LIMIT - historyRows.length), '次')
    const active = el('div', 'line current')
    active.id = 'active'
    board.append(active)
    preview()
    for (let i = historyRows.length + 1; i < 3; i++) {
      const line = el('div', 'line queued')
      line.setAttribute('aria-hidden','true')
      for (let j = 0; j < 4; j++) line.append(cell())
      board.append(line)
    }
  }
  if (reveal) requestAnimationFrame(() => {
    const foot = finished ? $('result') : $('entry')
    const bottom = foot.getBoundingClientRect().bottom
    const viewport = window.visualViewport
    const limit = viewport ? viewport.height + viewport.offsetTop : innerHeight
    if (bottom > limit - 18) window.scrollBy({top:bottom - limit + 26,behavior:'instant'})
  })
}

// Local progress is keyed by effective seed. Daily and explicit date links share a game.
const storageKey = () => (answer === answerFor(seed, true) ? 'zljj:v1:' : 'zljj:v2:') + seed
function save() {
  try {
    const rows = historyRows.map(({word, sounds}) => ({word, sounds}))
    localStorage.setItem(storageKey(), JSON.stringify({rows, hints}))
  } catch { $('saveWarning').hidden = false }
}
function restore() {
  historyRows = []
  hints = []
  try {
    $('previous').hidden = true
    if (!legacy && answer !== answerFor(seed, true) && localStorage.getItem('zljj:v1:' + seed)) {
      $('previous').hidden = false
    }
    const state = JSON.parse(localStorage.getItem(storageKey()))
    if (!state) return
    if (Array.isArray(state.hints)) hints = [...new Set(state.hints.filter(i => Number.isInteger(i) && i >= 0 && i < 4))]
    for (const row of state.rows.slice(0,LIMIT)) {
      if (typeof row?.word !== 'string' || !/^\p{Script=Han}{4}$/u.test(row.word) ||
          !Array.isArray(row.sounds) || spell(row.word).some(u => !u.sound)) continue
      historyRows.push(gradedRow(row))
      if (row.word === answer) break
    }
  } catch { $('saveWarning').hidden = false }
}
function start(custom = '', previous = false) {
  isDaily = !custom
  seed = custom || dateSeed()
  legacy = previous && !isDaily && answerFor(seed) !== answerFor(seed, true)
  answer = answerFor(seed, legacy)
  target = spell(answer)
  const url = new URL(location.href)
  if (custom) url.searchParams.set('seed', seed)
  else url.searchParams.delete('seed')
  if (legacy) url.searchParams.set('v', '1')
  else url.searchParams.delete('v')
  history.replaceState(null, '', url)
  $('mode').textContent = isDaily ? '每日一题' : legacy ? '旧版挑战' : '种子挑战'
  $('label').textContent = isDaily ? seed.slice(0,4) + '.' + seed.slice(4,6) + '.' + seed.slice(6) : seed
  $('label').title = seed
  $('modeIcon').setAttribute('href',isDaily ? '#date' : '#number')
  $('today').hidden = isDaily
  resetInput()
  restore()
  render()
  window.scrollTo(0, 0)
}
function resetInput() {
  guess.value = ''
  picks = []
  composing = false
  note()
}
function checkDate() {
  if (!isDaily || seed === dateSeed()) return
  if (historyRows.length || readInput() || hints.length) {
    isDaily = false
    const url = new URL(location.href)
    url.searchParams.set('seed', seed)
    history.replaceState(null, '', url)
    $('today').hidden = false
    $('mode').textContent = '往期挑战'
    notify('新的一题已更新，点「回到今日」切换')
  } else start()
}
setInterval(checkDate, 30000)
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDate() })

guess.addEventListener('compositionstart', () => {composing = true})
guess.addEventListener('compositionend', () => {composing = false; preview()})
guess.oninput = () => {
  picks = []
  preview()
}
document.querySelector('.guessBox').onclick = e => { if (!e.target.closest('button')) guess.focus() }
guess.onfocus = () => $('active')?.querySelector('.empty')?.classList.add('focus')
guess.onblur = () => $('active')?.querySelector('.focus')?.classList.remove('focus')
$('clear').onclick = () => {resetInput();preview();guess.focus()}
$('entry').onsubmit = event => {
  event.preventDefault()
  if (finished || composing) return
  const word = readInput()
  if (!/^\p{Script=Han}{4}$/u.test(word)) {
    guess.focus()
    return note('请先输入四个汉字', true)
  }
  const units = spell(word, picks)
  if (units.some(u => !u.sound)) return note('有汉字暂时查不到读音，请换一个字', true)
  const sounds = units.map(u => u.sound)
  if (historyRows.some(r => r.word === word && r.sounds.join() === sounds.join())) return note('这个词已经猜过了，换一个试试', true)
  historyRows.push(gradedRow({word, sounds}))
  save()
  resetInput()
  guess.blur()
  render(true)
}

function randomSeed() {
  let next
  do { next = String(Math.floor(Math.random() * 900000) + 100000) } while (answerFor(next) === answer)
  return next
}
$('changeSeed').onclick = () => {
  $('seedError').textContent = ''
  $('seed').value = isDaily ? '' : seed
  $('seed').placeholder = '默认 ' + dateSeed()
  $('seedDialog').showModal()
  $('seed').select()
}
$('roll').onclick = () => {
  $('seedError').textContent = ''
  $('seed').value = randomSeed()
}
$('seedForm').onsubmit = event => {
  event.preventDefault()
  let value
  try { value = parseSeed($('seed').value) }
  catch (error) { $('seedError').textContent = error.message; return }
  $('seedDialog').close()
  start(value)
}
$('today').onclick = $('daily').onclick = () => { $('seedDialog').close(); start() }
$('previous').onclick = () => start(seed, true)
$('again').onclick = () => start(randomSeed())
$('how').onclick = () => {
  $('wordCount').textContent = wordCount.toLocaleString('zh-CN')
  const units = spell('志在四方')
  const row = showRow({units, marks: grade(units, spell('四面八方'))}, true)
  $('demo').replaceChildren(...row.children)
  $('rulesDialog').showModal()
}

function showHints() {
  const available = target.map((_, i) => i).filter(i =>
    !hints.includes(i) && !historyRows.some(row => row.marks[i].han === 'hit'))
  const nodes = [el('p', '', '随机提示一个还没猜对的字。只显示拼音，不标声调和位置，也不占猜词次数。')]
  if (hints.length) {
    // Show an unordered bag of syllables, never index labels or empty slots.
    // Keep ü, which is a distinct vowel. Repeated syllables stay visible.
    const list = el('div', 'hintList')
    const sounds = hints.map(i => target[i].initial + target[i].final).sort()
    for (const sound of sounds) list.append(el('span', '', sound))
    nodes.push(list)
  }
  if (available.length) {
    const more = el('button', 'primary wide', hints.length ? '再看一个拼音' : '查看拼音')
    more.onclick = () => {
      hints.push(available[Math.floor(Math.random() * available.length)])
      save()
      showHints()
    }
    nodes.push(more)
  } else nodes.push(el('p', '', '没有更多提示了。'))
  if ($('infoDialog').open) {
    $('details').replaceChildren(...nodes)
    $('details').querySelector('button')?.focus()
  } else openInfo('拼音提示', ...nodes)
}
$('hint').onclick = showHints
$('lookup').onclick = () => {
  const table = $('table')
  table.replaceChildren()
  const groups = {
    initial: 'b p m f d t n l g k h j q x zh ch sh r z c s y w',
    final: 'a o e i u ü ai ei ao ou an en ang eng ong er ia ie iao iu ian in iang ing iong ua uo uai ui uan un uang ueng üe üan ün ue',
    tone: '1 2 3 4 5'
  }
  for (const [key, list] of Object.entries(groups)) {
    const block = el('div','pinyinList')
    const catalog = new Map(list.split(' ').map(v => [v, 0]))
    const statuses = ['', 'miss', 'near', 'hit']
    for (const row of historyRows) row.units.forEach((unit, i) => {
      const value = unit[key]
      if (value) catalog.set(value, Math.max(catalog.get(value) || 0, statuses.indexOf(row.marks[i][key])))
    })
    for (const [value, rank] of catalog) {
      const item = el('span', statuses[rank], key === 'tone' ? tones[value] : value)
      item.title = colors[statuses[rank]] || '尚未猜过'
      block.append(item)
    }
    table.append(el('h3','',names[key]),block)
  }
  $('tableDialog').showModal()
}

async function copy(text, success) {
  try {
    await navigator.clipboard.writeText(text)
    notify(success)
  } catch {
    const field = el('textarea')
    field.readOnly = true
    field.rows = Math.max(3, text.split('\n').length + 1)
    field.value = text
    openInfo('长按复制', field)
    field.select()
  }
}
const shareURL = () => location.origin + location.pathname + '?seed=' + seed + (legacy ? '&v=1' : '')
$('share').onclick = () => copy(shareURL(), '本题链接已复制，发给朋友一起猜')
$('score').onclick = () => {
  const result = historyRows.at(-1).word === answer ? historyRows.length : 'X'
  const emoji = {hit:'🟩', near:'🟧', miss:'⬜'}
  const rows = historyRows.map(row => row.marks.map(m => emoji[m.han]).join(''))
  const hintsUsed = hints.length ? ' · 提示 ' + hints.length + ' 次' : ''
  copy(['字里行间 · ' + seed + '　' + result + '/' + LIMIT + hintsUsed, ...rows, shareURL()].join('\n'), '战绩已复制，未包含答案')
}

function theme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  $('theme').querySelector('use').setAttribute('href', dark ? '#sun' : '#moon')
  $('theme').setAttribute('aria-label', dark ? '切换日间模式' : '切换夜间模式')
  document.querySelector('meta[name=theme-color]').content = dark ? '#142723' : '#f8f7ef'
  paint()
}
$('theme').onclick = () => {
  theme(document.documentElement.dataset.theme !== 'dark')
  try { localStorage.setItem('zljj:theme', document.documentElement.dataset.theme) } catch {}
}
let resize
window.addEventListener('resize', () => {
  clearTimeout(resize)
  resize = setTimeout(paint,150)
})
let custom = ''
try { custom = parseSeed(new URLSearchParams(location.search).get('seed') || '') }
catch { notify('链接中的种子无效，已打开每日一题') }
start(custom, new URLSearchParams(location.search).get('v') === '1')
theme(document.documentElement.dataset.theme === 'dark')
