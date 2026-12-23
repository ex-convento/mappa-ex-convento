"""Più schermate in un foglio solo: python3 tools/verifica/foglio.py uscita.png colonne immagini..."""
import sys
from PIL import Image,ImageDraw
out,cols,*fs=sys.argv[1:];cols=int(cols)
im=[(f,Image.open(f).convert('RGB')) for f in fs]
w,h=im[0][1].size;r=(len(im)+cols-1)//cols
C=Image.new('RGB',(cols*w,r*(h+16)),'white');d=ImageDraw.Draw(C)
for i,(f,a) in enumerate(im):x,y=i%cols*w,i//cols*(h+16);C.paste(a,(x,y+16));d.text((x+4,y+2),'/'.join(f.split('/')[-2:]),fill='black')
C.save(out);print(C.size)
