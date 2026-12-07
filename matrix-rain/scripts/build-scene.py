import random, json
random.seed(7)
W,H=1600,1000
chars="ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ012345789Z:=*+"
chars=chars.replace('<','').replace('>','')
cols=[];css=[]
n=0
x=10
while x<W:
    far = random.random()<0.45
    size = 16 if far else 24
    op = 0.45 if far else 0.9
    L = random.randint(14,30)
    glyphs=''.join(f'<tspan x="0" dy="{size+2}">{random.choice(chars)}</tspan>' for _ in range(L-1))
    head=f'<tspan x="0" dy="{size+2}" fill="#d8ffe0">{random.choice(chars)}</tspan>'
    span=(size+2)*L
    dur=round(random.uniform(5,10) if not far else random.uniform(9,16),1)
    delay=-round(random.uniform(0,dur),1)
    cols.append(f'<g class="c c{n}" transform="translate({x} {random.randint(-span//2, H-span//2)})"><text transform="scale(-1,1)" font-size="{size}" fill="url(#t)" opacity="{op}">{glyphs}{head}</text></g>')
    css.append(f'.c{n}{{--s:-{span}px;animation-duration:{dur}s;animation-delay:{delay}s}}')
    n+=1
    x+= (size+4) + random.randint(0,8)
style=(".c{animation-name:fall;animation-timing-function:linear;animation-iteration-count:infinite}"
 "@keyframes fall{from{transform:translate(var(--x),var(--s))}to{transform:translate(var(--x),1040px)}}")
# per-column x via var
cols2=[];css2=[]
for i,(c,s) in enumerate(zip(cols,css)):
    xv=c.split('translate(')[1].split(' ')[0]
    css2.append(s.replace('{--s','{--x:%spx;--s'%xv))
svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">'
 '<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00ff41" stop-opacity="0"/><stop offset="0.7" stop-color="#00ff41" stop-opacity="0.75"/><stop offset="1" stop-color="#9dffb4"/></linearGradient></defs>'
 f'<style>text{{font-family:monospace;font-weight:700}}{style}{"".join(css2)}</style>'
 f'<rect width="{W}" height="{H}" fill="#000000"/>'+''.join(cols)+'</svg>')
print(len(svg), n)
open('scene.json','w').write(json.dumps(svg))
