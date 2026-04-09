import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import type { TrajectoryPoint } from "@/types/analysis";

interface Props {
  trajectory: TrajectoryPoint[];
}

function CricketGround() {
  return (
    <group>
      {/* Ground oval - large green field */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[12, 64]} />
        <meshLambertMaterial color="#1a4a1a" />
      </mesh>

      {/* Boundary line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <ringGeometry args={[11.8, 12, 64]} />
        <meshLambertMaterial color="#2a5a2a" />
      </mesh>

      {/* 30-yard circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[6.8, 7, 64]} />
        <meshLambertMaterial color="#2d6b2d" />
      </mesh>

      {/* Pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[1.2, 8]} />
        <meshLambertMaterial color="#b8a87a" />
      </mesh>

      {/* Pitch crease lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 3.4]}>
        <planeGeometry args={[1.4, 0.05]} />
        <meshLambertMaterial color="white" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -3.4]}>
        <planeGeometry args={[1.4, 0.05]} />
        <meshLambertMaterial color="white" />
      </mesh>
    </group>
  );
}

function Stumps({ position }: { position: [number, number, number] }) {
  const stumpColor = "#f5e642";
  const positions: [number, number, number][] = [
    [position[0] - 0.15, position[1], position[2]],
    [position[0], position[1], position[2]],
    [position[0] + 0.15, position[1], position[2]],
  ];

  return (
    <group>
      {positions.map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1] + 0.3, pos[2]]}>
          <cylinderGeometry args={[0.03, 0.03, 0.6, 8]} />
          <meshLambertMaterial color={stumpColor} />
        </mesh>
      ))}
      {/* Bails */}
      <mesh position={[position[0], position[1] + 0.63, position[2]]}>
        <cylinderGeometry args={[0.02, 0.02, 0.38, 8]} rotation={[0, 0, Math.PI / 2]} />
        <meshLambertMaterial color={stumpColor} />
      </mesh>
    </group>
  );
}

function Batsman({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Body */}
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.15, 0.12, 0.8, 8]} />
        <meshLambertMaterial color="#1e40af" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.25, 0]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshLambertMaterial color="#f4d3a3" />
      </mesh>
      {/* Helmet */}
      <mesh position={[0, 1.35, 0]}>
        <sphereGeometry args={[0.2, 12, 6]} />
        <meshLambertMaterial color="#1e3a8a" />
      </mesh>
      {/* Bat */}
      <mesh position={[0.4, 0.6, 0.1]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.08, 0.8, 0.12]} />
        <meshLambertMaterial color="#92400e" />
      </mesh>
    </group>
  );
}

function Bowler({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Body */}
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.14, 0.11, 0.8, 8]} />
        <meshLambertMaterial color="#14532d" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.25, 0]}>
        <sphereGeometry args={[0.17, 12, 12]} />
        <meshLambertMaterial color="#f4d3a3" />
      </mesh>
    </group>
  );
}

function BallAnimation({ trajectory }: { trajectory: TrajectoryPoint[] }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const timeRef = useRef(0);

  const scaledPoints = useMemo(() => {
    if (trajectory.length === 0) return [];
    const xVals = trajectory.map((t) => t.x);
    const yVals = trajectory.map((t) => t.y);
    const minX = Math.min(...xVals), maxX = Math.max(...xVals);
    const minY = Math.min(...yVals), maxY = Math.max(...yVals);
    const rangeX = maxX - minX || 1;
    const rangeY = maxY - minY || 1;

    return trajectory.map((t) => ({
      x: ((t.x - minX) / rangeX) * 8 - 4,
      z: ((t.y - minY) / rangeY) * 7 - 3.5,
      y: (t.z ?? 0) / 30,
    }));
  }, [trajectory]);

  const pathPoints = useMemo(() => {
    if (scaledPoints.length < 2) return null;
    const pts = scaledPoints.map((p) => new THREE.Vector3(p.x, p.y, p.z));
    return new THREE.CatmullRomCurve3(pts);
  }, [scaledPoints]);

  useFrame((_, delta) => {
    if (!meshRef.current || !pathPoints) return;
    timeRef.current += delta * 0.4;
    const t = (timeRef.current % 2.5) / 2.5;
    const pt = pathPoints.getPoint(Math.min(t, 1));
    meshRef.current.position.set(pt.x, pt.y + 0.08, pt.z);
  });

  if (!pathPoints) {
    return (
      <mesh ref={meshRef} position={[0, 1, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshLambertMaterial color="#cc2222" />
      </mesh>
    );
  }

  const tubeGeometry = useMemo(() => {
    if (!pathPoints) return null;
    return new THREE.TubeGeometry(pathPoints, 60, 0.02, 8, false);
  }, [pathPoints]);

  return (
    <group>
      {/* Ball */}
      <mesh ref={meshRef} position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshLambertMaterial color="#cc2222" />
      </mesh>

      {/* Trajectory line */}
      {tubeGeometry && (
        <mesh geometry={tubeGeometry}>
          <meshBasicMaterial color="#34d39960" transparent opacity={0.4} />
        </mesh>
      )}
    </group>
  );
}

function Scene({ trajectory }: { trajectory: TrajectoryPoint[] }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 15, 5]} intensity={0.8} castShadow />
      <directionalLight position={[-8, 10, -5]} intensity={0.3} />

      <PerspectiveCamera makeDefault position={[0, 16, 14]} fov={45} />
      <OrbitControls
        enablePan={false}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={8}
        maxDistance={30}
        target={[0, 0, 0]}
      />

      <CricketGround />
      <Stumps position={[0, 0, 3.5]} />
      <Stumps position={[0, 0, -3.5]} />
      <Batsman position={[0, 0, 3]} />
      <Bowler position={[0, 0, -4.5]} />
      <BallAnimation trajectory={trajectory} />
    </>
  );
}

export default function StadiumVisualization({ trajectory }: Props) {
  return (
    <Canvas
      data-testid="stadium-3d"
      style={{ background: "hsl(220 15% 8%)" }}
      shadows
    >
      <Scene trajectory={trajectory} />
    </Canvas>
  );
}
