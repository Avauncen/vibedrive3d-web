"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three-stdlib";
import { OrbitControls } from "three-stdlib";

export default function VibeDrive3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let renderer: THREE.WebGLRenderer;
    let controls: OrbitControls;

    const initThreeJS = async () => {
      try {
        // Scene setup
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf5f5f5);
        sceneRef.current = scene;

        // Camera setup
        camera = new THREE.PerspectiveCamera(
          60,
          mountRef.current!.clientWidth / mountRef.current!.clientHeight,
          0.1,
          1000
        );
        camera.position.set(0, 3, 8);

        // Renderer setup
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(mountRef.current!.clientWidth, mountRef.current!.clientHeight);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        rendererRef.current = renderer;
        mountRef.current!.appendChild(renderer.domElement);

        // Controls setup
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableZoom = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0xffffff, 1, 100);
        pointLight.position.set(10, 10, 10);
        pointLight.castShadow = true;
        scene.add(pointLight);

        // Ground plane
        const groundGeometry = new THREE.PlaneGeometry(20, 20);
        const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x999999 });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -1;
        ground.receiveShadow = true;
        scene.add(ground);

        // Load vehicle model
        const loader = new GLTFLoader();
        try {
            const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
            loader.load(
              "/models/default-sedan.glb",
              resolve,
              undefined,
              reject
            );
          });

          const vehicle = gltf.scene;
          vehicle.scale.setScalar(0.8);
          vehicle.position.set(0, -1, 0);
          vehicle.castShadow = true;
          vehicle.receiveShadow = true;
          
          // Enable shadows for all meshes
            vehicle.traverse((child: THREE.Object3D) => {
              if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          scene.add(vehicle);
        } catch (modelError) {
          console.warn("Could not load vehicle model, using fallback:", modelError);
          
          // Fallback: Create a simple car-like shape
          const carGroup = new THREE.Group();
          
          // Car body
          const bodyGeometry = new THREE.BoxGeometry(2, 0.8, 4);
          const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x0066cc });
          const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
          body.position.y = 0.4;
          body.castShadow = true;
          carGroup.add(body);

          // Car roof
          const roofGeometry = new THREE.BoxGeometry(1.8, 0.6, 2);
          const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x004499 });
          const roof = new THREE.Mesh(roofGeometry, roofMaterial);
          roof.position.set(0, 1.1, -0.3);
          roof.castShadow = true;
          carGroup.add(roof);

          // Wheels
          const wheelGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
          const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
          
          const wheelPositions = [
            [-0.8, 0, 1.2],
            [0.8, 0, 1.2],
            [-0.8, 0, -1.2],
            [0.8, 0, -1.2]
          ];

          wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(pos[0], pos[1], pos[2]);
            wheel.castShadow = true;
            carGroup.add(wheel);
          });

          carGroup.position.set(0, -1, 0);
          carGroup.scale.setScalar(0.8);
          scene.add(carGroup);
        }

        setIsLoading(false);

        // Animation loop
        const animate = () => {
          animationIdRef.current = requestAnimationFrame(animate);
          controls.update();
          renderer.render(scene, camera);
        };
        animate();

        // Handle resize
        const handleResize = () => {
          if (!mountRef.current) return;
          
          camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        };

        window.addEventListener('resize', handleResize);

        // Cleanup function
        return () => {
          window.removeEventListener('resize', handleResize);
          if (animationIdRef.current) {
            cancelAnimationFrame(animationIdRef.current);
          }
          controls.dispose();
          renderer.dispose();
          if (mountRef.current && renderer.domElement) {
            mountRef.current.removeChild(renderer.domElement);
          }
        };

      } catch (err) {
        console.error("Three.js initialization error:", err);
        setError(err instanceof Error ? err.message : "Failed to initialize 3D scene");
        setIsLoading(false);
      }
    };

    initThreeJS();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  if (error) {
    return (
      <div className="w-full h-[70vh] border rounded overflow-hidden bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-500 rounded mx-auto mb-4"></div>
          <p className="text-red-600">3D Scene Error</p>
          <p className="text-sm text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[70vh] border rounded overflow-hidden bg-gray-100 relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500 rounded mx-auto mb-4 animate-pulse"></div>
            <p className="text-gray-600">Loading 3D Scene...</p>
          </div>
        </div>
      )}
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
}

