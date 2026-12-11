import React, { useRef, useMemo, Component, ErrorInfo, ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AvatarRigProps {
  currentGloss: string;
  isPlaying: boolean;
  speed: number;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('WebGL / Three.js context issue, falling back to 2D avatar:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function AvatarCharacter({ currentGloss, isPlaying, speed }: AvatarRigProps) {
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const torsoRef = useRef<THREE.Group>(null);

  // Right arm joints
  const rShoulderRef = useRef<THREE.Group>(null);
  const rElbowRef = useRef<THREE.Group>(null);
  const rHandRef = useRef<THREE.Mesh>(null);

  // Left arm joints
  const lShoulderRef = useRef<THREE.Group>(null);
  const lElbowRef = useRef<THREE.Group>(null);
  const lHandRef = useRef<THREE.Mesh>(null);

  // Reusable pastel materials
  const skinMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#F4BA89',
    roughness: 0.45,
    metalness: 0.05
  }), []);

  const clothMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#7764F7', // Primary soft purple shirt
    roughness: 0.55
  }), []);

  const accentMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#C9D5FF', // Pastel periwinkle collar
    roughness: 0.5
  }), []);

  const hairMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#273449', // Soft dark navy hair
    roughness: 0.85
  }), []);

  const eyeMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.1
  }), []);

  const pupilMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#172B4D'
  }), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed;

    // 1. Natural idle breathing
    if (torsoRef.current) {
      torsoRef.current.position.y = Math.sin(t * 1.8) * 0.02;
    }

    // 2. Natural blinking
    const blinkCycle = Math.sin(t * 0.8);
    const eyeScaleY = blinkCycle > 0.96 ? 0.1 : 1.0;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY;
      rightEyeRef.current.scale.y = eyeScaleY;
    }

    // 3. Target joint rotations based on current gloss
    let targetHeadRot = { x: 0, y: 0, z: 0 };
    let targetRShoulder = { x: 0.2, y: 0, z: -0.3 };
    let targetRElbow = { x: 0.6, y: 0, z: 0.2 };
    let targetLShoulder = { x: 0.2, y: 0, z: 0.3 };
    let targetLElbow = { x: 0.6, y: 0, z: -0.2 };

    const gloss = currentGloss.toUpperCase();

    if (gloss === 'APPLICANT') {
      targetHeadRot = { x: 0.15, y: 0, z: 0 };
      targetRShoulder = { x: 1.1, y: -0.4, z: -0.6 };
      targetRElbow = { x: 1.4, y: 0.5, z: 0.3 };
    } else if (gloss === 'PROMISE') {
      targetHeadRot = { x: Math.sin(t * 6) * 0.1 + 0.1, y: 0, z: 0 };
      targetRShoulder = { x: 1.5, y: -0.2, z: -0.4 };
      targetRElbow = { x: 1.6, y: 0.6, z: 0.4 };
    } else if (gloss === 'SIGN') {
      targetLShoulder = { x: 1.1, y: 0.3, z: 0.4 };
      targetLElbow = { x: 1.2, y: -0.4, z: -0.3 };
      targetRShoulder = { x: 1.1, y: -0.2, z: -0.4 };
      targetRElbow = { x: 1.3 + Math.sin(t * 8) * 0.15, y: 0.3, z: 0.2 };
    } else if (gloss === 'DOCUMENT') {
      targetLShoulder = { x: 1.2, y: 0.3, z: 0.5 };
      targetLElbow = { x: 1.1, y: -0.3, z: -0.2 };
      targetRShoulder = { x: 1.2, y: -0.3, z: -0.5 };
      targetRElbow = { x: 1.1, y: 0.3, z: 0.2 };
    } else if (gloss === 'MONEY') {
      targetRShoulder = { x: 1.2, y: -0.2, z: -0.3 };
      targetRElbow = { x: 1.5, y: 0.2 + Math.sin(t * 12) * 0.1, z: 0.3 };
    } else if (gloss === 'PHONE') {
      targetHeadRot = { x: 0, y: 0, z: -0.15 };
      targetRShoulder = { x: 1.7, y: -0.3, z: -0.7 };
      targetRElbow = { x: 1.8, y: 0.8, z: 0.6 };
    } else if (gloss === 'HELLO') {
      targetRShoulder = { x: 1.6, y: -0.3, z: -0.6 };
      targetRElbow = { x: 1.4, y: Math.sin(t * 8) * 0.3, z: 0.5 };
    } else if (gloss === 'CHECKBOX') {
      targetHeadRot = { x: 0.15, y: 0, z: 0 };
      targetRShoulder = { x: 1.3, y: -0.1, z: -0.3 };
      targetRElbow = { x: 1.1 + Math.sin(t * 5) * 0.2, y: Math.cos(t * 5) * 0.2, z: 0.2 };
    } else if (gloss === 'HELP') {
      targetLShoulder = { x: 1.0, y: 0.2, z: 0.3 };
      targetLElbow = { x: 1.2, y: -0.2, z: -0.2 };
      targetRShoulder = { x: 1.0, y: -0.2, z: -0.3 };
      targetRElbow = { x: 1.3, y: 0.2, z: 0.2 };
    } else if (gloss === 'AADHAAR') {
      targetLShoulder = { x: 1.1, y: 0.2, z: 0.3 };
      targetLElbow = { x: 1.3, y: -0.2, z: -0.2 };
      targetRShoulder = { x: 1.1, y: -0.2, z: -0.3 };
      targetRElbow = { x: 1.3, y: 0.2, z: 0.2 };
    } else if (gloss === 'SUBMIT' || gloss === 'RELEASE') {
      targetLShoulder = { x: 1.2, y: 0.2, z: 0.2 };
      targetLElbow = { x: 0.8, y: -0.1, z: -0.1 };
      targetRShoulder = { x: 1.2, y: -0.2, z: -0.2 };
      targetRElbow = { x: 0.8, y: 0.1, z: 0.1 };
    }

    const lerpSpeed = 0.12;

    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetHeadRot.x, lerpSpeed);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetHeadRot.y, lerpSpeed);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetHeadRot.z, lerpSpeed);
    }

    if (rShoulderRef.current) {
      rShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rShoulderRef.current.rotation.x, targetRShoulder.x, lerpSpeed);
      rShoulderRef.current.rotation.y = THREE.MathUtils.lerp(rShoulderRef.current.rotation.y, targetRShoulder.y, lerpSpeed);
      rShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rShoulderRef.current.rotation.z, targetRShoulder.z, lerpSpeed);
    }

    if (rElbowRef.current) {
      rElbowRef.current.rotation.x = THREE.MathUtils.lerp(rElbowRef.current.rotation.x, targetRElbow.x, lerpSpeed);
      rElbowRef.current.rotation.y = THREE.MathUtils.lerp(rElbowRef.current.rotation.y, targetRElbow.y, lerpSpeed);
      rElbowRef.current.rotation.z = THREE.MathUtils.lerp(rElbowRef.current.rotation.z, targetRElbow.z, lerpSpeed);
    }

    if (lShoulderRef.current) {
      lShoulderRef.current.rotation.x = THREE.MathUtils.lerp(lShoulderRef.current.rotation.x, targetLShoulder.x, lerpSpeed);
      lShoulderRef.current.rotation.y = THREE.MathUtils.lerp(lShoulderRef.current.rotation.y, targetLShoulder.y, lerpSpeed);
      lShoulderRef.current.rotation.z = THREE.MathUtils.lerp(lShoulderRef.current.rotation.z, targetLShoulder.z, lerpSpeed);
    }

    if (lElbowRef.current) {
      lElbowRef.current.rotation.x = THREE.MathUtils.lerp(lElbowRef.current.rotation.x, targetLElbow.x, lerpSpeed);
      lElbowRef.current.rotation.y = THREE.MathUtils.lerp(lElbowRef.current.rotation.y, targetLElbow.y, lerpSpeed);
      lElbowRef.current.rotation.z = THREE.MathUtils.lerp(lElbowRef.current.rotation.z, targetLElbow.z, lerpSpeed);
    }
  });

  return (
    <group position={[0, -0.6, 0]}>
      {/* Torso */}
      <group ref={torsoRef}>
        <mesh position={[0, 0.45, 0]} material={clothMaterial}>
          <boxGeometry args={[0.55, 0.65, 0.3]} />
        </mesh>
        <mesh position={[0, 0.76, 0.05]} material={accentMaterial}>
          <boxGeometry args={[0.25, 0.08, 0.22]} />
        </mesh>
      </group>

      {/* Head Group */}
      <group ref={headRef} position={[0, 0.95, 0]}>
        <mesh material={skinMaterial}>
          <sphereGeometry args={[0.22, 32, 32]} />
        </mesh>
        <mesh position={[0, 0.08, -0.04]} material={hairMaterial}>
          <sphereGeometry args={[0.23, 24, 24]} />
        </mesh>
        <mesh ref={leftEyeRef} position={[-0.08, 0.04, 0.19]} material={eyeMaterial}>
          <sphereGeometry args={[0.035, 16, 16]} />
          <mesh position={[0, 0, 0.02]} material={pupilMaterial}>
            <sphereGeometry args={[0.018, 16, 16]} />
          </mesh>
        </mesh>
        <mesh ref={rightEyeRef} position={[0.08, 0.04, 0.19]} material={eyeMaterial}>
          <sphereGeometry args={[0.035, 16, 16]} />
          <mesh position={[0, 0, 0.02]} material={pupilMaterial}>
            <sphereGeometry args={[0.018, 16, 16]} />
          </mesh>
        </mesh>
        <mesh position={[0, -0.01, 0.22]} material={skinMaterial}>
          <coneGeometry args={[0.025, 0.06, 16]} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rShoulderRef} position={[0.34, 0.72, 0]}>
        <mesh position={[0, -0.16, 0]} material={clothMaterial}>
          <cylinderGeometry args={[0.06, 0.055, 0.32, 16]} />
        </mesh>
        <group ref={rElbowRef} position={[0, -0.32, 0]}>
          <mesh position={[0, -0.14, 0]} material={skinMaterial}>
            <cylinderGeometry args={[0.05, 0.045, 0.28, 16]} />
          </mesh>
          <mesh ref={rHandRef} position={[0, -0.32, 0]} material={skinMaterial}>
            <boxGeometry args={[0.09, 0.12, 0.03]} />
          </mesh>
        </group>
      </group>

      {/* Left Arm */}
      <group ref={lShoulderRef} position={[-0.34, 0.72, 0]}>
        <mesh position={[0, -0.16, 0]} material={clothMaterial}>
          <cylinderGeometry args={[0.06, 0.055, 0.32, 16]} />
        </mesh>
        <group ref={lElbowRef} position={[0, -0.32, 0]}>
          <mesh position={[0, -0.14, 0]} material={skinMaterial}>
            <cylinderGeometry args={[0.05, 0.045, 0.28, 16]} />
          </mesh>
          <mesh ref={lHandRef} position={[0, -0.32, 0]} material={skinMaterial}>
            <boxGeometry args={[0.09, 0.12, 0.03]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function SignBridgeAvatarCanvas({
  currentGloss,
  isPlaying,
  speed = 1.0
}: {
  currentGloss: string;
  isPlaying: boolean;
  speed?: number;
}) {
  const fallback2D = (
    <div className="w-full h-full flex flex-col items-center justify-center p-4">
      <div className="w-16 h-16 rounded-2xl bg-[#E9DFFF] border border-[#7764F7] flex items-center justify-center text-xl font-black text-[#7764F7] mb-2 animate-pulse">
        {currentGloss.charAt(0)}
      </div>
      <span className="text-xs font-bold text-[#172B4D]">{currentGloss}</span>
    </div>
  );

  return (
    <div className="w-full h-full relative">
      <WebGLErrorBoundary fallback={fallback2D}>
        <Canvas
          camera={{ position: [0, 0.3, 1.8], fov: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
        >
          <ambientLight intensity={1.4} />
          <directionalLight position={[2, 3, 2]} intensity={1.2} color="#FFFFFF" />
          <directionalLight position={[-2, 1, -1]} intensity={0.8} color="#C9D5FF" />
          <AvatarCharacter currentGloss={currentGloss} isPlaying={isPlaying} speed={speed} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
