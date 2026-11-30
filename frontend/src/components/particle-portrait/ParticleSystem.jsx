import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { particleFragmentShader, particleVertexShader } from './ParticleMaterial';

const EMPTY_POINTER = new THREE.Vector2(-10, -10);

const ParticleSystem = ({
  data,
  pointer,
  pointerActive,
  reducedMotion,
  influenceRadius = 0.24,
  interactionStrength = 0.16,
  particleSize = 3.4,
}) => {
  const materialRef = useRef(null);
  const geometry = useMemo(() => {
    if (!data) return null;
    const nextGeometry = new THREE.BufferGeometry();
    nextGeometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    nextGeometry.setAttribute('aColor', new THREE.BufferAttribute(data.colors, 3));
    nextGeometry.setAttribute('aSeed', new THREE.BufferAttribute(data.seeds, 1));
    nextGeometry.setAttribute('aDust', new THREE.BufferAttribute(data.dust, 1));
    nextGeometry.computeBoundingSphere();
    if (nextGeometry.boundingSphere) nextGeometry.boundingSphere.radius += 0.3;
    return nextGeometry;
  }, [data]);
  useEffect(() => () => geometry?.dispose(), [geometry]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uReducedMotion: { value: reducedMotion ? 1 : 0 },
    uPointer: { value: EMPTY_POINTER.clone() },
    uPointerActive: { value: 0 },
    uInfluenceRadius: { value: influenceRadius },
    uInteractionStrength: { value: interactionStrength },
    uPointSize: { value: particleSize },
  }), [influenceRadius, interactionStrength, particleSize, reducedMotion]);

  useFrame(({ clock }) => {
    const material = materialRef.current;
    if (!material) return;
    const shaderUniforms = material.uniforms;
    shaderUniforms.uTime.value = clock.elapsedTime;
    shaderUniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    shaderUniforms.uPointer.value.copy(pointer.current);
    shaderUniforms.uPointerActive.value = pointerActive.current && !reducedMotion ? 1 : 0;
    shaderUniforms.uInfluenceRadius.value = influenceRadius;
    shaderUniforms.uInteractionStrength.value = interactionStrength;
    shaderUniforms.uPointSize.value = particleSize;
  });

  if (!geometry) return null;

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
};

export default ParticleSystem;
