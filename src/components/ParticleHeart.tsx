"use client";

import { useRef, useState, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";
import MatrixBackground from "./MatrixBackground";

interface ParticleHeartProps {
  onComplete?: () => void;
}

type ParticlePhase = "heart" | "happy" | "birthday" | "todieplinh" | "fulltext";

interface ParticleData {
  position: THREE.Vector3;
  target: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
}

function ParticleSystem({ phase }: { phase: ParticlePhase }) {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 3000; // Reduced for better performance
  const particleDataRef = useRef<ParticleData[]>([]);

  // Generate 3D heart shape using parametric equations
  const generateHeartPositions = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    const scale = 0.15;

    // Parametric heart equation for beautiful 2D heart shape
    // x = 16sin³(t)
    // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
    // Then extrude in z direction for 3D effect

    const tSteps = 100; // Resolution for heart curve
    const zLayers = 30; // Number of z layers for 3D effect

    for (let i = 0; i <= tSteps; i++) {
      const t = (i / tSteps) * 2 * Math.PI;

      // Parametric heart equation
      const x = 16 * Math.pow(Math.sin(t), 3) * scale;
      const y =
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
        scale;

      // Create multiple z layers for 3D effect
      for (let z = 0; z < zLayers; z++) {
        const zPos = (z / zLayers - 0.5) * 1.5; // Z from -0.75 to 0.75

        // Add some random variation within each layer
        const variations = 8;
        for (let v = 0; v < variations; v++) {
          const offsetX = (Math.random() - 0.5) * 0.3;
          const offsetY = (Math.random() - 0.5) * 0.3;
          const offsetZ = (Math.random() - 0.5) * 0.2;

          positions.push(
            new THREE.Vector3(
              x + offsetX,
              y + offsetY - 0.5, // Center the heart
              zPos + offsetZ,
            ),
          );
        }
      }
    }

    // Fill the interior with some particles
    for (let i = 0; i < 500; i++) {
      const t = Math.random() * 2 * Math.PI;
      const r = Math.random() * 0.8; // Interior radius factor

      const x = 16 * Math.pow(Math.sin(t), 3) * scale * r;
      const y =
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
          scale *
          r -
        0.5;
      const z = (Math.random() - 0.5) * 1.0;

      positions.push(new THREE.Vector3(x, y, z));
    }

    // Return exact number of particles needed
    const shuffled = positions.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, particleCount);
  }, [particleCount]);

  // Generate 3D text positions using canvas
  const generateTextPositions = (text: string): THREE.Vector3[] => {
    const positions: THREE.Vector3[] = [];
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return positions;

    // Increased canvas size to prevent clipping long text
    canvas.width = 1600; // Increased from 1200
    canvas.height = 800; // Increased from 600

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";

    // Check if text has multiple lines
    const lines = text.split("\n");
    const isMultiLine = lines.length > 1;

    // Adjust font size for longer text or multi-line text
    const fontSize = isMultiLine ? 160 : text.length > 8 ? 180 : 200;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Render text with better anti-aliasing
    ctx.imageSmoothingEnabled = true;

    if (isMultiLine) {
      // Render multiple lines with proper spacing
      const lineHeight = fontSize * 1.2;
      const totalHeight = lineHeight * lines.length;
      const startY = (canvas.height - totalHeight) / 2 + fontSize / 2;

      lines.forEach((line, index) => {
        const y = startY + index * lineHeight;
        ctx.fillText(line, canvas.width / 2, y);
        ctx.strokeStyle = "white";
        ctx.lineWidth = 4;
        ctx.strokeText(line, canvas.width / 2, y);
      });
    } else {
      // Single line rendering
      ctx.fillText(text, canvas.width / 2, canvas.height / 2);
      ctx.strokeStyle = "white";
      ctx.lineWidth = 4;
      ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
    }

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Create a cleaned data array to remove noise
    const cleanedData = new Uint8Array(data.length);
    cleanedData.set(data);

    // First pass: Remove isolated pixels (noise reduction)
    for (let y = 2; y < canvas.height - 2; y += 1) {
      for (let x = 2; x < canvas.width - 2; x += 1) {
        const i = (y * canvas.width + x) * 4;
        if (data[i + 3] > 240) {
          // Strong alpha
          // Count neighboring pixels with alpha
          let neighborCount = 0;
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx === 0 && dy === 0) continue;
              const ni = ((y + dy) * canvas.width + (x + dx)) * 4;
              if (ni >= 0 && ni < data.length && data[ni + 3] > 150) {
                neighborCount++;
              }
            }
          }

          // Remove isolated pixels (less than 3 neighbors)
          if (neighborCount < 3) {
            cleanedData[i + 3] = 0;
          }
        }
      }
    }

    // Enhanced sampling with noise-filtered data
    const step = 2;
    const contourPositions: THREE.Vector3[] = [];
    const interiorPositions: THREE.Vector3[] = [];

    // Reduced boundary margin to capture edge text
    const margin = step; // Reduced from step * 2
    for (let y = margin; y < canvas.height - margin; y += step) {
      for (let x = margin; x < canvas.width - margin; x += step) {
        const i = (y * canvas.width + x) * 4;
        const alpha = cleanedData[i + 3]; // Use cleaned data

        if (alpha > 240) {
          // Higher threshold for cleaner text
          // Adjusted scale for larger canvas - maintain same relative size
          const px = (x / canvas.width - 0.5) * 16; // Increased from 12
          const py = -(y / canvas.height - 0.5) * 8; // Increased from 6
          const pz = (Math.random() - 0.5) * 0.3; // Even less Z variation

          // Enhanced contour detection
          let isContour = false;
          let emptyNeighbors = 0;

          for (let dy = -step; dy <= step; dy += step) {
            for (let dx = -step; dx <= step; dx += step) {
              if (dx === 0 && dy === 0) continue;
              const ni = ((y + dy) * canvas.width + (x + dx)) * 4;
              if (ni >= 0 && ni < cleanedData.length) {
                if (cleanedData[ni + 3] < 50) {
                  emptyNeighbors++;
                }
              }
            }
          }

          isContour = emptyNeighbors > 0;

          const position = new THREE.Vector3(px, py, pz);

          if (isContour) {
            // Add particles for contour reinforcement
            contourPositions.push(position);
            if (emptyNeighbors > 2) {
              // Strong edge
              contourPositions.push(new THREE.Vector3(px + 0.01, py, pz));
              contourPositions.push(new THREE.Vector3(px, py + 0.01, pz));
            }
          } else {
            // Interior fill with controlled sampling
            interiorPositions.push(position);

            // Controlled sub-pixel sampling
            if (Math.random() < 0.2) {
              interiorPositions.push(
                new THREE.Vector3(
                  px + (Math.random() - 0.5) * 0.05,
                  py + (Math.random() - 0.5) * 0.05,
                  pz,
                ),
              );
            }
          }
        }
      }
    }

    // Combine contour and interior positions with proper weighting
    const allPositions = [...contourPositions, ...interiorPositions];

    // Downsample intelligently, preserving contours
    const finalPositions: THREE.Vector3[] = [];

    // Always include all contour particles (up to limit)
    const maxContourParticles = Math.min(
      contourPositions.length,
      Math.floor(particleCount * 0.4),
    );
    finalPositions.push(...contourPositions.slice(0, maxContourParticles));

    // Fill remaining with interior particles
    const remainingSlots = particleCount - finalPositions.length;
    const interiorStep = Math.max(
      1,
      Math.floor(interiorPositions.length / remainingSlots),
    );

    for (
      let i = 0;
      i < interiorPositions.length && finalPositions.length < particleCount;
      i += interiorStep
    ) {
      finalPositions.push(interiorPositions[i]);
    }

    // Fill any remaining slots with distributed positions
    while (finalPositions.length < particleCount) {
      finalPositions.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 16, // Updated from 12
          (Math.random() - 0.5) * 8, // Updated from 6
          (Math.random() - 0.5) * 0.5, // Reduced Z variation
        ),
      );
    }

    return finalPositions;
  };

  // Initialize particles with improved setup
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const targetPositions = generateHeartPositions;

    particleDataRef.current = [];

    for (let i = 0; i < particleCount; i++) {
      const target = targetPositions[i] || new THREE.Vector3(0, 0, 0);

      // Start particles from random scattered positions
      const particle: ParticleData = {
        position: new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
        ),
        target: target.clone(),
        velocity: new THREE.Vector3(0, 0, 0),
        color: new THREE.Color(0xff69b4), // Hot pink for heart
      };

      positions[i * 3] = particle.position.x;
      positions[i * 3 + 1] = particle.position.y;
      positions[i * 3 + 2] = particle.position.z;

      colors[i * 3] = particle.color.r;
      colors[i * 3 + 1] = particle.color.g;
      colors[i * 3 + 2] = particle.color.b;

      particleDataRef.current.push(particle);
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    return geo;
  }, [generateHeartPositions, particleCount]);

  // Update targets when phase changes
  useEffect(() => {
    let newTargets: THREE.Vector3[] = [];

    if (phase === "heart") {
      newTargets = generateHeartPositions;
    } else if (phase === "happy") {
      newTargets = generateTextPositions("HAPPY");
    } else if (phase === "birthday") {
      newTargets = generateTextPositions("BIRTHDAY");
    } else if (phase === "todieplinh") {
      newTargets = generateTextPositions("TO DIEP LINH");
    } else if (phase === "fulltext") {
      newTargets = generateTextPositions("HAPPY BIRTHDAY\nTO\nDIEP LINH");
    }

    // Update particle targets with smooth transition
    particleDataRef.current.forEach((particle, i) => {
      if (newTargets[i]) {
        particle.target.copy(newTargets[i]);

        // Keep the beautiful pink color for all phases
        particle.color.setHex(0xff69b4); // Hot pink for everything

        // Add small random velocity for dynamic movement
        particle.velocity.set(
          (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.1,
        );
      }
    });
  }, [phase, generateHeartPositions]);

  // Smooth animation loop
  useFrame((state) => {
    if (!particlesRef.current) return;

    const positions = particlesRef.current.geometry.attributes.position
      .array as Float32Array;
    const colors = particlesRef.current.geometry.attributes.color
      .array as Float32Array;

    particleDataRef.current.forEach((particle, i) => {
      // Smooth attraction to target with reduced drift
      const dx = particle.target.x - particle.position.x;
      const dy = particle.target.y - particle.position.y;
      const dz = particle.target.z - particle.position.z;

      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const force = Math.min(distance * 0.03, 0.08); // Slightly stronger attraction

      particle.velocity.x += dx * force;
      particle.velocity.y += dy * force;
      particle.velocity.z += dz * force;

      // Apply stronger damping to reduce drift
      particle.velocity.multiplyScalar(0.75); // Increased from 0.85

      // Update position
      particle.position.add(particle.velocity);

      // Update buffer arrays
      positions[i * 3] = particle.position.x;
      positions[i * 3 + 1] = particle.position.y;
      positions[i * 3 + 2] = particle.position.z;

      // Animated shimmer effect
      const shimmer =
        0.7 + Math.sin(state.clock.elapsedTime * 2 + i * 0.05) * 0.3;
      colors[i * 3] = particle.color.r * shimmer;
      colors[i * 3 + 1] = particle.color.g * shimmer;
      colors[i * 3 + 2] = particle.color.b * shimmer;
    });

    particlesRef.current.geometry.attributes.position.needsUpdate = true;
    particlesRef.current.geometry.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <primitive object={geometry} attach="geometry" />
      <pointsMaterial
        size={0.15} // Tăng từ 0.08 để particle to hơn
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function ParticleHeart({ onComplete }: ParticleHeartProps) {
  const [particlePhase, setParticlePhase] = useState<ParticlePhase>("heart");

  const handleSkipToHappy = () => {
    setParticlePhase("happy");
  };

  const handleSkipToBirthday = () => {
    setParticlePhase("birthday");
  };

  const handleSkipToDiepLinh = () => {
    setParticlePhase("todieplinh");
  };

  const handleSkipToFullText = () => {
    setParticlePhase("fulltext");
  };

  const handleComplete = () => {
    if (onComplete) {
      onComplete();
    }
  };

  return (
    <>
      <div className="absolute inset-0 w-full h-full bg-black">
        {/* Matrix background with same opacity as countdown */}
        <MatrixBackground opacity={0.08} />

        <Canvas camera={{ position: [0, 0, 8], fov: 60 }}>
          <ambientLight intensity={0.6} />
          <pointLight position={[5, 5, 5]} intensity={0.8} />
          <pointLight position={[-5, -5, 5]} intensity={0.4} color="#ff69b4" />
          <ParticleSystem phase={particlePhase} />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableRotate={true} // Always allow drag rotation
            autoRotate={false} // Disable auto-rotate
            maxPolarAngle={Math.PI}
            minPolarAngle={0}
          />
        </Canvas>
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 text-[#ff69b4] text-xl font-mono pointer-events-none text-center"
      >
        {particlePhase === "heart" && <span>💖✨</span>}
        {particlePhase === "happy" && <span>💝 HAPPY 🎉</span>}
        {particlePhase === "birthday" && <span>🎂 BIRTHDAY 🌟</span>}
        {particlePhase === "todieplinh" && <span>💕 TO DIEP LINH 💖</span>}
        {particlePhase === "fulltext" && (
          <div className="text-center leading-tight">
            <div>🎉 HAPPY BIRTHDAY 🎉</div>
            <div>TO</div>
            <div>💖 DIEP LINH 💖</div>
          </div>
        )}
      </motion.div>

      {/* Skip button for heart phase */}
      {particlePhase === "heart" && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          onClick={handleSkipToHappy}
          className="absolute bottom-8 right-8 px-6 py-3 text-sm font-mono border border-[#ff69b4]/50 text-[#ff69b4]/70 bg-black/80 hover:bg-[#ff69b4]/20 hover:text-[#ff69b4] hover:border-[#ff69b4] transition-all duration-300 backdrop-blur-sm pointer-events-auto z-50"
        >
          Típ →
        </motion.button>
      )}

      {/* Skip button for happy phase */}
      {particlePhase === "happy" && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          onClick={handleSkipToBirthday}
          className="absolute bottom-8 right-8 px-6 py-3 text-sm font-mono border border-[#ff69b4]/50 text-[#ff69b4]/70 bg-black/80 hover:bg-[#ff69b4]/20 hover:text-[#ff69b4] hover:border-[#ff69b4] transition-all duration-300 backdrop-blur-sm pointer-events-auto z-50"
        >
          Típ nữaa →
        </motion.button>
      )}

      {/* Skip button for birthday phase */}
      {particlePhase === "birthday" && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          onClick={handleSkipToDiepLinh}
          className="absolute bottom-8 right-8 px-6 py-3 text-sm font-mono border border-[#ff69b4]/50 text-[#ff69b4]/70 bg-black/80 hover:bg-[#ff69b4]/20 hover:text-[#ff69b4] hover:border-[#ff69b4] transition-all duration-300 backdrop-blur-sm pointer-events-auto z-50"
        >
          Típp nữa nữa →
        </motion.button>
      )}

      {/* Skip button for todieplinh phase */}
      {particlePhase === "todieplinh" && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          onClick={handleSkipToFullText}
          className="absolute bottom-8 right-8 px-6 py-3 text-sm font-mono border border-[#ff69b4]/50 text-[#ff69b4]/70 bg-black/80 hover:bg-[#ff69b4]/20 hover:text-[#ff69b4] hover:border-[#ff69b4] transition-all duration-300 backdrop-blur-sm pointer-events-auto z-50"
        >
          Típ lần cúi →
        </motion.button>
      )}

      {/* Complete button for fulltext phase */}
      {particlePhase === "fulltext" && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          onClick={handleComplete}
          className="absolute bottom-8 right-8 px-6 py-3 text-sm font-mono border border-[#ff69b4]/50 text-[#ff69b4]/70 bg-black/80 hover:bg-[#ff69b4]/20 hover:text-[#ff69b4] hover:border-[#ff69b4] transition-all duration-300 backdrop-blur-sm pointer-events-auto z-50"
        >
          Bấm qua ii bất ngờ ó →
        </motion.button>
      )}
    </>
  );
}
