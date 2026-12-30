# third part of map.py: danger zones, places, people, words, legend
def zone(x,s,r,col,rx=None,rot=0):
    r_=r*k; rx_=(rx or r)*k; n=int(max(r_,rx_)*2+40*SS)
    im=Image.new('RGBA',(n,n),(0,0,0,0)); q=ImageDraw.Draw(im); c=n/2
    q.ellipse((c-rx_,c-r_,c+rx_,c+r_),fill=col+(70,))
    h=Image.new('L',(n,n),0); hd_=ImageDraw.Draw(h)
    for u in range(-n,n*2,int(13*SS)): hd_.line((u,0,u-n,n),fill=120,width=int(3*SS))
    m=Image.new('L',(n,n),0); ImageDraw.Draw(m).ellipse((c-rx_,c-r_,c+rx_,c+r_),fill=255)
    im.paste(Image.new('RGBA',(n,n),col+(150,)),(0,0),ImageChops.multiply(h,m)) if False else im.alpha_composite(Image.composite(Image.new('RGBA',(n,n),col+(110,)),Image.new('RGBA',(n,n),(0,0,0,0)),ImageChops.multiply(h,m)))
    q=ImageDraw.Draw(im); q.ellipse((c-rx_,c-r_,c+rx_,c+r_),outline=col+(255,),width=int(3.5*SS))
    im=im.rotate(rot,Image.BICUBIC)
    S.paste(im,(int(X(x)-n/2),int(Y(s)-n/2)),im)
RED=(206,38,24); VIO=(112,52,160)
zone(208,60,42,RED); zone(0,-120,26,RED)
zone(150,-110,20,VIO,70,-38); zone(8,262,30,VIO,46); zone(-214,-140,27,VIO); zone(-150,195,17,VIO,60,-20)
d=ImageDraw.Draw(S,'RGBA')
INK=(24,18,14); PAPER=(255,247,230)
def words(x,y,t,f,fill=PAPER,anchor='lm',st_=None,edge_=INK):
    d.text((x,y),t,font=f,fill=fill,anchor=anchor,stroke_width=int((st_ or 5)*SS),stroke_fill=edge_)
def pic(kind,cx,cy,r,ring):
    d.ellipse((cx-r-4*SS,cy-r-4*SS,cx+r+4*SS,cy+r+4*SS),fill=INK+(255,)); d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=ring+(255,)); q=r*0.62; w=int(4*SS); c=(255,255,255,255)
    if kind=='drop':
        d.polygon([(cx,cy-q*1.15),(cx-q*0.72,cy+q*0.25),(cx+q*0.72,cy+q*0.25)],fill=c); d.ellipse((cx-q*0.75,cy-q*0.35,cx+q*0.75,cy+q*1.05),fill=c)
    elif kind=='bell':
        d.pieslice((cx-q*0.72,cy-q*0.95,cx+q*0.72,cy+q*0.55),180,360,fill=c); d.polygon([(cx-q*0.72,cy-q*0.2),(cx+q*0.72,cy-q*0.2),(cx+q*1.0,cy+q*0.55),(cx-q*1.0,cy+q*0.55)],fill=c); d.ellipse((cx-q*0.24,cy+q*0.5,cx+q*0.24,cy+q*0.98),fill=c)
    elif kind=='stick':
        for u in (-0.55,0,0.55): d.rounded_rectangle((cx+q*(u-0.23),cy-q*0.4,cx+q*(u+0.23),cy+q*1.0),radius=int(3*SS),fill=c)
        d.arc((cx-q*0.1,cy-q*1.15,cx+q*0.9,cy-q*0.1),180,330,fill=c,width=w); d.ellipse((cx+q*0.6,cy-q*1.05,cx+q*1.0,cy-q*0.65),fill=(255,214,70,255))
    elif kind=='cross':
        d.rectangle((cx-q*0.28,cy-q*0.95,cx+q*0.28,cy+q*0.95),fill=c); d.rectangle((cx-q*0.95,cy-q*0.28,cx+q*0.95,cy+q*0.28),fill=c)
    elif kind=='tool':
        d.line((cx-q*0.7,cy+q*0.75,cx+q*0.35,cy-q*0.3),fill=c,width=int(7*SS)); d.arc((cx-q*0.05,cy-q*1.05,cx+q*1.0,cy+0*q),110,-20+360,fill=c,width=int(7*SS))
    elif kind=='house':
        d.polygon([(cx,cy-q*1.05),(cx-q*1.05,cy-q*0.05),(cx+q*1.05,cy-q*0.05)],fill=c); d.rectangle((cx-q*0.72,cy-q*0.1,cx+q*0.72,cy+q*0.85),fill=c); d.rectangle((cx-q*0.2,cy+q*0.2,cx+q*0.2,cy+q*0.85),fill=ring+(255,))
    elif kind=='mast':
        d.line((cx,cy-q*0.5,cx-q*0.6,cy+q),fill=c,width=w); d.line((cx,cy-q*0.5,cx+q*0.6,cy+q),fill=c,width=w); d.line((cx-q*0.35,cy+q*0.4,cx+q*0.35,cy+q*0.4),fill=c,width=w)
        for e in (0.45,0.95): d.arc((cx-q*e,cy-q*0.5-q*e,cx+q*e,cy-q*0.5+q*e),-50,50,fill=c,width=w); d.arc((cx-q*e,cy-q*0.5-q*e,cx+q*e,cy-q*0.5+q*e),130,230,fill=c,width=w)
    elif kind=='skull':
        d.ellipse((cx-q*0.85,cy-q*0.95,cx+q*0.85,cy+q*0.55),fill=c); d.rectangle((cx-q*0.45,cy+q*0.3,cx+q*0.45,cy+q*0.95),fill=c)
        for u in (-0.38,0.38): d.ellipse((cx+q*(u-0.24),cy-q*0.4,cx+q*(u+0.24),cy+q*0.1),fill=ring+(255,))
        d.line((cx,cy+q*0.55,cx,cy+q*0.95),fill=ring+(255,),width=int(3*SS))
    elif kind=='aim':
        d.ellipse((cx-q*0.7,cy-q*0.7,cx+q*0.7,cy+q*0.7),outline=c,width=w)
        for a_,b_ in ((0,-1),(0,1),(1,0),(-1,0)): d.line((cx+a_*q*0.35,cy+b_*q*0.35,cx+a_*q*1.1,cy+b_*q*1.1),fill=c,width=w)
    elif kind=='man':
        d.ellipse((cx-q*0.36,cy-q*1.05,cx+q*0.36,cy-q*0.33),fill=c); d.rounded_rectangle((cx-q*0.62,cy-q*0.22,cx+q*0.62,cy+q*1.0),radius=int(9*SS),fill=c)
    elif kind=='gate':
        for u in (-0.85,-0.3,0.3,0.85): d.line((cx+q*u,cy-q*0.8,cx+q*u,cy+q*0.9),fill=c,width=w)
        d.line((cx-q*1.05,cy-q*0.45,cx+q*1.05,cy-q*0.45),fill=c,width=w); d.line((cx-q*1.05,cy+q*0.5,cx+q*1.05,cy+q*0.5),fill=c,width=w)
    elif kind=='bone':
        for u in (-0.7,-0.23,0.23,0.7): d.arc((cx+q*u-q*0.5,cy-q*0.9,cx+q*u+q*0.3,cy+q*0.9),-80,80,fill=c,width=w)
        d.line((cx-q*1.05,cy-q*0.85,cx+q*1.05,cy-q*0.85),fill=c,width=w)
