import * as THREE from 'three';

// Indexed OBJ export: vertex/index counts, position + normal + UV, then triangles.
export async function loadModel(name) {
  const path='/modelos/'+name;
  const [buffer,map]=await Promise.all([
    fetch(path+'.bin').then(response=>{
      if(!response.ok) throw new Error('Modelo no disponible: '+name);
      return response.arrayBuffer();
    }),
    new THREE.TextureLoader().loadAsync(path+'.webp')
  ]);
  const [vertices,indices]=new Uint32Array(buffer,0,2);
  const data=new THREE.InterleavedBuffer(new Float32Array(buffer,8,vertices*8),8);
  const geometry=new THREE.BufferGeometry();
  for(const [key,size,offset] of [['position',3,0],['normal',3,3],['uv',2,6]])
    geometry.setAttribute(key,new THREE.InterleavedBufferAttribute(data,size,offset));
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer,8+vertices*32,indices),1));
  geometry.computeBoundingBox();
  map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map,roughness:.82,side:THREE.DoubleSide}));
}
