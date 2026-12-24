import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, OrbitControls, Sparkles, Stars, useAnimations, useGLTF } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";


class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error("3D preview failed:", error);
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="scene-error">
          <div className="scene-error-icon">!</div>
          <strong>3D PREVIEW UNAVAILABLE</strong>
          <span>This model could not be loaded. The rest of the gallery is still available.</span>
        </div>
      );
    }
    return this.props.children;
  }
}

function Asset({ asset, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0], autoRotate = true }) {
  const group = useRef();
  const { scene, animations } = useGLTF(asset);
  const model = useMemo(() => scene.clone(true), [scene]);
  const { actions, names } = useAnimations(animations, group);

  useEffect(() => {
    const action = names.length ? actions[names[0]] : null;
    if (action) action.reset().fadeIn(0.35).play();
    return () => { if (action) action.fadeOut(0.2); };
  }, [actions, names]);

  useFrame((state, delta) => {
    if (autoRotate && group.current) {
      group.current.rotation.y += delta * 0.15;
      group.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8) * 0.035;
    }
  });

  return (
    <group ref={group} position={position} rotation={rotation}>
      <primitive object={model} scale={scale} />
    </group>
  );
}

function Halo({ radius = 1.6, color = "#bd98ff", speed = 0.18, tilt = 0.22 }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * speed;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2 + tilt, 0.12, 0]}>
      <torusGeometry args={[radius, 0.008, 10, 160]} />
      <meshBasicMaterial color={color} transparent opacity={0.58} />
    </mesh>
  );
}

function Pedestal({ compact = false }) {
  const ring = useRef();
  useFrame((state) => {
    if (ring.current) ring.current.material.opacity = 0.32 + Math.sin(state.clock.elapsedTime * 1.7) * 0.09;
  });
  return (
    <group position={[0, -1.02, 0]}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.9, 1.08, 0.16, 96]} />
        <meshStandardMaterial color="#17121e" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[1.06, 1.06, 0.025, 96]} />
        <meshStandardMaterial color="#392450" metalness={0.75} roughness={0.24} emissive="#9864d8" emissiveIntensity={0.35} />
      </mesh>
      <mesh ref={ring} position={[0, 0.086, 0]}>
        <torusGeometry args={[0.94, 0.012, 8, 120]} />
        <meshBasicMaterial color="#cfadff" transparent opacity={0.38} />
      </mesh>
      {!compact && <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[1.0, 1.1, 0.12, 96]} />
        <meshStandardMaterial color="#0a080e" metalness={0.7} roughness={0.32} />
      </mesh>}
    </group>
  );
}

function Fallback() {
  const ref = useRef();
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * 0.45; });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.62, 1]} />
      <meshStandardMaterial color="#bd98ff" wireframe emissive="#8451d1" emissiveIntensity={1.2} />
    </mesh>
  );
}

function World({ item, compact = false, autoRotate = true }) {
  const group = useRef();
  useFrame((state) => {
    if (group.current && !compact) group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.16) * 0.05;
  });
  return (
    <>
      <color attach="background" args={["#08070b"]} />
      <fog attach="fog" args={["#08070b", 6, 15]} />
      <ambientLight intensity={compact ? 1.2 : 0.8} color="#f4effb" />
      <hemisphereLight intensity={1.25} color="#e6d9ff" groundColor="#100b15" />
      <directionalLight position={[4, 6, 5]} intensity={3.2} color="#fffaff" castShadow />
      <pointLight position={[-3, 1.2, 2]} intensity={24} color="#b88cff" distance={8} />
      <pointLight position={[3, 0, -3]} intensity={30} color="#9b78ff" distance={9} />
      <group ref={group}>
        <Float speed={compact ? 1.1 : 1.25} rotationIntensity={compact ? 0.12 : 0.16} floatIntensity={compact ? 0.16 : 0.22}>
          <Suspense fallback={<Fallback />}>
            <Asset asset={item.asset} scale={item.scale || 1} position={item.position || [0, 0, 0]} autoRotate={autoRotate} />
          </Suspense>
        </Float>
        {!compact && <><Halo radius={1.68} color="#c8a9ff" speed={0.16} tilt={0.18} /><Halo radius={1.94} color="#9360ef" speed={-0.12} tilt={-0.12} /></>}
      </group>
      <Pedestal compact={compact} />
      <ContactShadows position={[0, -1.14, 0]} opacity={0.48} scale={4.5} blur={2.2} far={3} />
      {!compact && <><Stars radius={36} depth={22} count={850} factor={3.2} saturation={0.55} fade speed={0.4} /><Sparkles count={85} scale={[5.5, 4.5, 4.5]} size={2.1} speed={0.24} opacity={0.54} color="#bd98ff" /></>}
      <Environment preset="studio" />
    </>
  );
}

export function HeroScene({ item }) {
  return (
    <SceneErrorBoundary>
    <Canvas
      shadows
      dpr={[1, 1.7]}
      camera={{ position: [0, 0.2, 5.3], fov: 36 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.18; }}
    >
      <World item={item} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.075} enablePan={false} minDistance={3.5} maxDistance={8} minPolarAngle={Math.PI * 0.22} maxPolarAngle={Math.PI * 0.78} autoRotate autoRotateSpeed={0.38} />
      <EffectComposer multisampling={4}>
        <Bloom intensity={0.75} luminanceThreshold={0.22} luminanceSmoothing={0.86} mipmapBlur />
        <Vignette eskil={false} offset={0.12} darkness={0.72} />
      </EffectComposer>
    </Canvas>
    </SceneErrorBoundary>
  );
}

export function ModelPreview({ item, detail = false }) {
  return (
    <SceneErrorBoundary>
    <Canvas
      dpr={detail ? [1, 1.5] : [1, 1.2]}
      camera={{ position: [0, 0.05, detail ? 4.2 : 3.8], fov: detail ? 38 : 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; }}
    >
      <World item={item} compact />
      <OrbitControls makeDefault enablePan={false} enableZoom={detail} autoRotate={!detail} autoRotateSpeed={0.8} minDistance={2} maxDistance={7} />
    </Canvas>
    </SceneErrorBoundary>
  );
}
