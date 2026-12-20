// Hand-drawn sprites in panorama pixels. The anchor is the bottom centre.
// Legs, wings, ripples and light trails are animated separately.
const visitorArt = {
  fox: `
..............k....k
..............kok.kok
..............koookok
.............koyyoook
..kk.........koooykook
.kwwkkk.....koocccwwwkk
.kwcoyokk.kkrrrccwwwk
..kcooyyoooooorrccck
...kkrooooooooorcck
.....kkroorrrrrrrk
.......kkkkkkkkkk`,
  hare: `
....kk..kk
....kwkkwk
....kwpkwk
....kwpkwk
....kcwcwk
.....kwwwkk
..kkkwwwwkwk
.kwwwwwwwwwpk
kwwwwwwwccck
kcwwwwwcckk
.kkccckkk
...kkk`,
  stag: `
.............b.....b
...........b.b.b.b.b
...........bbbb..bbb
..............b..b
............bbbkbbbbb
.............kttttk
.............kttktkk
.............kttttcbk
............kbtccckk
..ck.......kbttck
..ktkkkkkkkbttck
...ktytyttttttbk
...kttttttttbbk
...kbtbbbbbbbk
....kkkkkkkkk`,
  bear: `
...........kk..kk
..........ktbkktbk
....kkkkkkbtttttbk
..kttttttttttttttk
.kttttttttbttkttbkk
kbttttttttbbtttccckk
kbtttttttttbbtcccbbk
kbbbtttttttbbkkkkkk
.kbbbbbbbbbbbk
..kkkkkkkkkkk`,
  hedgehog: `
....b..b.b
..bbtbbtbtb
.bttbtbtbttb
bbtbtbtbttcck
.bttbtbttckcckk
..bbbbbccccckk
...kkkkkkkkk`,
  squirrel: `
..kkkk
.koyyyk
koyoork
koyrkk......k
koork......kok
koork.....kyook
.koyok...kookook
.koyyokkkrooccbb
..koyooooyoccootk
...krooroooccbtbk
....kkroocckkkkk
......kkkkkk`,
  cat: `
.....k.....k
.....kok.kok
.....kooyook
....koyoyoyok
....koykcykok
....kooccpcok
.....kroccrk
.....kooccck
.kk.kryoccck
koykkoyocccok
.kooorrrccrok
..kkkcckkkcck`,
  raccoon: `
..kk.....kk
.kggk...kggk
.kcggkkkggck
.kggggwggggk
kwwwwwgwwwwwk
kgkkkwwwkkkgk
kkkwkkgkkwkkk
.kgggckcgggk
..kkccwcckk
.kgggkkkgggk
.kcck...kcck`,
  duck: `
.......kkk
......khhhk
......khwkhyy
.......khhky
.k....kcck
kbkkkktttk
.kbgggtcbk
..kbbccck
...kkkkk`,
  chick: `
...kyyk
...kykyo
kykyyyk
.koyyk
..kkk`,
  trout: `
......gkk
.k..kkhhgkk
khkkhhmmhhgk
.khmmmmmwwkkk
kkokccpppccwk
.k..kkwwcckk
......kkkk`,
  owl: `
.k.......k
.kbkkkkkbk
.ktbtttbtk
ktccctccctk
kcykycykyck
ktcycycyctk
.ktttytttk
kbtccccctbk
kbtctctctbk
kbttcccttbk
.kktttttkk
...yy.yy`,
  bluebird: `
........kkk
.......kaamk
......kaaawkyy
.....kaaaooky
.k..kaammcck
kakkhamccck
.kahhhccck
..khhkkk
.khk.y.y`,
  balloon: `
.....kkkkkk
...kkoywwyokk
..krooywwyooork
.krooywwwwyoork
.krooywwwwyoork
krooyywwwwyyoork
krooyywwwwyyoork
krooyywwwwyyoork
.krooywwwwyoork
.krooywwwwyoork
..krooywwyoork
...krooyyoork
....krroorrk
.....kkkkkk
.....b....b
......b..b
.....kyyyyk
.....kttttk
......kkkk`,
  plane: `
..........kkkkkkkkk
.........kooyyyyyook
..........kkkckkkk
.k.......kwmak...k
kok.....kmmak....kk
koookkkkrrrrooooookk
.kroowwwwwwwwwoooyyk
..kkkrooooooorrrrkk
.....kkkrrrrrkkkk
........kkk.k
.........k.kk`,
  saucer: `
.........kkkkkkk
.......kkamwwwmakkk
......kahmwwmmmmahk
.....kahmmmlklmmmahk
.....khhmmlklklmmaakk
....kkkkkkkkkkkkkkkkk
..kkgggwwwwwwwwwgggggkk
.kggmggggmgggggmgggggmkk
khhaaaahhhhaaahhhhaaahhhk
.kkkkgggggggggggggggkkkk
.....kkkkmmmmmmmkkkk
.........kkkkkkk`,
  alien: `
....kkkkkk
..kknllllnkk
.klnllllllnlk
knllllllllllnk
knkkkllllkkknk
.knkkkllkkknk
.knnkllllknnk
..knnllllnnk
....kknnkk
.....kmmk
....khmmhk
....kaaaak
....klnnlk
....kk..kk`,
}

