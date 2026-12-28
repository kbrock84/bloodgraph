const $ = (id) => document.getElementById(id)
const stages = ['Capture', 'Investigate', 'Repair', 'Verify', 'Decide']
const steps = [
  [
    0,
    218,
    'Zoom report',
    'Windows Terminal',
    'Record a resize from the workflow view. The first graph frame spills into the status bar.',
    'M3 5H21V18H3ZM7 10L10 12L7 14M13 14H17',
  ],
  [
    1,
    98,
    'Codex',
    'Trace geometry',
    'Compare the first frame with the terminal grid. Find where the physical font dimensions replace the virtual image size.',
    'M12 2L21 7V17L12 22L3 17V7ZM3 7L12 12L21 7M12 12V22',
  ],
  [
    1,
    218,
    'Claude Code',
    'Review input',
    'Check what happens when the two terminal size replies arrive in fragments while someone is typing.',
    'M12 2V22M2 12H22M5 5L19 19M5 19L19 5M8 3L16 21M3 16L21 8',
  ],
  [
    1,
    338,
    'OpenCode',
    'Replay resize',
    'Reproduce the zoom with a 121-column test terminal. Compare the image size before, during and after the resize.',
    'M4 4H20V20H4ZM9 10H16V16H9Z',
  ],
  [
    2,
    218,
    'Build patch',
    'Join findings',
    'Keep the last confirmed image size while waiting for a new measurement. Consume both replies before returning input to the editor.',
    'M5 3V12Q5 17 12 17H19M12 3V21M19 3V9Q19 12 16 12H12',
  ],
  [
    3,
    158,
    'Frame tests',
    'Terminal replay',
    'Verify every frame fits the virtual screen, including the frame drawn before the terminal replies.',
    'M3 5H21V19H3ZM8 12L11 15L17 9',
  ],
  [
    3,
    278,
    'Input tests',
    'Split replies',
    'Separate the replies by 90 ms. Check that the active document stays unchanged.',
    'M3 6H21V18H3ZM7 10H8M11 10H12M15 10H16M8 14H16',
  ],
  [
    4,
    218,
    'Your approval',
    'Review patch',
    'Both simulated checks passed. Review the proposed change, then decide whether to apply it in this demo.',
    'M12 2L22 12L12 22L2 12ZM12 8V13M12 16V16.2',
  ],
]
const edges = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 5],
  [4, 6],
  [5, 7],
  [6, 7],
]
let stage = 1,
  selected = 1,
  playing = false,
  decision = '',
  timer = null
