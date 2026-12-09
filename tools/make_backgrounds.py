"""Theme backgrounds for the Store bundles: one SVG per theme (1000x370, like dist/backgrounds/*.svg), copied for each action key.
usage: from make_backgrounds import write; write('space', ['astronaut','alien','ufo'])"""
import math,os,random
DIST=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist','backgrounds')
def rect(x,y,w,h,fill,rx=0,op=1):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" opacity="{op}"/>'
def circ(x,y,r,fill,op=1,stroke='none',sw=0):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" opacity="{op}" stroke="{stroke}" stroke-width="{sw}"/>'
def ell(x,y,rx,ry,fill,op=1,stroke='none',sw=0):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{fill}" opacity="{op}" stroke="{stroke}" stroke-width="{sw}"/>'
def path(d,fill='none',stroke='none',sw=0,op=1):return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}"/>'
def stars(n,seed,color='#fff7d0',ymax=220,op=.85):
    r=random.Random(seed);return ''.join(circ(r.randint(10,990),r.randint(8,ymax),r.choice([1,1.6,2.3]),color,op) for _ in range(n))
def svg(body):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 370" preserveAspectRatio="xMidYMax slice">{body}</svg>'
def space():
    return svg(rect(0,0,1000,370,'#1f2a55')+rect(0,0,1000,170,'#2a3770')+rect(0,0,1000,70,'#323f80',0,.6)+stars(46,3)
      +circ(790,90,48,'#e2a56b')+ell(790,92,80,14,'none',1,'#f6d9a8',5)+path('M742 74Q790 52 838 76','none','#c4814a',4,.7)+circ(190,70,22,'#cfd8f3')+circ(182,64,5,'#aab6dc')+circ(200,78,4,'#aab6dc')
      +path('M0 300Q200 255 420 295T760 285 1000 300V370H0Z','#8c93ad')+path('M0 330Q250 300 520 326T1000 322V370H0Z','#767d99')
      +ell(180,332,34,9,'#646b87')+ell(640,345,48,11,'#646b87')+ell(860,318,26,7,'#646b87')+circ(430,318,3,'#fff7d0',.7))
THEMES={'space':space}
def _ground(y,c1,c2):return path(f'M0 {y}Q250 {y-35} 500 {y}T1000 {y-4}V370H0Z',c1)+path(f'M0 {y+34}Q300 {y+6} 560 {y+30}T1000 {y+26}V370H0Z',c2)
def circus():
    stripes=''.join(path(f'M{i} 0H{i+60}L{500+(i-470)*.35} 190Z','#f7ead0',op=.55) for i in range(0,1000,120))
    return svg(rect(0,0,1000,370,'#b83f3a')+rect(0,0,1000,60,'#8f2e2e')+stripes+path('M380 0L500 0 620 0 700 250H300Z','#fff3c4',op=.18)+stars(0,1)+''.join(circ(60+i*110,40,7,'#ffd35c') for i in range(9))
      +rect(0,250,1000,120,'#d9b98a')+ell(500,320,360,38,'#c79f6c')+ell(500,320,300,28,'#d9b98a')+path('M470 250h60v26h-60z','#a63a3a')+path('M80 250l30-46 30 46z','#ffd35c')+path('M860 250l30-46 30 46z','#5ec2a0'))
def pirates():
    waves=''.join(path(f'M{x} {y}q25 -14 50 0t50 0','none','#d7f1f8',4,.7) for x,y in [(60,240),(300,262),(560,236),(780,268),(200,300),(640,310),(900,250)])
    return svg(rect(0,0,1000,370,'#9fd6e8')+rect(0,0,1000,110,'#bfe6f0')+circ(840,70,38,'#ffe38a')+rect(0,200,1000,170,'#3f8fb0')+rect(0,200,1000,26,'#58a9c6')+waves
      +path('M600 215q-10 -30 0 -60h80q10 30 0 60z','#6e4a32')+path('M638 160V70','none','#4a3222',5)+path('M640 72L690 150H640Z','#fff3d6','#c9b48a',2)+path('M640 80L596 150H640Z','#f2e1bc','#c9b48a',2)
      +path('M0 300Q80 250 170 290V370H0Z','#e8d29a')+path('M60 288V210','none','#7a5a3a',7)+path('M60 214q-30 -10 -42 8M60 214q26 -18 50 -2M60 214q-8 -26 -34 -26M60 214q14 -26 40 -24','none','#3f8a4a',6))
