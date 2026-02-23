import { useRef, useState, useMemo, memo, useCallback } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { Sphere, Html, OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import styles from '../styles/Globe.module.css'

// Type definitions
interface GlobeMarker {
    id?: number | string
    name: string
    latitude: number
    longitude: number
    temp: string | number
    condition: string
}

interface MarkerProps {
    position: THREE.Vector3
    city: string
    temp: string | number
    onClick: () => void
}

interface GlobeProps {
    markers: GlobeMarker[]
    onSelectLocation: (marker: GlobeMarker) => void
    autoRotate?: boolean
}

interface GlobeSceneProps {
    markers: GlobeMarker[]
    onSelectLocation: (marker: GlobeMarker) => void
}

// Convert lat/long to 3D position on sphere - memoized at module level
const latLongToVector3 = (lat: number, lon: number, radius: number): THREE.Vector3 => {
    const phi = (90 - lat) * (Math.PI / 180)
    const theta = (lon + 180) * (Math.PI / 180)

    const x = -(radius * Math.sin(phi) * Math.cos(theta))
    const z = (radius * Math.sin(phi) * Math.sin(theta))
    const y = (radius * Math.cos(phi))

    return new THREE.Vector3(x, y, z)
}

// Optimized Earth Material - fewer calculations
const EarthMaterial = memo((): JSX.Element => {
    const [colorMap, specularMap, normalMap] = useLoader(THREE.TextureLoader, [
        'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg',
        'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_specular_2048.jpg',
        'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_normal_2048.jpg'
    ])

    return (
        <meshPhongMaterial
            map={colorMap}
            specularMap={specularMap}
            normalMap={normalMap}
            specular="#333333"
            shininess={15}
        />
    )
})
EarthMaterial.displayName = 'EarthMaterial'

// Optimized Marker Component with React.memo
const Marker = memo(({ position, city, temp, onClick }: MarkerProps): JSX.Element => {
    const [hovered, setHovered] = useState(false)

    const handleClick = useCallback((e: { stopPropagation: () => void }) => {
        e.stopPropagation()
        onClick()
    }, [onClick])

    return (
        <group position={position}>
            {/* Pin - reduced segments */}
            <mesh
                onClick={handleClick}
                onPointerOver={() => setHovered(true)}
                onPointerOut={() => setHovered(false)}
            >
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshBasicMaterial color={hovered ? "#667eea" : "#FFFFFF"} />
            </mesh>

            {/* Pulse effect - static, no animation for performance */}
            <mesh scale={1.4}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshBasicMaterial color="#667eea" transparent opacity={0.25} />
            </mesh>

            {/* Label with CSS Module styling */}
            <Html distanceFactor={10} occlude>
                <div className={`${styles.markerLabel} ${hovered ? styles.markerLabelHovered : ''}`}>
                    {city} {temp}°
                </div>
            </Html>
        </group>
    )
})
Marker.displayName = 'Marker'

// Pre-computed geometry instances for reuse
const EARTH_SEGMENTS = 24
const ATMOSPHERE_SEGMENTS = 16

// Main Globe Mesh - Optimized
const Globe = memo(({ markers, onSelectLocation, autoRotate = true }: GlobeProps): JSX.Element => {
    const globeRef = useRef<THREE.Mesh>(null)
    const [isInteracting, setIsInteracting] = useState(false)

    // Memoize marker positions to avoid recalculation
    const markerPositions = useMemo(() => {
        return markers.map(marker => ({
            marker,
            position: latLongToVector3(marker.latitude, marker.longitude, 2)
        }))
    }, [markers])

    // Optimized rotation - only when not interacting
    useFrame(() => {
        if (autoRotate && !isInteracting && globeRef.current) {
            globeRef.current.rotation.y += 0.0004
        }
    })

    return (
        <group
            onPointerDown={() => setIsInteracting(true)}
            onPointerUp={() => setIsInteracting(false)}
            onPointerLeave={() => setIsInteracting(false)}
        >
            {/* Earth Sphere - Reduced segments */}
            <Sphere ref={globeRef} args={[2, EARTH_SEGMENTS, EARTH_SEGMENTS]}>
                <EarthMaterial />

                {/* Markers attached to globe */}
                {markerPositions.map(({ marker, position }) => (
                    <Marker
                        key={marker.id ?? marker.name}
                        position={position}
                        city={marker.name}
                        temp={marker.temp}
                        onClick={() => onSelectLocation(marker)}
                    />
                ))}
            </Sphere>

            {/* Atmosphere Glow - Reduced segments */}
            <Sphere args={[2.05, ATMOSPHERE_SEGMENTS, ATMOSPHERE_SEGMENTS]}>
                <meshBasicMaterial
                    color="#667eea"
                    transparent
                    opacity={0.08}
                    side={THREE.BackSide}
                />
            </Sphere>
        </group>
    )
})
Globe.displayName = 'Globe'

// Scene Setup - Optimized Canvas settings
const GlobeScene = ({ markers, onSelectLocation }: GlobeSceneProps): JSX.Element => {
    return (
        <Canvas
            className={styles.canvas}
            camera={{ position: [0, 0, 7.5], fov: 45, near: 0.1, far: 200 }}
            dpr={[1, 1.5]}
            performance={{ min: 0.5 }}
            gl={{
                antialias: true,
                powerPreference: 'high-performance'
            }}
        >
            <ambientLight intensity={0.7} />
            <pointLight position={[10, 10, 10]} intensity={1.2} color="#FFF8E7" />
            <pointLight position={[-10, -10, -5]} intensity={0.4} color="#667eea" />

            {/* Reduced star count for performance */}
            <Stars
                radius={100}
                depth={50}
                count={1500}
                factor={3}
                saturation={0}
                fade
                speed={0.5}
            />

            <Globe
                markers={markers}
                onSelectLocation={onSelectLocation}
            />

            <OrbitControls
                makeDefault
                enablePan={false}
                enableZoom={true}
                minDistance={4}
                maxDistance={12}
                rotateSpeed={0.5}
                autoRotate={false}
                enableDamping={true}
                dampingFactor={0.05}
            />
        </Canvas>
    )
}

export default GlobeScene
export { styles as globeStyles }
