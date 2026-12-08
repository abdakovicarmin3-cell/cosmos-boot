import json, math, random
random.seed(11)
C='#38d6ff'; A='#ffb347'
def ring(cx,cy,r,w,dash,cls,op):
    return f'<circle class="{cls}" cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{C}" stroke-width="{w}" stroke-dasharray="{dash}" opacity="{op}"/>'
def ticks(cx,cy,r,n,l,op):
    d=''.join(f'M{cx+r*math.cos(a):.1f} {cy+r*math.sin(a):.1f}L{cx+(r+l)*math.cos(a):.1f} {cy+(r+l)*math.sin(a):.1f}' for a in [2*math.pi*i/n for i in range(n)])
    return f'<path d="{d}" stroke="{C}" stroke-width="1.5" opacity="{op}"/>'
def cluster(cx,cy,s,pre):
    g=[f'<g transform="translate({cx} {cy}) scale({s})">']
    g.append(f'<circle r="300" fill="url(#glow)"/>')
    g.append(ring(0,0,260,1,'4 10',f'{pre}a',0.35))
    g.append(ticks(0,0,232,72,10,0.4))
    g.append(ring(0,0,210,6,'120 40 30 40',f'{pre}b',0.55))
    g.append(ring(0,0,175,2,'300 60',f'{pre}c',0.5))
    g.append(ring(0,0,140,12,'3 6',f'{pre}d',0.35))
    g.append(ring(0,0,100,2,'60 20 10 20',f'{pre}e',0.7))
    g.append(f'<g class="{pre}sweep"><circle r="170" fill="none"/><path d="M0 0L170 0A170 170 0 0 0 147 -85Z" fill="url(#sweep)" opacity="0.5"/></g>')
    g.append(f'<circle r="46" fill="none" stroke="{C}" stroke-width="3" opacity="0.8"/><circle class="core" r="22" fill="{C}" opacity="0.35"/>')
    g.append(f'<g class="{pre}f"><circle r="120" fill="none"/><path d="M-120 0A120 120 0 0 1 120 0" fill="none" stroke="{A}" stroke-width="3" stroke-dasharray="40 200" opacity="0.6"/></g>')
    g.append('</g>'); return ''.join(g)
rows=[]
y=0
for i in range(14):
    w=random.randint(60,220)
    rows.append(f'<rect x="0" y="{y}" width="{w}" height="4" fill="{C}" opacity="{random.choice([0.25,0.35,0.5])}"/><rect x="{w+10}" y="{y}" width="{random.randint(20,70)}" height="4" fill="{A if i%5==0 else C}" opacity="0.3"/>')
    y+=14
data=f'<g class="data">{"".join(rows)}{"".join(r.replace(f"y=\"", "y=\"1").replace("y=\"1", "y=\"" ) for r in [])}</g>'
grid=('<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#38d6ff" stroke-width="0.6" opacity="0.12"/></pattern>')
style=('@keyframes spin{to{transform:rotate(360deg)}}@keyframes rspin{to{transform:rotate(-360deg)}}'
 '@keyframes breathe{50%{opacity:0.15}}@keyframes scroll{from{transform:translateY(0)}to{transform:translateY(-98px)}}'
 '.xa,.xb,.xc,.xd,.xe,.xf,.xsweep,.ya,.yb,.yc,.yd,.ye,.yf,.ysweep{transform-box:fill-box;transform-origin:center}'
 '.xa{animation:spin 90s linear infinite}.xb{animation:rspin 40s linear infinite}.xc{animation:spin 28s linear infinite}'
 '.xd{animation:rspin 60s linear infinite}.xe{animation:spin 18s linear infinite}.xf{animation:rspin 24s linear infinite}.xsweep{animation:spin 8s linear infinite}'
 '.ya{animation:rspin 80s linear infinite}.yb{animation:spin 50s linear infinite}.yc{animation:rspin 30s linear infinite}'
 '.yd{animation:spin 70s linear infinite}.ye{animation:rspin 20s linear infinite}.yf{animation:spin 26s linear infinite}.ysweep{animation:spin 10s linear infinite}'
 '.core{animation:breathe 6s ease-in-out infinite}.data{animation:scroll 12s linear infinite}')
svg=('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">'
 '<defs>'+grid+
 '<radialGradient id="glow"><stop offset="0" stop-color="#38d6ff" stop-opacity="0.18"/><stop offset="1" stop-color="#38d6ff" stop-opacity="0"/></radialGradient>'
 '<radialGradient id="bg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#071a28"/><stop offset="1" stop-color="#02060a"/></radialGradient>'
 '<linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#38d6ff" stop-opacity="0"/><stop offset="1" stop-color="#38d6ff" stop-opacity="0.6"/></linearGradient>'
 '</defs><style>'+style+'</style>'
 '<rect width="1600" height="1000" fill="url(#bg)"/><rect width="1600" height="1000" fill="url(#grid)"/>'
 '<svg viewBox="0 0 600 600" width="100%" height="100%" preserveAspectRatio="xMaxYMin meet">'+cluster(420,180,0.9,'x')+'</svg>'
 '<svg viewBox="0 0 600 600" width="100%" height="100%" preserveAspectRatio="xMinYMax meet">'+cluster(90,500,0.6,'y')+'</svg>'
 '<svg viewBox="0 0 600 400" width="100%" height="100%" preserveAspectRatio="xMinYMin meet"><svg x="30" y="40" width="260" height="110" viewBox="0 0 260 110" overflow="hidden">'+data+'</svg>'
 '<path d="M20 20H120M20 20V60" stroke="#38d6ff" stroke-width="2" opacity="0.5" fill="none"/></svg>'
 '<svg viewBox="0 0 600 400" width="100%" height="100%" preserveAspectRatio="xMaxYMax meet"><path d="M580 380H480M580 380V340" stroke="#38d6ff" stroke-width="2" opacity="0.5" fill="none"/></svg>'
 '</svg>')
print(len(svg))
open('hud.json','w').write(json.dumps(svg))