BLU=(36,96,150); GRN=(46,120,70); ORA=(198,104,20); GRY=(84,80,84)
# kind, x, s, ring colour, name, second line, where the words stand (dx, dy in px of the finished map, anchor)
PL=[('house',0,-474,GRN,'START: last safe yard','',44,0,'lm'),
 ('drop',-120,-330,ORA,'Oil pumps','petrol, very loud',-42,52,'mm'),
 ('tool',24,-300,GRN,"Dusty's garage",'repair, save',44,34,'lm'),
 ('cross',176,-240,BLU,'Crashed plane','antidote',-30,72,'mm'),
 ('house',-26,-212,GRY,'Caravan','',-44,0,'rm'),
 ('stick',-214,-140,VIO,'Old mine','dynamite',0,76,'mm'),
 ('bone',112,-160,GRY,'Giant bones','',-6,-52,'mm'),
 ('aim',0,-120,RED,'Raider roadblock','',-50,30,'rm'),
 ('skull',150,-110,VIO,'The long jam','cars, sleepers, petrol',46,22,'lm'),
 ('bell',-196,34,BLU,'The ship','the bell, save',0,-88,'mm'),
 ('aim',208,60,RED,'Raider camp','their petrol, guns',0,72,'mm'),
 ('drop',30,150,ORA,'Petrol station','',44,-26,'lm'),
 ('house',-86,196,GRN,'Farm','medicine, wheel',-2,74,'mm'),
 ('mast',230,236,BLU,'Radio mast','listen, see far',-14,-78,'mm'),
 ('skull',8,262,VIO,'Redfield','town, gun safe',52,0,'lm'),
 ('gate',-20,338,ORA,'THE GATE','to the forest',52,2,'lm')]
R0=27*SS
for kind,x,s,ring,name,sub,dx,dy,an in PL:
    cx,cy=X(x),Y(s); pic(kind,cx,cy,R0,ring)
    tx,ty=cx+dx*SS,cy+dy*SS; big=B(40) if name in('THE GATE','START: last safe yard') else B(34)
    if sub: words(tx,ty-17*SS,name,big,anchor=an); words(tx,ty+19*SS,sub,T(28),fill=(255,226,160),anchor=an)
    else: words(tx,ty,name,big,anchor=an)
