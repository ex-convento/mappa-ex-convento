import json,struct,numpy as np
def apri(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);return J,d[20+n+8:]
T={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(J,B,i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);k=K[a['type']]
    return np.frombuffer(B,T[a['componentType']],a['count']*k,o).reshape(-1,k).copy()
