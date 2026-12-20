// Representative locations south of the equator in IANA zone.tab (2026a),
// including aliases that browsers may return. No location permission is needed.
const southernZones = new Set(`
Africa/Blantyre Africa/Brazzaville Africa/Bujumbura Africa/Dar_es_Salaam Africa/Gaborone Africa/Harare
Africa/Johannesburg Africa/Kigali Africa/Kinshasa Africa/Luanda Africa/Lubumbashi Africa/Lusaka
Africa/Maputo Africa/Maseru Africa/Mbabane Africa/Nairobi Africa/Windhoek
America/Araguaina America/Asuncion America/Bahia America/Belem America/Buenos_Aires America/Campo_Grande
America/Catamarca America/Cordoba America/Coyhaique America/Cuiaba America/Eirunepe America/Fortaleza
America/Guayaquil America/Jujuy America/La_Paz America/Lima America/Maceio America/Manaus America/Mendoza
America/Montevideo America/Noronha America/Porto_Acre America/Porto_Velho America/Punta_Arenas
America/Recife America/Rio_Branco America/Rosario America/Santarem America/Santiago America/Sao_Paulo
Asia/Dili Asia/Jakarta Asia/Jayapura Asia/Makassar Asia/Pontianak Asia/Ujung_Pandang
Atlantic/South_Georgia Atlantic/St_Helena Atlantic/Stanley
Indian/Antananarivo Indian/Chagos Indian/Christmas Indian/Cocos Indian/Comoro Indian/Kerguelen
Indian/Mahe Indian/Mauritius Indian/Mayotte Indian/Reunion
Pacific/Apia Pacific/Auckland Pacific/Bougainville Pacific/Chatham Pacific/Easter Pacific/Efate
Pacific/Enderbury Pacific/Fakaofo Pacific/Fiji Pacific/Funafuti Pacific/Galapagos Pacific/Gambier
Pacific/Guadalcanal Pacific/Kanton Pacific/Marquesas Pacific/Nauru Pacific/Niue Pacific/Norfolk
Pacific/Noumea Pacific/Pago_Pago Pacific/Pitcairn Pacific/Port_Moresby Pacific/Rarotonga Pacific/Samoa
Pacific/Tahiti Pacific/Tongatapu Pacific/Wallis
NZ NZ-CHAT US/Samoa
`.trim().split(/\s+/))

function currentSeason(now, zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const south = /^(Australia|Antarctica|America\/Argentina|Brazil|Chile)\//.test(zone) || southernZones.has(zone)
  const month = (now.getMonth() + (south ? 6 : 0)) % 12
  return ['winter', 'spring', 'summer', 'autumn'][Math.floor((month + 1) % 12 / 3)]
}

