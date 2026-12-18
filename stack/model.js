// Orthographic projection shared by the six floors. x and y run along the
// board edges, z points up. Paint the farthest surfaces first on each floor.
function stackModel(id) {
  const shapes = []
  const project = ([x, y, z]) => [200 + x - y, (x + y) / 2 - 100 - z].join(',')
  function face(color, points) {
    shapes.push(`<polygon fill="${color}" points="${points.map(project).join(' ')}"/>`)
  }
  function top(color, x, y, z, w, d) {
    face(color, [[x,y,z], [x+w,y,z], [x+w,y+d,z], [x,y+d,z]])
  }
  // Distance along the left or right fascia, then height above the deck.
  function panel(side, color, start, end, z, h, depth = 200) {
    const p = (u,v) => side ? [depth,u,v] : [u,depth,v]
    face(color, [p(start,z), p(end,z), p(end,z+h), p(start,z+h)])
  }
  function box(x, y, z, w, d, h, colors) {
    panel(0, colors[1], x, x+w, z, h, y+d)
    panel(1, colors[2], y, y+d, z, h, x+w)
    top(colors[0], x, y, z+h, w, d)
  }
  const graphite = ['#435875','#2c405b','#192c45']
  const steel = ['#d0e5f3','#83a4c4','#55779d']
  const brass = ['#fff5b0','#ffbd56','#db8437']
  const led = '#88ffda'
  const ink = '#13253d'

  // The perimeter bevel, recessed equipment bays and distinct edge lights
  // stay visible even when the board above covers most of the surface.
  function board([surface, lit, shade, rim]) {
    box(5,5,-46,190,190,8,graphite)
    box(0,0,-39,200,200,37,[surface,lit,shade])
    box(0,0,-5,200,200,5,[surface,rim,lit])
    for (const side of [0,1]) {
      panel(side, ink, 0,200,-39,3)
      panel(side, rim, 0,200,-36,2)
      for (const u of [5,190]) {
        panel(side, shade, u,u+5,-24,5)
        panel(side, rim, u,u+4,-22,4)
      }
    }
    if (id === 'apps') return
    top(shade,8,8,0,184,184)
    top(surface,11,11,0,178,178)
    for (const [x,y] of [[16,16],[16,176],[176,16],[176,176]]) {
      top(rim,x,y,0,8,8)
      top(shade,x+2,y+2,0,4,4)
    }
    for (const side of [0,1]) {
      for (const u of [18,127]) {
        panel(side, ink,u,u+56,-30,18)
        panel(side, shade,u+2,u+54,-28,14)
        if (id === 'storage') {
          panel(side, ink,u,u+56,-23,4)
          for (const z of [-27,-18]) panel(side,led,u+5,u+11,z,3)
        } else if (id === 'transport' || id === 'gateways') {
          for (let j=0; j<4; j++) {
            const a = u+4+13*j
            panel(side,ink,a,a+9,-26,10)
            panel(side,j%2 ? led : '#ffcb65',a,a+7,-19,3)
          }
        } else {
          for (let j=u+5; j<u+53; j+=7) panel(side,ink,j,j+4,-27,12)
        }
      }
      panel(side, shade,82,119,-28,14)
      for (let j=0; j<3; j++) {
        const u = 87+j*10
        panel(side,j===2 ? '#ffde8c' : led, u,u+6,-24,6)
      }
    }
  }

  function pine(x, y, size) {
    const levels = [['#489a63','#157158','#174d4c'],['#60bb69','#27925b','#186454'],['#99d76b','#3aaf60','#20775a']]
    box(x-3,y-3,0,6,6,12,['#c59756','#84503e','#593b39'])
    for (let i=0; i<3; i++) {
      const r = Math.round(size*(1-.28*i))
      box(x-r,y-r,9+i*size*1.1,r*2,r*2,size*1.15,levels[i])
    }
  }

  function cottage() {
    // A timber cabin with a gabled roof, like the one in the panorama.
    box(56,58,0,82,74,8,steel)
    box(58,60,8,78,68,48,['#ffda8e','#e4a15c','#b2643c'])
    for (let z=10; z<57; z+=8) {
      panel(0,'#bf7044',58,136,z,2,128)
      panel(1,'#914b36',60,128,z,2,136)
    }
    face('#aa5737',[[136,60,56],[136,128,56],[136,94,88]])
    for (const u of [58,130]) panel(0,'#794137',u,u+6,8,48,128)
    panel(0,'#62362f',86,108,8,35,128)
    panel(0,'#a05634',89,105,8,32,128)
    panel(0,'#ffe990',91,94,22,3,128)
    for (const [side,start] of [[0,66],[0,110],[1,72],[1,101]]) {
      const depth = side ? 136 : 128
      panel(side,'#5e3431',start,start+18,19,24,depth)
      for (const a of [start+2,start+10]) {
        for (const z of [22,32]) panel(side,'var(--window)',a,a+6,z,8,depth)
      }
    }
    box(85,132,0,24,7,5,steel)
    const roof = (y, z) => [y,94-Math.abs(y-94)*.95+z]
    for (const [a,b] of [[50,94],[94,138]]) {
      const [y,z] = roof(a,0), [v,t] = roof(b,0)
      face('#793636', [[50,y,z],[144,y,z],[144,v,t],[50,v,t]])
      face('#823c33', [[144,y,z],[144,v,t],[144,v,t-6],[144,y,z-6]])
      for (let j=a; j<b; j+=11) {
        const [u,h] = roof(j,0), [w,k] = roof(j+10,0)
        face(a===50 ? '#bf4e33':'#f58945', [[50,u,h],[144,u,h],[144,w,k],[50,w,k]])
        for (let i=53+(j%2)*8; i<137; i+=19) {
          face(a===50 ? '#a84a31':'#dc6435', [[i,u,h],[i+2,u,h],[i+2,w,k],[i,w,k]])
        }
      }
    }
    panel(0,'#813b30',50,144,46,6,138)
    box(50,91,92,94,6,4,['#ffb455','#e36b37','#ae4c35'])
    box(68,79,80,13,13,25,graphite)
    box(66,77,105,17,17,5,steel)
    top(ink,69,80,110,11,11)
    for (const [x,y,z,s] of [[72,84,116,6],[70,86,126,8],[67,93,138,10]]) {
      box(x,y,z,s,s,s,['var(--smoke-top)','var(--smoke)','var(--smoke)'])
    }
  }

  function meadow() {
    board(['var(--grass)','#945f43','#72483f','#91d96b'])
    for (const side of [0,1]) {
      for (let i=0; i<200; i+=8) {
        panel(side,side ? '#3c9356':'#59b955',i,i+8,-7-i%7,9)
        panel(side,i%3 ? '#bd8151':'#5b403b',i,i+5,-19-i%11,5)
      }
    }
    for (let i=0; i<55; i++) {
      top(i%2 ? 'var(--grass-light)' : 'var(--grass-shade)',(i*53)%191,(i*71)%193,0,7,5)
    }
    for (let i=0; i<10; i++) {
      const x = [28,30,24,21,26,33,39,43,41,38][i]
      top('#e6cf83',x-5,i*20,0,35,20)
      top('#3e9cc9',x-2,i*20,0,28,20)
      top('#62dbe4',x+2,i*20+4,0,20,11)
      top('#c2faff',x+3,i*20+6,0,9,3)
    }
    panel(0,'#58c2dc',36,64,-39,39)
    for (const x of [38,45,54,59]) panel(0,'#adf4f0',x,x+3,-32+x%8,34)
    for (const [x,y,s] of [[17,42,10],[68,26,14],[116,21,16],[152,34,18],[174,62,13],[24,113,12],[16,140,10]]) {
      pine(x,y,s)
    }
    top('#92ab55',54,71,0,100,69)
    top('#eed68a',88,128,0,18,38)
    top('#eed68a',88,149,0,112,17)
    for (let x=90; x<196; x+=12) top('#d6aa62',x,154+x%5,0,7,5)
    cottage()
    pine(67,152,12)
    pine(176,103,15)
    pine(169,180,11)
    for (const [x,y] of [[86,184],[113,175],[122,182],[152,141],[182,132],[17,170]]) {
      box(x,y,0,3,3,4,['#fff','#2b884c','#246140'])
      top(x%2 ? '#fff9da':'#ffe158',x-1,y-1,5,5,5)
    }
    // Terminal sign at the bend in the path.
    box(133,171,0,5,5,18,graphite)
    box(118,171,13,35,5,23,graphite)
    panel(0,ink,120,151,15,19,176)
    for (const [x,z] of [[124,28],[127,25],[130,22],[127,19],[124,16]]) panel(0,led,x,x+3,z+2,3,176)
    panel(0,led,136,146,18,3,176)
  }

  function server(x,y) {
    box(x,y,0,38,38,43,steel)
    top('#4b6c90',x+4,y+4,43,30,30)
    for (const side of [0,1]) {
      const a = side ? y : x, edge = (side ? x : y)+38
      for (let z=6; z<43; z+=12) {
        panel(side,ink,a+3,a+35,z,8,edge)
        panel(side,led,a+6,a+10,z+2,4,edge)
      }
    }
  }

  function disk(x,y) {
    function circle(z, radius) {
      return Array.from({length:16}, (_,i) => {
        const a = i*Math.PI/8
        return [x+Math.round(radius*Math.cos(a)),y+Math.round(radius*Math.sin(a)),z]
      })
    }
    for (let z=0; z<36; z+=12) {
      const low = circle(z,30), high = circle(z+11,30)
      for (let i=0; i<16; i++) {
        const j=(i+1)%16
        face(i<2 ? '#1d508f': i<5 ? '#499de2':'#295eac',[low[i],low[j],high[j],high[i]])
      }
      face('#aedffc',high)
      face('#659fdf',circle(z+11,25))
    }
  }

  function hardware() {
    const colors = {
      gateways: ['#f2be68','#da8641','#ad5432','#ffdc87'],
      compute: ['#b49ff3','#8562cc','#5b47a4','#d7bcff'],
      transport: ['#64dfcf','#1baba8','#14747f','#a0fcde'],
      storage: ['#86c0fc','#498ae6','#355db5','#b1deff'],
      systems: ['#8eabc9','#526f99','#344972','#afc9df'],
    }[id]
    board(colors)
    for (const u of [45,71,100,129,155]) {
      for (const [x,y,w,d] of [[u,22,3,156],[22,u,156,3]]) {
        top(colors[1],x,y,0,w,d)
        top(colors[3],x,y,0,6,6)
        top(colors[3],x+w-5,y+d-5,0,6,6)
      }
    }
    if (id === 'gateways') {
      face(graphite[1], [[49,136,20],[136,49,20],[148,61,20],[61,148,20]])
      face(ink, [[61,148,20],[148,61,20],[148,61,7],[61,148,7]])
      face(led, [[61,148,16],[148,61,16],[148,61,12],[61,148,12]])
      server(123,36)
      server(36,123)
      for (let i=0; i<4; i++) box(112+i*12,111+i*12,0,8,8,9,brass)
    } else if (id === 'compute') {
      for (let i=56; i<150; i+=12) {
        box(i,37,2,6,126,7,brass)
        box(37,i,2,126,6,7,brass)
      }
      box(48,48,0,104,104,23,graphite)
      box(58,58,23,84,84,6,steel)
      box(66,66,29,68,68,7,['#7960c4','#684aa8','#4a3e8b'])
      for (const x of [75,102]) for (const y of [75,102]) top('#c6b7ff',x,y,36,23,23)
    } else if (id === 'transport') {
      for (const a of [52,100,148]) {
        box(a-10,22,0,20,156,6,graphite)
        top(led,a-3,26,6,6,148)
        for (const u of [47,108]) box(a-12,u+a%29,6,24,24,22,a===100 ? brass : steel)
      }
    } else if (id === 'storage') {
      for (const [x,y] of [[126,57],[57,126],[134,134]]) disk(x,y)
    } else {
      server(108,42)
      server(48,102)
      box(104,104,0,62,62,17,graphite)
      for (let i=108; i<165; i+=8) box(i,105,17,4,58,12,steel)
    }
  }

  if (id === 'apps') meadow()
  else hardware()
  return `<svg class="floor" aria-hidden="true" viewBox="-12 -168 424 340" preserveAspectRatio="none">
    <g>${shapes.join('')}</g>
  </svg>`
}
