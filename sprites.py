"""Regenerate the transparent pixel sprites with Pillow."""
from PIL import Image, ImageDraw
ink='#302832'
white='#fffcf0'
skin='#ffdaae'
red='#e45932'
wood='#bb7950'
mint='#6abca9'
def start():
 global im,d
 im=Image.new('RGBA',(64,44))
 d=ImageDraw.Draw(im)
def box(x,y,w,h,c,o=ink):
 d.rectangle((x,y,x+w-1,y+h-1),c,o)
def r(x,y,w,h,c):box(x,y,w,h,c,None)
def line(x,y,X,Y,c=ink,w=1):d.line((x,y,X,Y),c,w)
def poly(points,c):d.polygon(points,c,ink)
def save(n):im.save('art/'+n+'.png')
def star(x,y):
 r(x-2,y,5,1,'#ffd363');r(x,y-2,1,5,'#ffd363')
def person(x,i,f):
 # lab coat, shoes, lanyard
 box(x-6,34,12,8,'#575164')
 for a in [-7,2]:box(x+a,40,7,3,'#46373b')
 poly([(x-5,23),(x+5,23),(x+7,29),(x+7,38),(x-7,38),(x-7,29)],white)
 r(x-6,35,12,2,'#cac5c0')
 box(x-1,25,4,13,'#468676')
 box(x-8,28,5,9,white);box(x-7,35,4,4,skin)
 a,b,c=[('#453338','#624739','#977057'),('#743b2c','#a45531','#de8a48'),('#ba542b','#f18a34','#ffd56a'),('#603e83','#9854ae','#d89aff'),('#928784','#c9c0b4','#fff8ed'),('#31505d','#487386','#89bec9')][i]
 y=5+f
 def p(pts,color):poly([(x+u,y+v) for u,v in pts],color)
 if i in (1,3):
  box(x-15,y+6,9,10,a);box(x-14,y+5,8,8,b)
  if i==3:box(x-14,y+13,8,13,b);box(x-16,y+20,8,8,a)
  r(x-13,y+7,3,2,c)
 p([(-9,7),(8,6),(9,17),(6,20),(-4,20),(-9,16)],skin)
 r(x-4,y+19,10,1,'#eda682')
 p([(-10,15),(-12,12),(-12,8),(-10,5),(-11,2),(-7,3),(-4,0),(0,0),(2,-2),(3,0),(7,1),(10,5),(12,6),(10,8),(10,13),(8,12),(6,8),(4,11),(0,11),(1,8),(-4,12),(-5,10),(-7,16)],a)
 p([(-11,10),(-10,6),(-8,6),(-8,4),(-4,2),(5,2),(9,6),(6,5),(3,8),(3,5),(-4,9),(-4,7)],b)
 r(x-7,y+5,4,1,c);r(x-4,y+4,3,1,c);r(x+5,y+4,2,1,c)
 box(x-10,y+13,5,5,skin);r(x-8,y+14,3,3,skin)
 for u in (-2,6):
  if i in (0,4):box(x+u-2,y+11,6,6,'#fff1cf')
  r(x+u,y+12,2,4,ink)
 if i in (0,4):r(x+2,y+13,2,1,ink)
 r(x-5,y+17,3,1,'#ee926e');r(x+7,y+16,2,1,'#ee926e');r(x+2,y+17,2,1,'#a04d3d')
 if i in (1,3):star(x-7,y+8)
 if i==2:
  line(x-10,y+9,x-7,y+2,ink,2);line(x-7,y+2,x+5,y+1,ink,2)
  box(x-12,y+9,6,9,'#54536a');r(x-11,y+11,2,4,mint)
 if i in (2,3,5):
  box(x-4,28,7,7,white);box(x,31-f,12,5,white);box(x+10,31-f,5,4,skin)
 if i in (1,4):
  box(x+5,28,6,6,white);box(x+9,25-f,5,7,white);box(x+10,23-f,5,5,skin)
for f in range(2):
 start()
 for k,col in enumerate([red,wood,'#659a97',red,'#7d91a1']):
  x=38+k%2*2;y=38-5*k
  box(x,y,19,6,col);r(x+4,y+1,14,3,'#fff2cd');r(x+6,y+3,12,1,'#e5c68e')
 person(17,0,f)
 poly([(13,27),(22,29),(31,26),(30,36),(22,39),(14,37)],'#b7472c')
 line(22,30,22,38);line(14,28,21,30,white);line(23,30,30,27,white)
 if f:line(23,30,27,25,white,2)
 box(12,32,5,5,skin);box(29,31,4,5,skin)
 save('read'+str(f))
 start()
 for x in [30,54]:box(x,31,4,12,wood)
 box(21,6,42,31,'#e2a865');box(23,8,38,27,'#315747')
 for x,y in [(38,15),(32,26),(44,26)]:box(x,y,7,5,white,white);r(x+1,y+1,5,3,'#315747')
 line(41,19,41,23,white);line(35,23,47,23,white)
 for x in [35,47]:line(x,23,x,26,white)
 star(54,14)
 if f:star(50,11)
 person(16,1,f);line(29,23-f,36,15-2*f,white,2)
 save('idea'+str(f))
 start()
 box(5,27,7,13,'#676271');box(6,40,17,3,'#676271')
 person(20,2,f)
 box(33,34,28,5,wood)
 for x in [34,56]:box(x,38,4,5,wood)
 box(39,28,13,5,'#b6a693');box(34,11,26,20,'#a49990');box(32,10,25,20,'#f7e6c9')
 box(34,12,21,16,'#254846')
 for j,w in enumerate([11,7,13,5]):r(36+j%2*3,15+j*3,w+f*2,1,mint)
 box(31,33,21,3,'#eee3d1');save('code'+str(f))
 start()
 box(33,10,24,33,'#454459');box(32,9,21,34,'#83808b')
 for j in range(3):
  y=12+j*10;box(34,y,17,8,'#353343');r(36,y+2,6,2,mint);r(46,y+2,2,2,'#f8cc55' if f else mint)
 person(18,3,f);save('train'+str(f))
 start();person(26,4,f);line(39,24,39,6,ink,2)
 poly([(40,6),(54,12-f),(40,18)],red)
 for x,y in [(47,2),(53,4),(57,9)]:line(x,y+2,x+f+1,y,red,2)
 save('flag'+str(f))
 start();person(23,5,f);line(36,32,43,24,ink,3);d.ellipse((38,11,52,25),'#bce6df',ink,2);line(41,18,45,14,white,2);save('check'+str(f))
 start()
 poly([(3,16),(4,12),(8,10),(9,4),(13,8),(18,8),(21,4),(22,11),(26,8),(32,8),(37,11),(39,17),(37,20),(4,20)],'#ef9944')
 r(7,14,14,5,white);r(12,12,4,5,white);r(8,14,4,1,ink);r(16,14,4,1,ink);r(13,16,2,1,ink)
 r(26,9,2,4,wood);r(31,9,2,3,wood)
 box(22,16-f,14,5,'#ffbf66');r(23,17-f,4,3,white)
 im=im.crop((2,3,41,22));save('cat'+str(f))
start()
for x,y in [(16,13),(35,4),(46,14),(20,22),(44,24)]:
 line(32,32,x,y,'#42603a',2);box(x-5,y-3,11,7,'#72994a','#354a31');r(x-3,y-2,6,2,'#b2c560')
box(23,30,18,13,'#d39568');box(21,28,22,5,'#f6ce98');im=im.crop((10,0,53,44));save('plant')
Image.open('art/read0.png').crop((4,2,30,26)).save('art/avatar.png')
