import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';
import { useCallback, useRef } from 'react';
import { View, PanResponder } from 'react-native';
import type { Customer } from '../game/customers';

type Props = {
 customer: Customer; tool: string; guard: number; power: number;
 onProgress: (cut:number, styled:number)=>void;
};

function useMemoPan(sceneRef: any, rotation: any) {
 return PanResponder.create({
  onStartShouldSetPanResponder: () => false,
  onMoveShouldSetPanResponder: (_evt, gesture) => Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3,
  onPanResponderMove: (_evt, gesture) => {
   if (sceneRef.current?.group) {
    sceneRef.current.group.rotation.y = rotation.current + gesture.dx * 0.008;
    sceneRef.current.group.rotation.x = Math.max(-0.25, Math.min(0.25, gesture.dy * 0.002));
   }
  },
  onPanResponderRelease: (_evt, gesture) => {
   rotation.current += gesture.dx * 0.008;
  }
 });
}

export function BarberScene({ customer, tool, guard, power, onProgress }: Props) {
 const sceneRef = useRef<any>(null);
 const rotation = useRef(0);
 const pan = useMemoPan(sceneRef, rotation);
 const onContextCreate = useCallback(async (gl:any) => {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#bdb5aa');
  const camera = new THREE.PerspectiveCamera(38, gl.drawingBufferWidth/gl.drawingBufferHeight, .1, 100);
  camera.position.set(0,.1,5.1);
  const renderer = new Renderer({ gl }); renderer.setSize(gl.drawingBufferWidth,gl.drawingBufferHeight);
  renderer.setClearColor('#bdb5aa');
  scene.add(new THREE.HemisphereLight(0xffffff,0x77614e,2));
  const key = new THREE.DirectionalLight(0xffffff,2.7); key.position.set(-3,5,5); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffd2a4,1.1); fill.position.set(4,1,-3); scene.add(fill);
  const group = new THREE.Group(); scene.add(group);
  const skin = new THREE.MeshStandardMaterial({color:customer.skin,roughness:.72});
  const hairMat = new THREE.MeshStandardMaterial({color:customer.hair,roughness:.48});
  const shirtMat = new THREE.MeshStandardMaterial({color:'#29394c'});
  const addSphere = (geo:THREE.BufferGeometry,mat:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number) => {
    const m = new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;group.add(m);return m;
  };
  addSphere(new THREE.SphereGeometry(1,48,36),skin,0,0,0,.79,1.08,.74);
  addSphere(new THREE.SphereGeometry(1,40,32),hairMat,0,.72,-.03,.8,.42,.76);
  addSphere(new THREE.SphereGeometry(1,24,18),skin,-.76,-.04,0,.17,.25,.13);
  addSphere(new THREE.SphereGeometry(1,24,18),skin,.76,-.04,0,.17,.25,.13);
  addSphere(new THREE.SphereGeometry(1,24,18),skin,0,-1.15,-.02,.34,.53,.33);
  addSphere(new THREE.SphereGeometry(1,32,20),shirtMat,0,-1.58,-.03,1.03,.5,.56);
  const eyeMat = new THREE.MeshStandardMaterial({color:customer.eyes});
  for(const x of [-.3,.3]){
   addSphere(new THREE.SphereGeometry(1,20,16),new THREE.MeshStandardMaterial({color:'#f5eee4'}),x,.16,.68,.13,.09,.055);
   addSphere(new THREE.SphereGeometry(1,16,12),eyeMat,x,.16,.73,.055,.058,.035);
  }
  addSphere(new THREE.SphereGeometry(1,24,16),skin,0,-.04,.74,.105,.21,.14);
  addSphere(new THREE.SphereGeometry(1,20,14),new THREE.MeshStandardMaterial({color:'#854d45'}),0,-.39,.7,.15,.035,.035);
  if(customer.beard) addSphere(new THREE.SphereGeometry(1,32,20),hairMat,0,-.64,.55,.62,.34,.14);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5,48),new THREE.MeshStandardMaterial({color:'#8c837a',roughness:1}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-2.08;scene.add(floor);
  let angle=0,down=false,lastX=0,lastY=0;
  gl.canvas.addEventListener?.('touchstart',(e:any)=>{down=true;lastX=e.touches?.[0]?.pageX||0;lastY=e.touches?.[0]?.pageY||0;});
  gl.canvas.addEventListener?.('touchmove',(e:any)=>{if(!down)return;const t=e.touches?.[0];if(!t)return;angle+=(t.pageX-lastX)*.008;lastX=t.pageX;lastY=t.pageY;group.rotation.y=angle;});
  const render=()=>{
    requestAnimationFrame(render);
    renderer.render(scene,camera);gl.endFrameEXP();
  };
  render();sceneRef.current={scene,group,camera,renderer};
 },[customer]);
 return <View style={{height:350,borderRadius:12,overflow:'hidden'}} {...pan.panHandlers}>
   <GLView style={{flex:1}} onContextCreate={onContextCreate}/>
 </View>;
}
