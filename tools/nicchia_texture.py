#!/usr/bin/env python3
"""Ricava le texture interne delle nicchie dalla foto frontale (data/foto-facciate/IMG_3760.jpg, solo in locale).
Per ogni lato (fondo, spalla sinistra, spalla destra, soffitto) raddrizza il quadrilatero della foto in un rettangolo
e li mette in un atlante prova/texture/nicchia.webp (1024x768). Angoli in pixel della foto ridotta a 1126x2000.
Uso: python3 tools/nicchia_texture.py"""
import cv2,numpy as np
from PIL import Image
F=cv2.imread('data/foto-facciate/IMG_3760.jpg');k=F.shape[1]/1126
fTL,fTR,fBL,fBR=(275,335),(945,330),(215,1355),(1040,1375)       # apertura sul davanti
bTL,bTR,bBL,bBR=(385,745),(815,745),(430,1330),(810,1330)         # apertura sul fondo
lati={'fondo':((bTL,bTR,bBR,bBL),(0,0,400,520)),
      'sx':((fTL,bTL,bBL,fBL),(400,0,200,520)),      # spalla vista a sinistra (lato +z)
      'dx':((bTR,fTR,fBR,bBR),(600,0,200,520)),
      'soffitto':((fTL,fTR,bTR,bTL),(0,520,400,200))}
A=np.zeros((768,1024,3),np.uint8);A[:]=(150,170,190)
for n,(q,(x,y,w,h)) in lati.items():
    src=np.float32(q)*k;dst=np.float32([[0,0],[w,0],[w,h],[0,h]])
    if n=='sx':dst=np.float32([[0,0],[w,0],[w,h],[0,h]])
    M=cv2.getPerspectiveTransform(src,dst);A[y:y+h,x:x+w]=cv2.warpPerspective(F,M,(w,h),flags=cv2.INTER_AREA)
Image.fromarray(cv2.cvtColor(A,cv2.COLOR_BGR2RGB)).save('prova/texture/nicchia.webp','WEBP',quality=85)
