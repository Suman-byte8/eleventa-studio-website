import { C } from "./util";

/* five shared geometries and five materials over one PMREM environment */
export function makeGeo(THREE, RoundedBoxGeometry) {
  const S = 1.0;
  return {
    cube: new RoundedBoxGeometry(1.15 * S, 1.15 * S, 1.15 * S, 6, 0.3 * S),
    brick: new RoundedBoxGeometry(2.3 * S, 1.15 * S, 1.15 * S, 6, 0.3 * S),
    ring: new THREE.TorusGeometry(0.62 * S, 0.3 * S, 28, 64),
    capsule: new THREE.CapsuleGeometry(0.44 * S, 1.15 * S, 12, 28),
    pebble: (() => {
      const g = new THREE.SphereGeometry(0.74 * S, 48, 32);
      g.scale(1, 0.64, 0.88);
      return g;
    })(),
  };
}

/* glossy burgundy, satin cream, matte white, piano-black ink, soft coral */
export function makeMats(THREE, env) {
  return {
    burgundy: new THREE.MeshPhysicalMaterial({ color: C.burgundy, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06, envMap: env, envMapIntensity: 0.7 }),
    cream: new THREE.MeshPhysicalMaterial({ color: C.cream, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.25, envMap: env, envMapIntensity: 0.6 }),
    white: new THREE.MeshPhysicalMaterial({ color: C.white, roughness: 0.82, envMap: env, envMapIntensity: 0.5 }),
    ink: new THREE.MeshPhysicalMaterial({ color: C.ink, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, envMap: env, envMapIntensity: 1.2 }),
    coral: new THREE.MeshPhysicalMaterial({ color: C.coral, roughness: 0.6, sheen: 0.8, sheenColor: new THREE.Color(C.coral), sheenRoughness: 0.45, envMap: env, envMapIntensity: 0.5 }),
  };
}
