import trimesh,numpy as np,json,sys
s=trimesh.load(sys.argv[1]); out=[]
for name in s.graph.nodes_geometry:
    if name.startswith('Joint') or name.startswith('Ceiling'): continue
    T,g=s.graph[name]; m=s.geometry[g].copy(); m.apply_transform(T)
    kind='wall' if name.startswith('Wall') else 'floor' if name.startswith('Floor') else 'window' if name.startswith('Window') else 'shelf' if 'shelf' in name else 'chair' if 'chair' in name else 'table'
    b=m.bounds
    out.append({'id':name,'k':kind,'p':[round(float(x),3) for x in m.vertices.flatten()],'i':[int(x) for x in m.faces.flatten()],
      'sz':[round(float(x),2) for x in (b[1]-b[0])]})
json.dump({'parts':out},open(sys.argv[2],'w'),separators=(',',':'))