# people
YEL=(232,178,20)
for x,s,name,dx,dy,an in ((14,-238,'Walker with|the bandage',36,0,'lm'),(-92,-46,'Trader, cart stuck in the river',-34,48,'mm'),(196,-28,'Hurt raider',-40,-4,'rm')):
    cx,cy=X(x),Y(s); pic('man',cx,cy,21*SS,YEL); 
    for n_,t_ in enumerate(name.split('|')): words(cx+dx*SS,cy+(dy+(n_-0.5*name.count('|'))*34)*SS,t_,B(29),fill=(255,232,120),anchor=an)
# names of the ways
def along(t,x,s,rot,f,fill):
    w,h_=d.textbbox((0,0),t,font=f)[2:]; n=int(w+30*SS); im=Image.new('RGBA',(n,int(h_*2)),(0,0,0,0)); ImageDraw.Draw(im).text((n/2,h_),t,font=f,fill=fill,anchor='mm',stroke_width=int(4*SS),stroke_fill=INK)
    im=im.rotate(rot,Image.BICUBIC,expand=True); S.paste(im,(int(X(x)-im.width/2),int(Y(s)-im.height/2)),im)
along('DEAD MOTORWAY',250,-306,-68,B(27),(255,255,255)); along('DEAD MOTORWAY',-244,214,-19,B(27),(255,255,255)); along('dry river: radio is silent',-238,-20,5,B(25),(196,222,240))
along('main road',-17,-396,87,B(27),(255,206,92))
d=ImageDraw.Draw(S,'RGBA')
# ---- title
d.rectangle((0,0,PX,TOP),fill=(28,21,17,255)); d.text((40*SS,52*SS),'THE OPEN DESERT',font=B(62),fill=(255,206,92),anchor='lm')
d.text((40*SS,112*SS),'You start at the bottom. The gate is at the top. What you fetch on the way is up to you.',font=T(30),fill=PAPER,anchor='lm')
d.text((PX-40*SS,52*SS),'620 m wide, 760 m long',font=T(30),fill=PAPER,anchor='rm')
# ---- legend
y=TOP+PY; d.rectangle((0,y,PX,y+BOT),fill=(28,21,17,255))
f=T(30); r1=y+44*SS
def line_(x,yy_,kind):
    x0,x1=x*SS,(x+80)*SS
    if kind=='road': d.line((x0,yy_,x1,yy_),fill=(74,72,76),width=int(14*SS)); dashed([(x0,yy_),(x1,yy_)],2.4*SS,(250,206,92,255),11*SS,9*SS)
    if kind=='motor': d.line((x0,yy_,x1,yy_),fill=(96,96,102),width=int(18*SS)); dashed([(x0,yy_),(x1,yy_)],2*SS,(236,232,214,255),10*SS,9*SS)
    if kind=='track': d.line((x0,yy_,x1,yy_),fill=(226,190,138),width=int(6*SS))
line_(40,r1,'road'); d.text((134*SS,r1),'main road',font=f,fill=PAPER,anchor='lm')
line_(330,r1,'motor'); d.text((424*SS,r1),'motorway full of dead cars',font=f,fill=PAPER,anchor='lm')
line_(830,r1,'track'); d.text((924*SS,r1),'track',font=f,fill=PAPER,anchor='lm')
b=100*k; d.line((PX-40*SS-b,r1+8*SS,PX-40*SS,r1+8*SS),fill=PAPER,width=int(5*SS)); d.text((PX-40*SS-b/2,r1-14*SS),'100 m',font=T(28),fill=PAPER,anchor='mm')
r2=y+104*SS
for x,c,t in ((40,RED,'raiders'),(250,VIO,'infected asleep')):
    d.ellipse((x*SS,r2-19*SS,(x+58)*SS,r2+19*SS),fill=c+(130,),outline=c+(255,),width=int(4*SS)); d.text(((x+72)*SS,r2),t,font=f,fill=PAPER,anchor='lm')
pic('man',616*SS,r2,17*SS,YEL); d.text((646*SS,r2),'somebody who remembers how you treated them',font=f,fill=PAPER,anchor='lm')
d.line((40*SS,y+146*SS,PX-40*SS,y+146*SS),fill=(120,96,70),width=int(2*SS))
d.text((40*SS,y+182*SS),'FOUR WAYS THROUGH THE GATE, one is enough:',font=B(32),fill=(255,206,92),anchor='lm')
for i,(kd,c,a_,b_) in enumerate((('bell',BLU,'Ring the bell','they open, all hear it'),('stick',VIO,'Dynamite','fast, the hole stays'),('drop',ORA,'Pay 60 litres','or a password: quiet'),('man',GRY,'With nothing','one goes in alone'))):
    x=(40+i*335)*SS; pic(kd,x+29*SS,y+270*SS,26*SS,c); d.text((x+68*SS,y+252*SS),a_,font=B(30),fill=PAPER,anchor='lm'); d.text((x+68*SS,y+290*SS),b_,font=T(24),fill=(255,226,160),anchor='lm')
S=S.resize((PX//SS,S.height//SS),Image.LANCZOS)
S.save('/tmp/claude-0/s/931595994763/scratchpad/o1-map.png',optimize=True); S.resize((420,int(S.height*420/S.width)),Image.LANCZOS).save(W+'map-phone.png'); print(S.size)