def heroes():
    b=''.join(rect(x,y,w,370-y,'#3b3f66',3)+''.join(rect(x+10+i*(w//4),y+16+j*26,8,12,'#ffe38a',2,.8) for i in range(3) for j in range(max(1,(370-y-60)//26))) for x,y,w in [(20,230,90),(130,190,110),(260,250,80),(360,170,120),(500,235,90),(610,205,100),(730,255,80),(830,180,130)])
    return svg(rect(0,0,1000,370,'#f6b36b')+rect(0,0,1000,120,'#8d6fb5',0,.6)+rect(0,100,1000,100,'#e98a6a',0,.5)+circ(250,190,60,'#ffe9a8',.9)+b+rect(0,320,1000,50,'#2b2e4c'))
def jungle():
    trees=''.join(path(f'M{x} 370V{h}','none','#6b4a2c',16)+circ(x,h-10,60,'#2f7d3f')+circ(x-40,h+10,44,'#3b9150')+circ(x+42,h+6,46,'#287037') for x,h in [(60,170),(250,140),(470,160),(700,130),(920,170)])
    vines=''.join(path(f'M{x} 0q16 60 0 120t6 90','none','#4a9a3a',5) for x in (140,370,590,820))
    return svg(rect(0,0,1000,370,'#bfe8b0')+rect(0,0,1000,120,'#d9f2c2')+trees+vines+_ground(300,'#4b8a3a','#3d7430')+''.join(circ(100+i*160,330+(i%2)*10,6,c) for i,c in enumerate(['#ff6b8b','#ffd35c','#ff6b8b','#fff','#ffd35c','#ff6b8b'])))
def winter():
    pines=''.join(path(f'M{x} {y}l-34 56h68zM{x} {y+30}l-44 60h88z','#2f6a54')+path(f'M{x-12} {y+22}q12 -8 24 0l-4 -8h-16z','#fff')+rect(x-6,y+88,12,16,'#6b4a2c') for x,y in [(80,210),(240,235),(740,220),(900,205)])
    return svg(rect(0,0,1000,370,'#dcecf7')+rect(0,0,1000,100,'#c3dcee')+path('M0 250L160 170 300 245 470 150 640 250 820 175 1000 240V300H0Z','#aebfd8')+path('M160 170l-22 20h44zM470 150l-26 24h52zM820 175l-20 18h40z','#fff')+_ground(280,'#ffffff','#eaf3fa')+pines+''.join(circ(30+i*83,20+(i*47)%200,3,'#fff',.9) for i in range(12)))
def wizard():
    return svg(rect(0,0,1000,370,'#2a1f4d')+rect(0,0,1000,140,'#3b2b6b')+stars(50,11,'#ffe9a8',200)+circ(820,80,40,'#f6ebc8')+circ(806,70,8,'#e2d6a8')
      +path('M300 300V150h50v-40l25 -40 25 40v40h50V300Z','#4b3a7a')+path('M360 70l15 -40 15 40Z','#7c5cd0')+rect(360,140,30,40,'#ffe38a',12)+rect(320,200,24,34,'#ffe38a',10)+rect(406,200,24,34,'#ffe38a',10)
      +path('M0 300Q300 280 520 296T1000 290V370H0Z','#2f6a54')+path('M0 336Q300 316 560 332T1000 326V370H0Z','#245444')+''.join(circ(80+i*190,326,5,'#ffd35c',.8) for i in range(5)))
def dancefloor():
    tiles=''.join(rect(i*100,250+j*40,100,40,['#ff5fa8','#5fd0ff','#ffd35c','#9d6bff'][(i+j)%4],0,.8) for i in range(10) for j in range(3))
    beams=''.join(path(f'M500 40L{x} 250L{x+90} 250Z',c,op=.22) for x,c in [(120,'#ff5fa8'),(300,'#5fd0ff'),(560,'#ffd35c'),(760,'#9d6bff')])
    ball=circ(500,48,30,'#dfe6f5')+''.join(path(f'M{500-30+i*10} 22V74M{470} {26+i*10}H530','none','#9aa6c4',1) for i in range(1,6))
    return svg(rect(0,0,1000,370,'#1d1642')+rect(0,0,1000,60,'#2a1f5e')+beams+path('M500 0V20','none','#9aa6c4',3)+ball+tiles+''.join(circ(40+i*93,30+(i*57)%170,3,'#fff',.8) for i in range(10)))
def chef():
    bricks=''.join(rect(40+(i%6)*20+j*130,170+(i//6)*22,18,18,'#b5533a',2) for i in range(18) for j in (0,))
    return svg(rect(0,0,1000,370,'#f1e2c4')+rect(0,0,1000,100,'#e4d0a8')+''.join(rect(x,y,70,70,'#fff',6,1)+rect(x+6,y+6,58,58,'#e8f4ff',4) for x,y in [(110,40),(780,40)])
      +''.join(path(f'M{x} 0V50','none','#8a7a5a',3)+path(f'M{x-26} 56a26 22 0 0 1 52 0z','#9aa3a8')+rect(x-30,52,60,8,'#7d868b',3) for x in (320,420,520,620))
      +rect(0,260,1000,110,'#fff5e8')+''.join(rect(i*100,260+(j%2)*55,50,55,'#d9473f',0,.9) for i in range(10) for j in range(2) if (i+j)%2==0)+path('M780 260V150a80 80 0 0 1 160 0V260Z','#a85a3e','#7a3f2c',4)+ell(860,230,40,20,'#ff9d4a',.8))
def silly():
    conf=''.join(rect(30+(i*83)%950,20+(i*61)%230,10,16,['#ff5fa8','#5fd0ff','#ffd35c','#8fdc6a','#9d6bff'][i%5],2,.9) for i in range(36))
    dots=''.join(circ(50+i*100+(j%2)*50,40+j*50,16,'#ffffff',.25) for i in range(10) for j in range(4))
    balloons=''.join(path(f'M{x} 200V260','none','#777',2)+ell(x,170,26,32,c)+path(f'M{x-4} 202h8l-4 8z',c) for x,c in [(120,'#ff5fa8'),(870,'#5fd0ff'),(260,'#ffd35c'),(740,'#8fdc6a')])
    return svg(rect(0,0,1000,370,'#ffe27a')+rect(0,0,1000,170,'#ffc15f',0,.5)+dots+conf+balloons+rect(0,280,1000,90,'#7bc8ff')+''.join(rect(i*100,280,50,90,'#9ad7ff') for i in range(0,10,2)))
THEMES.update({'circus':circus,'pirates':pirates,'heroes':heroes,'jungle':jungle,'winter':winter,'wizard':wizard,'dancefloor':dancefloor,'chef':chef,'silly':silly})

def write(theme,keys):
    os.makedirs(DIST,exist_ok=True)
    for k in keys:
        open(os.path.join(DIST,k+'.svg'),'w').write(THEMES[theme]())