// Paint the fixed landscape once per season and light change. All coordinates
// here are in the original 960 × 208 panorama, before CSS scales the pixels.
function seasonalGround(atlas, season, night) {
  const canvas = document.createElement('canvas')
  canvas.width = atlas.naturalWidth
  canvas.height = atlas.naturalHeight / 4
  const pen = canvas.getContext('2d')
  pen.drawImage(atlas, 0, -3 * canvas.height)
  if (season === 'summer') return canvas

  // Keep the same branch shapes and speckles when the visitor changes theme.
  let seed = 1729
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const pixel = (x, y, w, h, color) => {
    pen.fillStyle = color
    pen.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const winter = season === 'winter'
  const spring = season === 'spring'
  if (!spring) recolorGround(pen, winter, night)
  if (winter) {
    const [shade, snow, light] = night
      ? ['#354d86', '#6786bd', '#a9c9ee'] : ['#86b7da', '#dbf0fc', '#fffefa']
    // Snow follows both pitches of the roof, leaving the chimney and windows clear.
    for (let i = 0; i < 38; i++) {
      const shift = Math.round(i * .81)
      const x = 621 + shift
      const y = 68 + i
      const tone = i < 4 ? light : i > 33 ? shade : snow
      if (i < 17) {
        pixel(x, y, 657 - x, 1, tone)
        pixel(671, y, x + 51 - 671, 1, tone)
      } else {
        pixel(x, y, 51, 1, tone)
      }
      pixel(619 - shift, y, 4, 1, light)
      pixel(x - 1, y, 3, 1, light)
      if (i > 18 && i < 34) pixel(x + random() * 37, y, 3 + Math.floor(random() * 8), 1, light)
    }
    pixel(656, 54, 15, 3, snow)
    pixel(658, 53, 11, 2, light)
    for (let x = 650; x < 701; x += 3) {
      pixel(x, 104, 3, 1 + Math.floor(random() * 3), snow)
      if (random() < .4) pixel(x, 106, 1, 2 + Math.floor(random() * 4), light)
    }
    return canvas
  }

  const blossom = night
    ? ['#492f60', '#754372', '#a86693', '#d68fb0', '#ffc4cf']
    : ['#a84369', '#da6281', '#f788a1', '#ffb7c4', '#ffebdf']
  const maple = night
    ? ['#552341', '#933b42', '#bf5739', '#e78949', '#ffbd66']
    : ['#8c3022', '#c74322', '#ef6620', '#ff9735', '#ffcf4d']
  const gold = night
    ? ['#53304a', '#8c4141', '#b97538', '#dc9a45', '#ffdf89']
    : ['#994021', '#cd6322', '#ef9224', '#ffc337', '#fff194']
  function tree(x, base, radius, colors) {
    const crown = base - radius * 1.8
    const bark = night ? '#201831' : '#55303b'
    for (let y = base; y > crown; y--) {
      const drift = 2 * Math.sin((base - y) / 8)
      pixel(x + drift - 2, y, 5, 1, bark)
      pixel(x + drift - 1, y, 1, 1, night ? '#54344c' : '#aa5642')
      const branch = base - y - radius * .65
      if (branch > 0) {
        pixel(x - branch * .72, y, 3, 1, bark)
        pixel(x + branch * .85, y - 5, 3, 1, bark)
      }
    }
    // Paint overlapping, stepped sprays from the shaded lower boughs upward.
    const sprays = [[0,.39,.56],[-.62,.27,.47],[.65,.15,.5],[-.3,-.02,.57],
      [.24,-.14,.61],[-.78,-.12,.28],[.86,-.24,.34],[-.45,-.5,.41],[.06,-.62,.47]]
    for (const [dx, dy, size] of sprays) {
      const cx = x + dx * radius, cy = crown + dy * radius, r = radius * size
      for (let j = -Math.floor(r); j <= r; j += 2) {
        const half = Math.sqrt(r * r - j * j) * 1.15
        for (let i = -half - random() * 2; i < half + 1; i += 2) {
          const tone = Math.floor(1.9 - (j + i * .35) / r * 1.8 + random() * 1.6)
          pixel(cx + i, cy + j, 2, 2, colors[Math.max(0, Math.min(4, tone))])
          if (random() < .23) pixel(cx + i - 1, cy + j - 1, 1, 1, colors[4])
        }
      }
    }
  }
  for (const [x, base, radius] of [[107,169,28],[174,188,17],[560,149,22],[736,127,27],[789,169,21],[878,183,32]]) {
    tree(x, base, radius, spring ? blossom : x === 560 || x === 789 ? gold : maple)
  }
  return canvas
}

// Match the atlas's indexed shades so that snow sits on the needles and
// pasture while the cabin, log fence and mountain silhouettes keep their detail.
function recolorGround(pen, winter, night) {
  const { width, height } = pen.canvas
  let frame
  try {
    frame = pen.getImageData(0, 0, width, height)
  } catch {
    // Browsers may disallow reading pixels when opening index.html via file://.
    return
  }
  const needles = night
    ? [0x0a1c3b,0x0a1f3b,0x0a1f39,0x0b2141,0x0c2244,0x0c2744,0x0c2742,0x0c2949,0x0e2a4b,0x0e2a48]
    : [0x103f4d,0x105258,0x155760,0x167064,0x207469]
  const pines = night
    ? [0x0d2246,0x0d2246,0x0d2246,0x1c385f,0x325688,0x325688,0x325688,0x668aca,0x94b9e2,0x94b9e2]
    : [0x164563,0x397392,0x78aac7,0xc1e2f6,0xf5fbff]
  const fields = winter
    ? (night ? [0x172e54,0x254573,0x396195,0x4f71ad,0x7699cb,0x9ebfe4] : [0x295875,0x5084a9,0x8cbad9,0xb8dbef,0xd9eff8,0xfcffff])
    : (night ? [0x241e39,0x3b2640,0x5a3040,0x7e4443,0xa25a3e,0xbd8042] : [0x633537,0x8b4329,0xb76329,0xd88025,0xecac38,0xffce51])
  const pixels = frame.data
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue
    const color = pixels[i] << 16 | pixels[i + 1] << 8 | pixels[i + 2]
    const needle = needles.indexOf(color)
    let paint
    if (needle >= 0) {
      if (!winter) continue
      paint = pines[needle]
    } else {
      const y = Math.floor(i / 4 / width)
      if (y < 116) continue
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2]
      const grass = night ? g >= r + 6 && b < g + 24 && b < 89 : g > r && b < 109
      if (!grass) continue
      const value = night ? (g - 33) / 7 : (g - 76) / 27
      paint = fields[Math.max(0, Math.min(5, Math.floor(value)))]
    }
    pixels[i] = paint >> 16
    pixels[i + 1] = paint >> 8 & 255
    pixels[i + 2] = paint & 255
  }
  pen.putImageData(frame, 0, 0)
}
