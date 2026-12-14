import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { Track } from '@/data/story';

const MODEL = '/models/record-player.glb';
// Part names in the Philips GF-623 model
const ARM = /_Tonearm$/;
const PIVOT = /_Tonearm_Pivot$/;
const PLATTER = /_Platter$/;
const SPEAKERS = /_Speaker_Empty$/;
const SLIDERS = [/_Tone_L$/, /_Tone_R$/, /_Volume_L$/, /_Volume_R$/];
const RPM = (33.33 / 60) * Math.PI * 2;

type Props = {
  disc: Track;
  spinning: boolean;
  armDown: boolean;
  progress: number;
  incoming: Track | null;
  active: boolean;
  onArm: (down: boolean) => void;
  onScrub: (seconds: number) => void;
  // Tone L, Tone R, Vol L, Vol R, each 0 to 1
  knobs: number[];
  onKnob: (index: number, value: number) => void;
};

// A fixed camera: the deck stays put so the tonearm is easy to grab
export default function Turntable3D(props: Props) {
  return (
    <Canvas frameloop={props.active ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 1.97, 2.23], fov: 24 }} style={{ position: 'absolute', inset: 0 }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[2, 4, 3]} intensity={1.1} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffd9c7" position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
      </Environment>
      <Deck {...props} />
      <ContactShadows position={[0, 0, 0]} opacity={0.45} scale={[2.05, 1.3]} blur={2.5} far={0.8} />
    </Canvas>
  );
}

// Splits the model into the parts that move: the platter spins, the tonearm swings around its pivot
function rig(src: THREE.Object3D) {
  const root = src.clone(true);
  const find = (re: RegExp) => {
    let hit: THREE.Object3D | undefined;
    root.traverse((o) => {
      if (!hit && re.test(o.name)) hit = o;
    });
    if (!hit) throw new Error(`3D model has no part matching ${re}`);
    return hit;
  };
  // Only the deck: the detachable speaker boxes stay out
  find(SPEAKERS).removeFromParent();
  const deck = new THREE.Group();
  deck.add(root);
  deck.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const c = box.getCenter(new THREE.Vector3());
  root.position.set(-c.x, -box.min.y, -c.z);
  deck.updateMatrixWorld(true);
  const size = box.getSize(new THREE.Vector3());
  const scale = 1.65 / Math.max(size.x, size.z);

  const platter = find(PLATTER);
  const pb = new THREE.Box3().setFromObject(platter);
  const center = pb.getCenter(new THREE.Vector3());
  const radius = Math.max(pb.max.x - pb.min.x, pb.max.z - pb.min.z) / 2;
  const spin = new THREE.Group();
  spin.position.set(center.x, 0, center.z);
  deck.add(spin);
  spin.attach(platter);

  // The arm turns around the model's pivot post; the needle is the arm point farthest from it
  const arm = find(ARM);
  const pivotAt = new THREE.Box3().setFromObject(find(PIVOT)).getCenter(new THREE.Vector3());
  const pts: THREE.Vector3[] = [];
  arm.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 3) pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
  });
  const flatTo = (v: THREE.Vector3) => Math.hypot(v.x - pivotAt.x, v.z - pivotAt.z);
  const tip = pts.reduce((a, b) => (flatTo(b) > flatTo(a) ? b : a));
  const swing = new THREE.Group();
  swing.position.set(pivotAt.x, 0, pivotAt.z);
  deck.add(swing);
  swing.attach(arm);

  // Angles where the needle reaches the outer and inner groove
  const v = new THREE.Vector3(tip.x - pivotAt.x, 0, tip.z - pivotAt.z);
  const distAt = (a: number) => {
    const p = v.clone().applyAxisAngle(THREE.Object3D.DEFAULT_UP, a);
    return Math.hypot(pivotAt.x + p.x - center.x, pivotAt.z + p.z - center.z);
  };
  const dir = distAt(0.05) < distAt(-0.05) ? 1 : -1;
  const reach = (r: number) => {
    for (let a = 0; a < 1.6; a += 0.002) if (distAt(a * dir) <= r) return a * dir;
    return 0.9 * dir;
  };
  const outer = reach(radius * 0.94);
  const inner = reach(radius * 0.4);

  // Tone and volume knobs slide front to back in their slots, about twice their own length
  const sliders = SLIDERS.map((re) => {
    const knob = find(re);
    const b = new THREE.Box3().setFromObject(knob);
    const slide = new THREE.Group();
    deck.add(slide);
    slide.attach(knob);
    return { slide, travel: (b.max.z - b.min.z) * 1.9, top: b.max.y };
  });

  return { deck, scale, spin, swing, sliders, center, top: pb.max.y, radius, outer, inner, lift: radius * 0.12 };
}