function createVisitors(stage, ctx) {
  const { floor, round, sin, cos, PI } = Math
  const palette = {
    k: '#232038', w: '#fffcf2', c: '#ffe1a9', y: '#ffc54c', o: '#ee702a', r: '#ab3727',
    t: '#aa603b', b: '#683745', g: '#8d96b5', a: '#3f83d5', h: '#185073', m: '#83e9ff',
    p: '#ff9ca2', l: '#cefb70', n: '#49b873',
  }
  const cache = new Map()
  function stamp(name, x, y, flip = false) {
    if (!cache.has(name)) {
      const rows = visitorArt[name].trim().split('\n')
      const art = document.createElement('canvas')
      art.width = Math.max(...rows.map(row => row.length))
      art.height = rows.length
      const ink = art.getContext('2d')
      rows.forEach((row, j) => [...row].forEach((color, i) => {
        if (color === '.') return
        ink.fillStyle = palette[color]
        ink.fillRect(i, j, 1, 1)
      }))
      cache.set(name, art)
    }
    const image = cache.get(name)
    ctx.save()
    ctx.translate(round(x), round(y))
    if (flip) ctx.scale(-1, 1)
    ctx.drawImage(image, -floor(image.width / 2), -image.height)
    ctx.restore()
  }

  function dot(x, y, w, h, color) {
    ctx.fillStyle = palette[color]
    ctx.fillRect(round(x), round(y), w, h)
  }
  function sparkle(x, y, color) {
    dot(x - 2, y, 5, 1, color)
    dot(x, y - 2, 1, 5, color)
  }
  function wing(x, y, angle, size, color) {
    for (let i = 0; i < size; i++) {
      const rise = angle * i * .65 + 1.6 * sin(i * PI / size)
      dot(x - i, y - rise, 1, 2, color)
      dot(x + i, y - rise, 1, 2, color)
    }
  }
  const ease = t => .5 - .5 * cos(PI * Math.max(0, Math.min(1, t)))
  const jump = t => Math.abs(sin(t * PI))
  const trail = x => 176 - (x - 522) * .23

  function walk(name, t, length, steps, reverse = false) {
    const u = reverse ? 1 - t : t
    const x = 523 + u * 110
    const y = trail(x)
    const stride = t * steps * PI
    dot(x - 7, y, 15, 1, 'b')
    for (const offset of [-4, 4]) {
      for (const foot of [1, -1]) {
        dot(x + offset + sin(stride) * foot * 1.6, y - length, 2, length - round(cos(stride) * foot), 'k')
      }
    }
    stamp(name, x, y - length + round(Math.abs(sin(stride))), reverse)
  }
  function saucer(x, y, time) {
    stamp('saucer', x, y)
    for (let j = -2; j <= 2; j++) dot(x + 5 * j, y - 5, 2, 1, (floor(time * 9) + j) % 3 ? 'm' : 'y')
  }
  function beam(x, y, end, color) {
    ctx.save()
    ctx.globalAlpha *= .4
    for (let i = 0; i < end - y; i++) {
      const half = 3 + floor(i * .21)
      dot(x - half, y + i, 2 * half, 1, color)
      dot(x - half, y + i, 1, 1, 'w')
      dot(x + half, y + i, 1, 1, 'w')
    }
    ctx.restore()
  }

  // A scene lasts several seconds. t is normalized progress, s is elapsed time.
  const scenes = [
    ['fox', 5, 'meadow', t => walk('fox', t, 3, 24)],
    ['hare', 6, 'meadow', t => {
      const u = Math.min(1, (t * 5 % 1) * 1.4)
      const x = 522 + (floor(t * 5) + ease(u)) * 21
      dot(x - 4, trail(x), 9, 1, 'b')
      stamp('hare', x, trail(x) - 12 * sin(PI * u))
    }],
    ['stag', 8, 'meadow', t => walk('stag', t, 6, 14, true)],
    ['bear', 9, 'meadow', t => walk('bear', t, 3, 16)],
    ['hedgehog', 7, 'meadow', (t, s) => {
      const x = 604 - 60 * t
      stamp('hedgehog', x, trail(x) + sin(s * 14), true)
      if (t > .35 && t < .7) {
        dot(x - 12, trail(x) - 7, 1, 7, 'n')
        dot(x - 13, trail(x) - 8, 3, 3, 'y')
      }
    }],
    ['squirrel', 6, 'roof', (t, s) => {
      const x = 593 + 51 * ease(t * 1.6)
      const y = 68 + Math.max(0, 621 - x) * 1.2
      stamp('squirrel', x, y - (t < .625 ? 5 * jump(t * 6.4) : sin(8 * s)), t > .77)
    }],
    ['cat', 8, 'roof', (t, s) => {
      stamp('cat', 634, 68, t > .64)
      if (t > .28 && t < .61) {
        const x = 640 + 5 * (t - .28), y = 51 - (t - .28) * 20
        for (let i = 0; i < 3; i++) dot(x + (i % 2), y + 2 * i, 4, 1, 'k')
        dot(x + 2, y + 1, 1, 1, 'k')
        dot(x + 1, y + 3, 1, 1, 'k')
      } else dot(629, 61 + sin(s * 3), 2, 3, 'o')
    }],
    ['raccoon', 6, 'roof', t => {
      ctx.save()
      ctx.beginPath()
      ctx.rect(650, 26, 25, 29)
      ctx.clip()
      stamp('raccoon', 663, 67 - 12 * ease(5 * t) * ease(5 - 5 * t))
      ctx.restore()
    }],
    ['ducks', 9, 'lake', (t, s) => {
      const x = 327 + 90 * t
      for (let i = 0; i < 4; i++) {
        const left = x - i * 13, y = 182 + i * 2 + sin(s * 3 + i)
        dot(left - 10, y, 11, 1, 'm')
        dot(left - 5, y + 1, 8, 1, 'w')
        stamp(i ? 'chick' : 'duck', left, y)
      }
    }],
    ['trout', 5, 'lake', (t, s) => {
      const x = 328 + 76 * t, arc = sin(2 * PI * t)
      ctx.save()
      ctx.beginPath()
      ctx.rect(310, 145, 118, 45)
      ctx.clip()
      stamp('trout', x, 196 - 29 * Math.abs(arc))
      ctx.restore()
      for (let j = 0; j < 3; j++) {
        const u = (s - 2.5 * j) * .9
        if (u < 0 || u > 1) continue
        for (let k = -3; k <= 3; k++) dot(328 + j * 38 + 6 * k * u, 189 - (13 - 2 * Math.abs(k)) * sin(PI * u), 2, 1, 'w')
      }
    }],
    ['owl', 7, 'roof', t => {
      const flight = 1 - ease(4 * t) * ease(4 * (1 - t))
      const x = 663 - 86 * flight, y = 54 - 13 * flight
      if (flight > 0) wing(x, y - 4, sin(59 * t), 13, 'b')
      stamp('owl', x, y)
      if (Math.abs(t - .45) < .02 || Math.abs(t - .65) < .02) dot(x - 4, y - 8, 9, 1, 'b')
    }],
    ['bluebird', 6, 'roof', (t, s) => {
      const drop = ease(t * 2.4)
      const x = 522 + 98 * drop, y = 39 + 30 * drop - (t > .5 ? jump(t * 6) * 3 : 0)
      stamp('bluebird', x, y)
      if (drop < 1) wing(x - 2, y - 5, sin(s * 20), 9, 'a')
      if (t > .55) {
        const dy = (s * 13) % 11
        dot(x + 11, y - 10 - dy, 3, 2, 'h')
        dot(x + 13, y - 14 - dy, 1, 5, 'h')
        dot(x + 14, y - 14 - dy, 2, 1, 'h')
      }
    }],
    ['cranes', 8, 'sky', (t, s) => {
      for (let i = 0; i < 3; i++) {
        const x = 512 + t * 144 - i * 19, y = 52 + i * 9 + 3 * sin(s + i)
        dot(x - 9, y, 12, 1, 'k')
        dot(x - 4, y - 2, 11, 2, 'w')
        dot(x + 6, y - 4, 2, 3, 'w')
        dot(x + 6, y - 5, 3, 1, 'r')
        dot(x + 8, y - 4, 4, 1, 'k')
        const angle = 1.1 * sin(3.2 * s + i)
        for (let j = 1; j < 10; j++) dot(x - j * .6, y - 1 - angle * j, 4, 2, j > 6 ? 'k' : 'w')
      }
    }],
    ['bats', 6, 'sky', (t, s) => {
      for (let i = 0; i < 5; i++) {
        const x = 665 - 153 * t + 14 * sin(2 * s + 3 * i), y = 61 + i * 5 + 10 * cos(2.6 * s + i)
        wing(x, y, sin(14 * s + i), 7, 'k')
        dot(x - 1, y - 2, 3, 5, 'k')
      }
    }],
    ['balloon', 10, 'sky', (t, s) => stamp('balloon', 547 + 44 * t + 2 * sin(s), 103 - 60 * t)],
    ['kite', 8, 'sky', (t, s) => {
      const x = 553 + 42 * t + 14 * sin(s), y = 56 + 8 * cos(1.8 * s)
      for (let j = 0; j < 27; j++) {
        const tx = x + .35 * j + 3 * sin(.42 * j - s * 4)
        dot(tx, y + 7 + j, 1, 1, 'k')
        if (j % 8 === 4) dot(tx - 2, y + 7 + j, 5, 2, j === 12 ? 'y' : 'r')
      }
      for (let j = -6; j < 9; j++) {
        const half = round(6 - Math.abs(j) * (j < 0 ? 1 : .75))
        dot(x - half, y + j, half + 1, 1, j > 0 ? 'y' : 'o')
        dot(x, y + j, half + 1, 1, j > 0 ? 'a' : 'w')
      }
    }],
    ['plane', 6, 'sky', (t, s) => {
      const x = 493 + 177 * t, y = 58 + 8 * sin(5 * t)
      for (let i = 0; i < 9; i++) dot(x - 13 - i * 5, y - 4 - i / 2 + sin(i + s * 3), 4, 1, 'w')
      stamp('plane', x, y)
      dot(x + 11, y - 6, 1, 2 + round(8 * jump(s * 9)), 'g')
    }],
    ['comet', 4, 'sky', t => {
      const x = 676 - 172 * t, y = 32 + 56 * t
      for (let i = 0; i < 43; i++) {
        dot(x + i, y - i * .325, 1, i < 9 ? 3 : 1, i < 20 ? 'y' : 'w')
        if (i % 6 === 0) dot(x + i, y - i * .29 + 3 * sin(i + t * 15), 1, 1, 'y')
      }
      sparkle(x, y, 'w')
      dot(x - 1, y - 1, 3, 3, 'w')
    }],
    ['ufo', 8, 'sky', (t, s) => {
      const x = 508 + 61 * ease(t * 4) + 95 * ease(t * 4 - 3)
      const y = 53 + 3 * sin(s * 3)
      const depth = 59 * ease((t - .25) * 8) * ease((.75 - t) * 8)
      beam(x, y, y + depth, 'm')
      for (let i = 0; i < 8; i++) {
        const dy = (i * 23 + 60 - s * 15 % 60) % 60
        if (dy < depth) dot(x + sin(i * 5) * dy * .17, y + dy, 1, 2, 'w')
      }
      saucer(x, y, s)
    }],
    ['alien', 9, 'roof', (t, s) => {
      const y = 79 - 11 * ease(t * 5) * ease((1 - t) * 5)
      ctx.save()
      ctx.beginPath()
      ctx.rect(605, 37, 40, 32)
      ctx.clip()
      stamp('alien', 620, y)
      dot(627, y - 6, 3, 2, 'n')
      dot(629 + sin(8 * s), y - 9, 2, 4, 'l')
      dot(629 + sin(8 * s), y - 10, 3, 2, 'l')
      ctx.restore()
      if (t > .25 && t < .75 && sin(s * 5) > 0) sparkle(638, 52 + sin(s * 3), 'm')
    }],
  ]

  // The short mastheads crop away the lake and part of the hillside. Only
  // schedule visits that fit the visible slice of the panorama.
  const controls = stage.parentElement.querySelector('.scene-controls')
  let meadow, lake, uphill
  const measure = () => {
    const view = stage.parentElement.getBoundingClientRect()
    const art = stage.getBoundingClientRect()
    const scale = ctx.canvas.width / art.width
    const bottom = (view.bottom - art.top) * scale
    const buttons = controls?.getBoundingClientRect()
    const left = buttons ? (buttons.left - art.left) * scale : Infinity
    const top = buttons ? (buttons.top - art.top) * scale : Infinity
    uphill = left < 645 && top < 180
    meadow = bottom >= 179 && (!uphill || top >= 166)
    lake = bottom >= 198 && (view.left - art.left) * scale < 282 && left > 426
  }
  const observer = new ResizeObserver(measure)
  observer.observe(stage)
  observer.observe(stage.parentElement)
  if (controls) observer.observe(controls)
  measure()

  let pool = []
  let active
  let start = 3 + Math.random() * 4
  return seconds => {
    if (seconds < start) return
    if (!active) {
      const fits = ([,,area]) => area === 'sky' || area === 'roof' || (area === 'lake' ? lake : meadow)
      if (!pool.some(fits)) pool = scenes.filter(fits)
      const options = pool.filter(fits)
      active = options[floor(Math.random() * options.length)]
      pool.splice(pool.indexOf(active), 1)
    }
    const [, duration, area, paint] = active
    const elapsed = seconds - start
    if (elapsed >= duration) {
      active = null
      start = seconds + 12 + Math.random() * 16
      return
    }
    ctx.save()
    ctx.globalAlpha = Math.min(1, elapsed * 2, (duration - elapsed) * 2)
    if (area === 'meadow' && uphill) ctx.translate(49, -12)
    paint(elapsed / duration, elapsed)
    ctx.restore()
  }
}
