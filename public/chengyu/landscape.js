// A quiet lakeside scene in two washes. Drawn locally at viewport resolution.
export function paint() {
  const canvas = document.getElementById('landscape')
  const dark = document.documentElement.dataset.theme === 'dark'
  const w = innerWidth, h = innerHeight
  const small = w < 820
  const ratio = Math.min(devicePixelRatio || 1, 2)
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.width = w * ratio
  canvas.height = h * ratio
  ctx.scale(ratio, ratio)
  const ink = dark ? '115,182,163' : '34,100,91'
  const paper = dark ? '20,39,35' : '248,247,239'
  const wash = (opacity, color = ink) => 'rgba(' + color + ',' + opacity + ')'
  let state = 26623
  const rand = () => ((state = Math.imul(state,1664525) + 1013904223 >>> 0) / 4294967296)
  const between = (a,b) => a + rand() * (b-a)
  function stroke(points, alpha, width=1, color=ink) {
    ctx.beginPath()
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y))
    ctx.lineWidth = width
    ctx.strokeStyle = wash(alpha,color)
    ctx.stroke()
  }
  function shape(points,alpha) {
    ctx.beginPath()
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y))
    ctx.closePath()
    ctx.fillStyle = wash(alpha)
    ctx.fill()
  }
  function disk(x,y,r) {
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fillStyle = dark ? '#eee4bd' : '#e58a63'
    ctx.fill()
    ctx.save()
    ctx.clip()
    for (let i=0; i<40; i++) {
      const a = between(.1,1.1)*r
      stroke([[x-r*1.6,y+a],[x+r*1.6,y+a]], .08, between(.2,1.5), paper)
    }
    ctx.restore()
  }
  function bird(x,y,s) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(between(-.36,.25))
    ctx.scale(s,s)
    ctx.fillStyle=wash(.74)
    ctx.beginPath()
    ctx.moveTo(-11,-3)
    ctx.quadraticCurveTo(-3,-3,0,0)
    ctx.quadraticCurveTo(3,-5,10,-5)
    ctx.quadraticCurveTo(3,-3,0,2)
    ctx.quadraticCurveTo(-2,-1,-11,-3)
    ctx.fill()
    ctx.restore()
  }
  function pine(x,y,size,alpha) {
    const tilt = between(-.13,.13)
    stroke([[x,y],[x+tilt*size,y-size]],alpha,size*.035)
    for (let i=0; i<11; i++) {
      const reach = (i+1)/11
      const at = x + tilt*size*(1-reach*.78)
      const sy = y - size*(1-reach*.76)
      const spread = (reach+.28)*size*between(.11,.24)
      shape([[at-spread,sy+spread*.25],[at-spread*.4,sy-spread*.24],
        [at,sy-size*.11],[at+spread*.5,sy-spread*.16],[at+spread,sy+spread*.32],[at,sy+spread*.2]],alpha)
    }
  }
  function pagoda(x,y,s) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(s,s)
    stroke([[0,0],[0,-64]],.75,1.5)
    for (let i=0; i<5; i++) {
      const r=11-i*1.25, u=-i*10
      shape([[-r,u],[-r,u-8],[r,u-8],[r,u]],.72)
      shape([[-r-6,u-11],[-r-3,u-9],[0,u-15],[r+3,u-9],[r+6,u-11],[r+4,u-7],[-r-4,u-7]],.85)
      for(let j=-1; j<2; j++) stroke([[j*r*.59,u-5],[j*r*.59,u-1]],.5,1.5,paper)
    }
    ctx.restore()
  }
  function boat(x,y,s) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(s,s)
    shape([[-38,-6],[-25,-3],[24,-3],[39,-7],[30,-1],[21,1],[-28,1]],.84)
    shape([[-19,-3],[-16,-10],[-13,-12],[3,-12],[8,-4]],.72)
    stroke([[1,-4],[1,-9],[3,-11]],.7,1.1,paper)
    stroke([[15,-3],[17,-13],[21,-16]],.8,3.5)
    stroke([[16,-12],[23,-10]],.86,1.6)
    shape([[14,-17],[19,-21],[24,-17]],.9)
    stroke([[8,-20],[37,4]],.75,1.2)
    for(let i=0; i<9; i++) {
      const l=between(-40,12),a=between(2,11)
      stroke([[l,a],[l+between(9,44),a]],.24,between(.5,1.4))
    }
    ctx.restore()
  }

  // Subdivide the ridgeline to retain a fine irregular edge at every scale.
  function ridge(knots,base,alpha,trees=0) {
    const points = [knots[0]]
    function split([x,y],[u,v],rough) {
      if (u-x<2) {points.push([u,v]);return}
      const m = [(x+u)/2, (y+v)/2 + between(-rough,rough)]
      split([x,y],m,rough*.59)
      split(m,[u,v],rough*.59)
    }
    for (let i=1; i<knots.length; i++) split(knots[i-1],knots[i],(knots[i][0]-knots[i-1][0])*.16)
    const top = Math.min(...knots.map(p=>p[1]))
    const grad = ctx.createLinearGradient(0,top,0,base)
    grad.addColorStop(0,wash(alpha))
    grad.addColorStop(.6,wash(alpha*.6))
    grad.addColorStop(1,wash(trees ? alpha*.5 : 0))
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(points[0][0],base)
    for (const [x,y] of points) ctx.lineTo(x,y)
    ctx.lineTo(points.at(-1)[0],base)
    ctx.fillStyle = grad
    ctx.fill()
    ctx.clip()
    for(const [x,y] of points) {
      if (rand()>.28) continue
      const d = (base-y)*between(.05,.77)
      const l = d*between(.1,.55)
      shape([[x-1,y],[x+between(2,10),y-8],[x+l*.27,y+d*.4],[x+l,y+d]],alpha*between(.05,.27))
    }
    ctx.restore()
    if(trees) for(const [x,y] of points) {
      if (rand()<.18) pine(x,y+2,trees*between(.13,1)*(1.13-x/points.at(-1)[0]),alpha*1.1)
    }
  }

  function shore(right, narrow) {
    ctx.save()
    if(right) {ctx.translate(w,0);ctx.scale(-1,1)}
    const width = narrow ? w*.39 : w/2 - 148
    const height = narrow ? Math.min(230,h*.25) : h*.72
    const base = narrow ? h-30 : h*.81
    ctx.translate(0,base)
    ctx.scale(width/530,height/620)
    if(right) {
      ridge([[0,-424],[53,-411],[118,-481],[174,-435],[203,-351],[244,-330],[272,-286],[310,-311],[333,-302],[416,-132],[530,-20]],-5,.135)
      ridge([[0,-300],[69,-343],[117,-275],[141,-283],[178,-201],[204,-193],[232,-138],[294,-88],[420,-18]],10,.20)
      ridge([[0,-245],[83,-218],[134,-126],[172,-109],[185,-62],[233,-58],[251,-32],[344,-5]],0,.24)
      ridge([[0,-118],[54,-93],[83,-57],[122,-53],[151,-32],[177,-39],[207,-26],[259,-14],[289,0]],0,.47,22)
      pagoda(173,-35,1.15)
      for(let i=0;i<24;i++) pine(between(0,68),-62,between(30,100),between(.38,.66))
    } else {
      ridge([[0,-345],[58,-278],[115,-302],[147,-338],[194,-304],[232,-228],[256,-225],[291,-165],[319,-198],[346,-168],[392,-100],[452,-84],[530,0]],-2,.15)
      ridge([[0,-256],[35,-204],[64,-221],[88,-190],[123,-206],[151,-154],[190,-104],[226,-115],[303,-23],[370,-8]],-5,.23)
      ridge([[0,-195],[52,-160],[68,-116],[111,-109],[160,-66],[178,-40],[230,-24],[285,-14]],-14,.32,18)
      ridge([[0,-67],[38,-59],[63,-34],[114,-19],[159,-17],[203,-4],[242,7]],7,.49,30)
      for (let i=0;i<13;i++) pine(between(2,69),-42,between(42,107),between(.34,.64))
    }
    for(let i=0; i<94; i++) {
      const x=between(-22,480), y=between(-7,140)
      stroke([[x,y],[x+between(6,109),y]],between(.04,.21)*(1-x/550),between(.4,1.5))
    }
    ctx.restore()
  }
  if (!small) {
    const side=w/2-205
    const size=Math.min(side/480,h/800,1.4)
    disk(side*.58,h*.29,34*size)
    shore(false,false)
    shore(true,false)
    bird(w-side*.72,h*.31,size*.93)
    bird(w-side*.72+31*size,h*.31-23*size,size*.66)
    bird(w-side*.72+53*size,h*.31-12*size,size*.57)
    boat(side*.75,h*.856,Math.max(.55,size))
  } else {
    ctx.save()
    const y = h > 750 ? 211 : 176
    const length = Math.min(w*.255, w*.5-86)
    disk(length*.48,y-88,Math.min(17,length*.19))
    ctx.globalAlpha=.92
    for (let side=0;side<2;side++) {
      ctx.save()
      if(side) {ctx.translate(w,0);ctx.scale(-1,1)}
      const l=length
      ridge([[0,y-78],[.19*l,y-62],[.38*l,y-69],[.68*l,y-35],[l+20,y-5]],y+2,.19)
      ridge([[0,y-52],[.26*l,y-35],[.43*l,y-40],[l,y]],y+7,.24)
      ctx.restore()
    }
    bird(w-length*.52,y-86,.57)
    bird(w-length*.52-16,y-96,.4)
    ctx.restore()
    ctx.globalAlpha = h < 730 ? .23 : .64
    shore(false,true)
    shore(true,true)
    if(h>735) boat(w*.33,h-23,.58)
  }
}