const isIn = (o: THREE.Object3D | null, parent: THREE.Object3D | null) => {
  for (; o && parent; o = o.parent) if (o === parent) return true;
  return false;
};

function Deck(props: Props) {
  const { scene } = useGLTF(MODEL);
  const r = useMemo(() => rig(scene), [scene]);
  const { camera, gl } = useThree();
  const live = useRef(props);
  live.current = props;
  const record = useRef<THREE.Group>(null);
  const ghost = useRef<THREE.Group>(null);
  const angle = useRef(0);
  const lift = useRef(0);
  const speed = useRef(0);
  const turn = useRef(0);
  const drop = useRef(0);
  const drag = useRef<number | null>(null);
  const scrub = useRef<{ last: number; total: number } | null>(null);
  const key = `${props.disc.title}|${props.disc.artist}`;

  useEffect(() => camera.lookAt(0, 0.15, 0.02), [camera]);

  // Knobs start where the sound is set; all the way forward is 0, all the way back is 10
  useEffect(() => {
    r.sliders.forEach((s, i) => (s.slide.position.z = -s.travel * live.current.knobs[i]));
  }, [r]);

  // A new record drops onto the platter from where the dragged one hovered
  useEffect(() => {
    drop.current = r.radius * 0.5;
  }, [key, r]);

  useFrame(({ clock }, dt) => {
    const { spinning, armDown, progress } = live.current;
    speed.current = THREE.MathUtils.damp(speed.current, spinning ? RPM : 0, 2.2, dt);
    // A hand on the record holds it; otherwise the motor turns it
    if (!scrub.current) turn.current -= speed.current * dt;
    r.spin.rotation.y = turn.current;
    drop.current = THREE.MathUtils.damp(drop.current, 0, 7, dt);
    if (record.current) {
      record.current.rotation.y = turn.current;
      record.current.position.y = r.top + drop.current;
    }
    // A disc dragged over the deck floats above the platter, turning slowly, waiting to be dropped
    if (ghost.current) {
      ghost.current.rotation.y -= dt * 0.8;
      ghost.current.position.y = r.top + r.radius * 0.5 + Math.sin(clock.elapsedTime * 3) * r.radius * 0.03;
    }
    // The arm lifts, travels, then settles, like a cueing lever; while playing it creeps inward
    const target = drag.current ?? (armDown ? r.outer + (r.inner - r.outer) * Math.min(Math.max(progress, 0), 1) : 0);
    angle.current = THREE.MathUtils.damp(angle.current, target, drag.current === null ? 3.5 : 18, dt);
    const moving = drag.current !== null || Math.abs(angle.current - target) > 0.008;
    lift.current = THREE.MathUtils.damp(lift.current, moving ? r.lift : 0, 6, dt);
    r.swing.rotation.y = angle.current;
    r.swing.position.y = lift.current;
  });

  // Where the pointer meets a flat plane at height y, in world units
  const hitAt = (ev: PointerEvent, y: number) => {
    const rect = gl.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, camera);
    return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3());
  };

  // Angle of the pointer around the arm pivot
  const pointerAngle = (ev: PointerEvent) => {
    const pivot = r.swing.getWorldPosition(new THREE.Vector3());
    const hit = hitAt(ev, pivot.y);
    return hit ? Math.atan2(hit.x - pivot.x, hit.z - pivot.z) : null;
  };

  const grabSlider = (e: ThreeEvent<PointerEvent>) => {
    const i = r.sliders.findIndex((s) => isIn(e.object, s.slide));
    const k = r.sliders[i];
    if (!k || e.pointerType !== 'mouse') return false;
    e.stopPropagation();
    e.nativeEvent.preventDefault();
    const y = k.top * r.scale;
    const start = hitAt(e.nativeEvent, y);
    const from = k.slide.position.z;
    gl.domElement.style.cursor = 'grabbing';
    const move = (ev: PointerEvent) => {
      const hit = hitAt(ev, y);
      if (!hit || !start) return;
      k.slide.position.z = THREE.MathUtils.clamp(from + (hit.z - start.z) / r.scale, -k.travel, 0);
      live.current.onKnob(i, -k.slide.position.z / k.travel);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      gl.domElement.style.cursor = '';
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return true;
  };

  const grabArm = (e: ThreeEvent<PointerEvent>) => {
    if (grabSlider(e) || !isIn(e.object, r.swing)) return;
    e.stopPropagation();
    // Touch: a tap on the arm plays or pauses
    if (e.pointerType !== 'mouse') return live.current.onArm(!live.current.armDown);
    e.nativeEvent.preventDefault();
    gl.domElement.style.cursor = 'grabbing';
    const start = pointerAngle(e.nativeEvent);
    const from = angle.current;
    const [lo, hi] = [Math.min(0, r.inner), Math.max(0, r.inner)];
    drag.current = from;
    const move = (ev: PointerEvent) => {
      const a = pointerAngle(ev);
      if (a === null || start === null) return;
      const d = Math.atan2(Math.sin(a - start), Math.cos(a - start));
      drag.current = THREE.MathUtils.clamp(from + d, lo, hi);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      gl.domElement.style.cursor = '';
      const onRecord = Math.abs(drag.current ?? 0) >= Math.abs(r.outer) * 0.75;
      drag.current = null;
      live.current.onArm(onRecord);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  // Grab the playing record and turn it: with the spin goes forward, against it goes back
  const grabRecord = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'mouse' || !live.current.spinning) return;
    e.stopPropagation();
    e.nativeEvent.preventDefault();
    const y = (r.top + r.radius * 0.02) * r.scale;
    const c = r.center.clone().multiplyScalar(r.scale);
    const at = (ev: PointerEvent) => {
      const h = hitAt(ev, y);
      return h ? Math.atan2(h.x - c.x, h.z - c.z) : null;
    };
    const a0 = at(e.nativeEvent);
    if (a0 === null) return;
    scrub.current = { last: a0, total: 0 };
    gl.domElement.style.cursor = 'grabbing';
    const move = (ev: PointerEvent) => {
      const a = at(ev);
      const s = scrub.current;
      if (a === null || !s) return;
      const d = Math.atan2(Math.sin(a - s.last), Math.cos(a - s.last));
      s.last = a;
      s.total += d;
      turn.current += d;
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      gl.domElement.style.cursor = '';
      const s = scrub.current;
      scrub.current = null;
      // The motor turns it clockwise from above, so forward is a negative turn; one full turn is 15 seconds.
      // A still press is a click: the press handler cancels the browser's click, so toggle play here.
      if (s && Math.abs(s.total) > 0.05) live.current.onScrub((-s.total / (Math.PI * 2)) * 15);
      else live.current.onArm(!live.current.armDown);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const hover = (e: ThreeEvent<PointerEvent>) => {
    if (drag.current !== null) return;
    const grabbable = isIn(e.object, r.swing) || r.sliders.some((s) => isIn(e.object, s.slide));
    const onRecord = isIn(e.object, record.current);
    gl.domElement.style.cursor = grabbable || (onRecord && live.current.spinning) ? 'grab' : onRecord ? 'pointer' : '';
  };
  const leave = () => {
    if (drag.current === null) gl.domElement.style.cursor = '';
  };

  return (
    <group scale={r.scale}>
      <primitive object={r.deck} onPointerDown={grabArm} onPointerMove={hover} onPointerOut={leave} />
      <group
        ref={record}
        position={[r.center.x, r.top, r.center.z]}
        onPointerDown={grabRecord}
        onPointerMove={hover}
        onPointerOut={leave}
        onClick={(e) => {
          if (e.delta > 4) return;
          e.stopPropagation();
          live.current.onArm(!live.current.armDown);
        }}
      >
        <Record radius={r.radius} disc={props.disc} />
      </group>
      {props.incoming && (
        <group ref={ghost} position={[r.center.x, r.top + r.radius * 0.5, r.center.z]}>
          <group rotation-x={0.12}>
            <Record radius={r.radius} disc={props.incoming} />
          </group>
        </group>
      )}
    </group>
  );
}

function Record({ radius, disc }: { radius: number; disc: Track }) {
  const grooves = useMemo(grooveTexture, []);
  const label = useLabel(disc);
  const h = radius * 0.018;
  return (
    <group>
      <mesh position-y={h / 2}>
        <cylinderGeometry args={[radius, radius, h, 128]} />
        <meshStandardMaterial color="#0b0b0b" roughness={0.45} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={h + radius * 0.002}>
        <circleGeometry args={[radius, 128]} />
        <meshPhysicalMaterial map={grooves} color="#ffffff" roughness={0.38} metalness={0.1} clearcoat={1} clearcoatRoughness={0.2} envMapIntensity={0.3} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={h + radius * 0.004}>
        <circleGeometry args={[radius * 0.34, 96]} />
        {/* Remade when the art changes: reusing it kept a black tint over the art */}
        <meshStandardMaterial key={label?.uuid ?? 'plain'} map={label} color={label ? '#ffffff' : `hsl(${disc.hue} 70% 45%)`} roughness={0.7} />
      </mesh>
      <mesh position-y={h + radius * 0.02}>
        <cylinderGeometry args={[radius * 0.012, radius * 0.012, radius * 0.04, 16]} />
        <meshStandardMaterial color="#d8d8d8" metalness={1} roughness={0.25} />
      </mesh>
    </group>
  );
}

// Fine concentric grooves with a few gaps between songs
function grooveTexture() {
  const s = 1024;
  const cv = Object.assign(document.createElement('canvas'), { width: s, height: s });
  const g = cv.getContext('2d')!;
  g.fillStyle = '#0a0a0a';
  g.fillRect(0, 0, s, s);
  for (let rad = s * 0.17; rad < s / 2; rad += 1.5) {
    const gap = [0.26, 0.33, 0.4, 0.46].some((f) => Math.abs(rad / s - f) < 0.004);
    g.strokeStyle = gap ? '#262626' : Math.random() > 0.5 ? '#151515' : '#0d0d0d';
    g.beginPath();
    g.arc(s / 2, s / 2, rad, 0, Math.PI * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Album art for the label; keeps showing the old one until the new image is in
function useLabel(disc: Track) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const cur = useRef<THREE.Texture | null>(null);
  useEffect(() => {
    let alive = true;
    const done = (t: THREE.Texture) => {
      if (!alive) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      cur.current?.dispose();
      cur.current = t;
      setTex(t);
    };
    if (disc.cover) new THREE.TextureLoader().load(disc.cover, done);
    else setTex(null);
    return () => {
      alive = false;
    };
  }, [disc.cover]);
  return tex;
}

useGLTF.preload(MODEL);