const centers = [140, 395, 650, 905, 1160]
function status(i) {
  const s = steps[i][0]
  return s === 4 && decision
    ? decision === 'Approved'
      ? 'done'
      : 'stopped'
    : s < stage
      ? 'done'
      : s === stage
        ? s === 4
          ? 'waiting'
          : 'active'
        : 'queued'
}
function render() {
  let code = stages
    .map(
      (s, i) =>
        '<text x="' +
        (centers[i] - 103) +
        '" y="31" class="col ' +
        (i === stage ? 'active' : '') +
        '">0' +
        (i + 1) +
        '  /  ' +
        s.toUpperCase() +
        '</text>',
    )
    .join('')
  for (let [a, b] of edges) {
    let [s, y] = steps[a],
      [t, z] = steps[b],
      x = centers[s] + 103,
      end = centers[t] - 103,
      m = (x + end) / 2
    let cls = t === stage ? 'live' : t < stage ? 'done' : ''
    let d =
      'M' +
      x +
      ' ' +
      y +
      ' C' +
      (m + 16) +
      ' ' +
      y +
      ' ' +
      (m - 16) +
      ' ' +
      z +
      ' ' +
      end +
      ' ' +
      z
    code += '<path class="wire ' + cls + '" d="' + d + '"/>'
    if (cls === 'live' && !decision && playing)
      code += '<path class="travel" d="' + d + '" pathLength="100"/>'
    code +=
      '<path class="wire ' +
      cls +
      '" d="M' +
      (end - 6) +
      ' ' +
      (z - 3) +
      'L' +
      end +
      ' ' +
      z +
      'L' +
      (end - 6) +
      ' ' +
      (z + 3) +
      '"/>'
  }
  let mobile = stages.map(() => [])
  steps.forEach(([s, y, title, sub, msg, icon], i) => {
    const state = status(i),
      x = centers[s] - 103,
      cls = 'node ' + state + (selected === i ? ' sel' : '')
    const st =
      state === 'queued'
        ? 'Queued'
        : i === 7 && decision
          ? decision
          : state === 'active'
            ? 'In progress'
            : state === 'waiting'
              ? 'Your call'
              : 'Done'
    const symbol =
      state === 'done'
        ? 'M0 0L3 3L8 -3'
        : state === 'active'
          ? 'M0 2L3 -3L6 2L9 -3'
          : 'M0 0H7'
    code +=
      '<g role="button" aria-label="' +
      title +
      ', ' +
      st +
      '" tabindex="0" data-node="' +
      i +
      '" transform="translate(' +
      x +
      ' ' +
      (y - 48) +
      ')" class="' +
      cls +
      '">' +
      '<polygon class="face" points="0,0 193,0 206,13 206,96 0,96"/>' +
      '<rect class="edge" width="3" height="96" fill="transparent"/>' +
      '<path class="mark" d="' +
      icon +
      '" transform="translate(15 15) scale(.85)"/>' +
      '<text class="title" x="46" y="31">' +
      title +
      '</text>' +
      '<text class="desc" x="17" y="55">' +
      sub +
      '</text>' +
      '<path class="mark" d="' +
      symbol +
      '" transform="translate(18 77)"/>' +
      '<text class="status" x="35" y="81">' +
      st.toUpperCase() +
      '</text></g>'
    mobile[s].push(
      '<button class="' +
        cls +
        '" data-node="' +
        i +
        '">' +
        title +
        '<small>' +
        st +
        '</small></button>',
    )
  })
  const focused = document.activeElement?.dataset?.node
  $('network').innerHTML = code
  $('compact').innerHTML = mobile
    .map((row) => '<div class="mobileRow">' + row.join('') + '</div>')
    .join('')
  if (focused !== undefined)
    document
      .querySelector(
        (innerWidth > 1008 ? '#network' : '#compact') +
          ' [data-node="' +
          focused +
          '"]',
      )
      ?.focus({ preventScroll: true })
  $('rail').innerHTML = stages
    .map(
      (s, i) =>
        '<button data-stage="' +
        i +
        '" class="' +
        (i === stage ? 'now' : i < stage ? 'past' : '') +
        '" title="' +
        s +
        '" aria-label="Jump to ' +
        s +
        '"></button>',
    )
    .join('')
  $('kind').textContent =
    '0' + (steps[selected][0] + 1) + ' / ' + stages[steps[selected][0]]
  $('who').textContent = steps[selected][2]
  $('detail').textContent =
    selected === 7 && decision
      ? decision === 'Approved'
        ? 'Approved. The demo ends here. No files were changed.'
        : 'Declined. The patch stays in review.'
      : steps[selected][4]
  $('decision').classList.toggle('visible', stage === 4 && !decision)
  $('play').textContent = playing
    ? 'Ⅱ Pause'
    : stage === 4
      ? '↺ Replay'
      : '▶ Play demo'
}
function pause() {
  playing = false
  clearInterval(timer)
}
function go(n) {
  stage = n
  decision = ''
  selected = steps.findIndex((s) => s[0] === n)
  if (n === 4) pause()
  if (n < 2) showDiff(false)
  render()
}
$('play').onclick = () => {
  if (playing) {
    pause()
    render()
    return
  }
  playing = true
  if (stage === 4) go(0)
  render()
  timer = setInterval(() => go(stage + 1), 2100)
}
$('restart').onclick = () => {
  pause()
  go(0)
}
document.querySelector('.board').onclick = (e) => {
  const node = e.target.closest('[data-node]')
  if (!node) return
  pause()
  selected = Number(node.dataset.node)
  render()
}
$('network').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  }
}
$('rail').onclick = (e) => {
  if (e.target.dataset.stage !== undefined) {
    pause()
    go(Number(e.target.dataset.stage))
  }
}
function showDiff(open) {
  $('diff').classList.toggle('visible', open)
  $('changes').textContent = open ? 'Hide diff' : 'View diff'
  $('changes').setAttribute('aria-expanded', String(open))
  if (open) $('diff').scrollIntoView({ block: 'nearest' })
}
$('changes').onclick = () => showDiff(!$('diff').classList.contains('visible'))
function decide(value) {
  decision = value
  selected = 7
  render()
  $('play').focus({ preventScroll: true })
}
$('accept').onclick = () => decide('Approved')
$('reject').onclick = () => decide('Declined')
const studioLabel = $('expand').innerHTML
function syncStudio() {
  const active = location.hash === '#studio'
  document.body.classList.toggle('studio', active)
  $('expand').innerHTML = active ? 'Exit studio ×' : studioLabel
  $('expand').setAttribute('aria-pressed', String(active))
  window.scrollTo(0, 0)
}
function toggleStudio() {
  history.replaceState(
    null,
    '',
    location.hash === '#studio'
      ? location.pathname + location.search
      : '#studio',
  )
  syncStudio()
}
$('expand').onclick = toggleStudio
window.addEventListener('hashchange', syncStudio)
document.onkeydown = (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('studio'))
    toggleStudio()
}
syncStudio()
render()
