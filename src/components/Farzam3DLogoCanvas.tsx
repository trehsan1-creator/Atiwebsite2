import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Farzam3DLogoCanvasProps {
  className?: string;
  autoRotateSpeed?: number;
}

/**
 * 116 high-fidelity boundary vertices traced directly from the user's authentic
 * Persian Farzam 3D brand asset (media_1794297484131_d1b201bd.png).
 *
 * This geometry includes:
 * 1. Top horizontal bar
 * 2. Left curved aerodynamic shoulder and vertical leg
 * 3. Rounded bottom base pads
 * 4. Middle structural stem
 * 5. SOLID sweeping aerodynamic wedge / wing on the right (eliminating all hollow voids)
 * 6. Precision inner notch curves
 */
const FARZAM_SOLID_POINTS: [number, number][] = [
  [723, 4], [715, 0], [331, 0], [296, 7], [282, 12],
  [279, 12], [276, 14], [273, 14], [241, 27], [212, 42],
  [175, 66], [145, 90], [111, 123], [96, 140], [73, 170],
  [44, 217], [25, 258], [19, 277], [17, 280], [17, 283],
  [13, 293], [7, 316], [6, 326], [3, 338], [3, 344],
  [2, 345], [1, 363], [0, 364], [0, 993], [5, 1005],
  [13, 1014], [24, 1020], [33, 1022], [44, 1021], [50, 1019],
  [57, 1015], [65, 1007], [71, 995], [71, 990], [72, 989],
  [72, 426], [76, 413], [81, 405], [93, 394], [107, 388],
  [112, 387], [332, 387], [342, 390], [349, 394], [359, 403],
  [365, 412], [369, 424], [369, 432], [370, 433], [370, 994],
  [372, 1001], [379, 1012], [389, 1019], [396, 1021], [404, 1021],
  [416, 1017], [425, 1011], [456, 981], [497, 936], [537, 887],
  [566, 848], [603, 793], [643, 725], [672, 667], [692, 620],
  [710, 569], [710, 566], [720, 534], [720, 530], [722, 526],
  [725, 509], [727, 504], [728, 494], [730, 489], [730, 484],
  [732, 477], [732, 471], [735, 456], [735, 448], [736, 447],
  [736, 439], [737, 438], [737, 426], [738, 425], [737, 407],
  [733, 399], [726, 392], [716, 388], [709, 388], [708, 387],
  [406, 387], [397, 384], [388, 379], [375, 365], [372, 359],
  [369, 348], [369, 108], [374, 94], [378, 88], [387, 79],
  [395, 74], [409, 70], [706, 70], [711, 69], [721, 65],
  [731, 56], [736, 47], [738, 40], [738, 28], [735, 18],
  [732, 13],
];

export const Farzam3DLogoCanvas: React.FC<Farzam3DLogoCanvasProps> = ({
  className = '',
  autoRotateSpeed = 0.007,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationFrameId: number;
    let width = container.clientWidth || 300;
    let height = container.clientHeight || 340;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // 4. Lights: 360-degree studio ambient and fill setup to guarantee vibrant Navy Blue (سورمه‌ای) from all angles
    const hemiLight = new THREE.HemisphereLight(0x78abdf, 0x143552, 2.8);
    scene.add(hemiLight);

    const ambientLight = new THREE.AmbientLight(0x204c75, 2.0);
    scene.add(ambientLight);

    // Key front light
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    // Front-left technological blue fill light
    const cyanLight = new THREE.DirectionalLight(0x56b4f7, 2.4);
    cyanLight.position.set(-7, 3, 6);
    scene.add(cyanLight);

    // Back fill light (keeps the back face vibrant navy as it rotates 360°)
    const backFillLight = new THREE.DirectionalLight(0x2d6d9e, 3.0);
    backFillLight.position.set(0, 4, -8);
    scene.add(backFillLight);

    // Signature Farzam orange rim light from the side-rear
    const orangeRimLight = new THREE.DirectionalLight(0xf26422, 2.6);
    orangeRimLight.position.set(-6, -4, -5);
    scene.add(orangeRimLight);

    const orangeTopRim = new THREE.DirectionalLight(0xff7b3d, 1.8);
    orangeTopRim.position.set(6, 6, -6);
    scene.add(orangeTopRim);

    // 5. Solid Volumetric Geometry constructed directly from authentic brand vertices
    const group = new THREE.Group();
    scene.add(group);

    try {
      const shape = new THREE.Shape();
      shape.moveTo(FARZAM_SOLID_POINTS[0][0], FARZAM_SOLID_POINTS[0][1]);
      for (let i = 1; i < FARZAM_SOLID_POINTS.length; i++) {
        shape.lineTo(FARZAM_SOLID_POINTS[i][0], FARZAM_SOLID_POINTS[i][1]);
      }
      shape.closePath();

      const extrudeSettings: THREE.ExtrudeGeometryOptions = {
        depth: 54,
        bevelEnabled: true,
        bevelSegments: 5,
        steps: 1,
        bevelSize: 5.5,
        bevelThickness: 5.5,
      };

      const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      geometry.center();
      // SVG Y coordinates point downwards; invert Y to render upright
      geometry.scale(0.0036, -0.0036, 0.0036);

      // Material: Rich, vibrant Persian Navy Blue (سورمه‌ای شیک و لوکس سازمانی با جلای براق)
      const material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#204c75'),
        emissive: new THREE.Color('#143552'),
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.12,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
        reflectivity: 0.7,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(geometry, material);
      group.add(mesh);
    } catch (e) {
      console.error('Failed to construct solid 3D logo geometry:', e);
    }

    // 6. Interactive controls (Touch & Mouse Drag)
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let velocityX = 0;
    let velocityY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      velocityX = 0;
      velocityY = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointerX;
      const dy = e.clientY - prevPointerY;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;

      group.rotation.y += dx * 0.01;
      group.rotation.x = Math.max(-0.4, Math.min(0.4, group.rotation.x + dy * 0.01));

      velocityX = dx * 0.01;
      velocityY = dy * 0.01;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const domElement = renderer.domElement;
    domElement.style.touchAction = 'none';
    domElement.style.cursor = 'grab';

    domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 7. Render Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (!isDragging) {
        // Dampen manual drag velocity
        velocityX *= 0.95;
        velocityY *= 0.95;
        group.rotation.y += velocityX;
        group.rotation.x += velocityY;

        // Auto-rotation 360 degrees very slowly
        group.rotation.y += autoRotateSpeed;

        // Soft natural return of tilt X towards 0.05
        group.rotation.x += (0.05 - group.rotation.x) * 0.02;

        // Gentle floating levitation
        group.position.y = Math.sin(elapsedTime * 1.6) * 0.08;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 8. Responsive Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0) {
          camera.aspect = newW / newH;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);
        }
      }
    });

    resizeObserver.observe(container);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      resizeObserver.disconnect();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [autoRotateSpeed]);

  return (
    <div
      ref={mountRef}
      className={`relative w-full h-full flex items-center justify-center select-none ${className}`}
      aria-label="نشان سه‌بعدی توپر، تعاملی و چرخان ۳۶۰ درجه آتی‌فرزام"
    />
  );
};
