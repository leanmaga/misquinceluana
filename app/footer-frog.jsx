'use client';
import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {loadModel} from './meshy';

export default function FooterFrog(){
  const host=useRef(null);
  useEffect(()=>{
    const el=host.current;
    let renderer,model,timer,frame,visible=false,disposed=false,started=false;
    const scene=new THREE.Scene();
    const camera=new THREE.OrthographicCamera(-1.05,1.05,1.05,-1.05,.1,10);
    camera.position.z=4;
    const blink={value:0};
    const light=new THREE.DirectionalLight(0xfff6dc,2);
    light.position.set(-2,4,5);
    scene.add(light,new THREE.HemisphereLight(0xffffff,0x779060,2));
    function draw(){renderer.render(scene,camera);}
    function schedule(){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      timer=setTimeout(()=>{
        const start=performance.now();
        function tick(now){
          const phase=Math.min(1,(now-start)/300);
          blink.value=Math.min(1,Math.sin(phase*Math.PI)*1.3);
          draw();
          if(phase<1)frame=requestAnimationFrame(tick);
          else schedule();
        }
        frame=requestAnimationFrame(tick);
      },3200+Math.random()*2400);
    }
    async function init(){
      started=true;
      const mesh=await loadModel('rana');
      if(disposed){mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();return;}
      model=mesh;
      renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
      renderer.setSize(300,300,false);
      el.append(renderer.domElement);
      model.rotation.y=-.72;
      // Slide two lids over the eyes in the OBJ's local coordinates.
      model.material.onBeforeCompile=shader=>{
        shader.uniforms.blink=blink;
        shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPoint=position;');
        shader.fragmentShader='uniform float blink; varying vec3 localPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
          #include <map_fragment>
          vec3 eye=localPoint.x<.33?vec3(.205,.48,-.035):vec3(.445,.426,-.11);
          vec3 d=(localPoint-eye)/vec3(.117,.083,.105);
          float mask=1.-smoothstep(.88,1.15,length(d));
          float line=d.y+.29*d.x+.13*(1.-d.x*d.x);
          float lid=smoothstep(1.6-1.73*blink,1.68-1.73*blink,abs(line));
          vec3 green=mix(vec3(.038,.047,.007),vec3(.19,.24,.035),smoothstep(.015,.12,abs(line)));
          diffuseColor.rgb=mix(diffuseColor.rgb,green,mask*lid);
        `);
      };
      scene.add(model);
      if(visible){draw();schedule();}
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      clearTimeout(timer);cancelAnimationFrame(frame);
      if(!visible)return;
      if(!started)init().catch(()=>{el.hidden=true;});
      else if(renderer){blink.value=0;draw();schedule();}
    });
    observer.observe(el);
    return()=>{
      disposed=true;observer.disconnect();clearTimeout(timer);cancelAnimationFrame(frame);
      model?.geometry.dispose();model?.material.map.dispose();model?.material.dispose();
      renderer?.dispose();renderer?.domElement.remove();
    };
  },[]);
  return <div className="footer-frog" ref={host} aria-hidden="true"/>;
}
