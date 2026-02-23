import { useState, useEffect, useCallback, Suspense, type MouseEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    fetchWeather,
    getCurrentPosition,
    searchCities,
    getSavedLocations,
    saveLocation,
    removeLocation,
    type WeatherData,
    type City,
    type SavedLocation,
    type CurrentWeather,
} from './services/weatherApi'
import { formatTime, formatDate, getConditionGradient } from './utils/helpers'
import GlobeScene from './components/Globe3D'
import styles from './styles/Dashboard.module.css'
import globeStyles from './styles/Globe.module.css'
import './App.css'

// Type definitions
interface Location {
    name: string
    country?: string
    latitude: number
    longitude: number
}

interface GlobeMarker extends Location {
    id: string | number
    temp: string | number
    condition: string
}

interface LocationWeathers {
    [key: number]: CurrentWeather
}

// Component Props
interface WeatherIconProps {
    condition: string
    size?: number
    animated?: boolean
}

interface SkeletonProps {
    width: number | string
    height: number | string
    className?: string
}

interface ErrorStateProps {
    message: string
    onRetry: () => void
}

interface GlobeViewProps {
    isOpen: boolean
    onClose: () => void
    onSelectLocation: (location: Location) => void
    currentLocation: Location | null
}

interface DetailCardProps {
    label: string
    value: string | number
    unit?: string
    icon?: string
    loading?: boolean
}

interface HourCardProps {
    time?: string
    temp?: number
    condition?: string
    isCurrent?: boolean
    loading?: boolean
}

interface DayRowProps {
    day?: string
    high?: number
    low?: number
    condition?: string
    description?: string
    isToday?: boolean
    loading?: boolean
}

interface LocationCardProps {
    city: string
    country?: string
    temp: string | number
    condition: string
    isActive: boolean
    onClick: () => void
    loading?: boolean
}

// Icon mapping
const icons: Record<string, string> = {
    clear: '☀️',
    'partly-cloudy': '⛅',
    cloudy: '☁️',
    rain: '🌧️',
    storm: '⛈️',
    snow: '❄️',
    fog: '🌫️',
    wind: '💨',
    night: '🌙',
}

// Weather condition icons (SVG-based for animation support)
const WeatherIcon = ({ condition, size = 24, animated = false }: WeatherIconProps): JSX.Element => {
    const iconStyle = { fontSize: size, display: 'inline-block' }

    return (
        <motion.span
            style={iconStyle}
            animate={animated ? {
                scale: [1, 1.02, 1],
                y: condition === 'rain' ? [0, -2, 0] : 0,
                rotate: condition === 'wind' ? [-5, 5, -5] : 0,
            } : {}}
            transition={{
                duration: condition === 'wind' ? 3 : 4,
                repeat: Infinity,
                ease: 'easeInOut'
            }}
        >
            {icons[condition] ?? icons.clear}
        </motion.span>
    )
}

// Animation variants
const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.05,
        },
    },
}

const fadeUpItem = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
}

// Loading Skeleton Component
const Skeleton = ({ width, height, className = '' }: SkeletonProps): JSX.Element => (
    <div
        className={`${styles.skeleton} ${className}`}
        style={{ width, height, minWidth: width }}
    />
)

// Error State Component
const ErrorState = ({ message, onRetry }: ErrorStateProps): JSX.Element => (
    <motion.div
        className={styles.errorState}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
    >
        <span className={styles.errorIcon}>😔</span>
        <p className={styles.errorMessage}>{message}</p>
        <button className={styles.retryButton} onClick={onRetry}>Try Again</button>
    </motion.div>
)

// Globe View Component
const GlobeView = ({ isOpen, onClose, onSelectLocation, currentLocation }: GlobeViewProps): JSX.Element => {
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState<City[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([])

    useEffect(() => {
        if (isOpen) {
            setSavedLocations(getSavedLocations())
        }
    }, [isOpen])

    // Debounced search
    useEffect(() => {
        if (searchQuery.length < 2) {
            setSearchResults([])
            return
        }

        const timer = setTimeout(async () => {
            setIsSearching(true)
            const results = await searchCities(searchQuery)
            setSearchResults(results)
            setIsSearching(false)
        }, 300)

        return () => clearTimeout(timer)
    }, [searchQuery])

    const handleSelectCity = (city: City | SavedLocation): void => {
        onSelectLocation({
            name: city.name,
            country: city.country,
            latitude: city.latitude,
            longitude: city.longitude,
        })
        setSearchQuery('')
        setSearchResults([])
    }

    const handleDeleteLocation = (e: MouseEvent<HTMLButtonElement>, locId: number): void => {
        e.stopPropagation()
        const updated = removeLocation(locId)
        setSavedLocations(updated)
    }

    // Prepare markers for the globe
    const globeMarkers: GlobeMarker[] = [
        ...(currentLocation ? [{
            ...currentLocation,
            id: 'current',
            temp: 'Now',
            condition: 'clear'
        }] : []),
        ...savedLocations.map(loc => ({
            ...loc,
            temp: 'Saved',
            condition: 'clear'
        }))
    ]

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className={globeStyles.view}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {/* Scene Layer (Background) */}
                    <div className={globeStyles.sceneLayer}>
                        <div className={globeStyles.canvas}>
                            <Suspense fallback={null}>
                                <GlobeScene
                                    markers={globeMarkers}
                                    onSelectLocation={handleSelectCity}
                                />
                            </Suspense>
                        </div>
                    </div>

                    {/* Overlay Layer (UI) */}
                    <div className={globeStyles.overlayLayer}>
                        <div className={globeStyles.header}>
                            <h2 className={globeStyles.title}>Explore Locations</h2>
                            <button className={globeStyles.closeButton} onClick={onClose}>✕</button>
                        </div>

                        {/* Saved Locations Overlay */}
                        {savedLocations.length > 0 && (
                            <div className={globeStyles.savedLocations}>
                                <h3>Saved</h3>
                                <div className={globeStyles.savedList}>
                                    {savedLocations.map((loc) => (
                                        <motion.div
                                            key={loc.id}
                                            className={globeStyles.savedChip}
                                            onClick={() => handleSelectCity(loc)}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            <span>{loc.name}</span>
                                            <button
                                                className={globeStyles.chipDelete}
                                                onClick={(e) => handleDeleteLocation(e, loc.id)}
                                            >
                                                ✕
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Search Box */}
                        <div className={globeStyles.search}>
                            <input
                                type="text"
                                className={globeStyles.searchInput}
                                placeholder="Search for a city..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />

                            {/* Search Results */}
                            {(searchResults.length > 0 || isSearching) && (
                                <motion.div
                                    className={globeStyles.searchResults}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    {isSearching ? (
                                        <div className={globeStyles.searchLoading}>Searching...</div>
                                    ) : (
                                        searchResults.map((city) => (
                                            <div
                                                key={city.id}
                                                className={globeStyles.resultItem}
                                                onClick={() => handleSelectCity(city)}
                                            >
                                                <span className={globeStyles.resultName}>{city.name}</span>
                                                <span className={globeStyles.resultCountry}>
                                                    {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </motion.div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

// Detail Card Component
const DetailCard = ({ label, value, unit, icon, loading }: DetailCardProps): JSX.Element => (
    <motion.div
        className={styles.detailCard}
        variants={fadeUpItem}
        whileHover={{ scale: 1.02, y: -4 }}
        transition={{ type: 'spring', stiffness: 300 }}
    >
        {icon && <span className={styles.detailIcon}>{icon}</span>}
        {loading ? (
            <Skeleton width={60} height={28} />
        ) : (
            <>
                <span className={styles.detailValue}>
                    {value}
                    {unit && <span className={styles.detailUnit}>{unit}</span>}
                </span>
            </>
        )}
        <span className={styles.detailLabel}>{label}</span>
    </motion.div>
)

// Hour Card Component
const HourCard = ({ time, temp, condition, isCurrent, loading }: HourCardProps): JSX.Element => (
    <motion.div
        className={`${styles.hourCard} ${isCurrent ? styles.hourCardCurrent : ''}`}
        variants={fadeUpItem}
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 400 }}
    >
        {loading ? (
            <>
                <Skeleton width={40} height={12} />
                <Skeleton width={28} height={28} />
                <Skeleton width={30} height={16} />
            </>
        ) : (
            <>
                <span className={styles.hourTime}>{time}</span>
                <span className={styles.hourIcon}>
                    <WeatherIcon condition={condition ?? 'clear'} size={26} animated={isCurrent} />
                </span>
                <span className={styles.hourTemp}>{temp}°</span>
            </>
        )}
    </motion.div>
)

// Day Row Component
const DayRow = ({ day, high, low, condition, description, isToday, loading }: DayRowProps): JSX.Element => {
    // Calculate temp range fill width (assuming range 0-40°C)
    const minTemp = low ?? 0
    const maxTemp = high ?? 30
    const rangeStart = Math.max(0, (minTemp / 40) * 100)
    const rangeEnd = Math.min(100, (maxTemp / 40) * 100)

    return (
        <motion.div
            className={styles.dayRow}
            variants={fadeUpItem}
            whileHover={{ x: 4 }}
            transition={{ type: 'spring', stiffness: 400 }}
        >
            {loading ? (
                <>
                    <Skeleton width={80} height={16} />
                    <Skeleton width={100} height={24} />
                    <Skeleton width={60} height={16} />
                </>
            ) : (
                <>
                    <span className={`${styles.dayName} ${isToday ? styles.dayNameToday : ''}`}>{day}</span>
                    <div className={styles.dayCondition}>
                        <span className={styles.dayIcon}>
                            <WeatherIcon condition={condition ?? 'clear'} size={22} />
                        </span>
                        <span className={styles.dayDescription}>{description}</span>
                    </div>
                    <div className={styles.dayTemps}>
                        <span className={styles.dayLow}>{low}°</span>
                        <div className={styles.tempRange}>
                            <div
                                className={styles.tempRangeFill}
                                style={{ left: `${rangeStart}%`, width: `${rangeEnd - rangeStart}%` }}
                            />
                        </div>
                        <span className={styles.dayHigh}>{high}°</span>
                    </div>
                </>
            )}
        </motion.div>
    )
}

// Location Card Component
const LocationCard = ({ city, country, temp, condition, isActive, onClick, loading }: LocationCardProps): JSX.Element => (
    <motion.div
        className={`${styles.locationCard} ${isActive ? styles.locationCardActive : ''}`}
        onClick={onClick}
        variants={fadeUpItem}
        whileHover={{ y: -6, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400 }}
    >
        {loading ? (
            <>
                <Skeleton width={100} height={14} />
                <Skeleton width={60} height={32} />
                <Skeleton width={80} height={13} />
            </>
        ) : (
            <>
                <span className={styles.locationCity}>{city}{country ? `, ${country}` : ''}</span>
                <span className={styles.locationTemp}>
                    {temp}
                    <WeatherIcon condition={condition} size={28} animated />
                </span>
                <span className={styles.locationCondition}>
                    {condition.replace('-', ' ')}
                </span>
            </>
        )}
    </motion.div>
)

// Main App Component
function App(): JSX.Element {
    const [showGlobe, setShowGlobe] = useState(false)
    const [currentLocation, setCurrentLocation] = useState<Location | null>(null)
    const [weather, setWeather] = useState<WeatherData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [currentTime, setCurrentTime] = useState(new Date())
    const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([])
    const [locationWeathers, setLocationWeathers] = useState<LocationWeathers>({})

    // Update time every minute
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000)
        return () => clearInterval(timer)
    }, [])

    // Load saved locations
    useEffect(() => {
        setSavedLocations(getSavedLocations())
    }, [])

    // Fetch weather for saved locations (background)
    useEffect(() => {
        const fetchLocationWeathers = async (): Promise<void> => {
            for (const loc of savedLocations) {
                if (!locationWeathers[loc.id]) {
                    try {
                        const data = await fetchWeather(loc.latitude, loc.longitude)
                        setLocationWeathers(prev => ({
                            ...prev,
                            [loc.id]: data.current
                        }))
                    } catch (err) {
                        console.error(`Failed to fetch weather for ${loc.name}:`, err)
                    }
                }
            }
        }

        if (savedLocations.length > 0) {
            void fetchLocationWeathers()
        }
    }, [savedLocations, locationWeathers])

    // Initial location and weather fetch
    const initializeWeather = useCallback(async (): Promise<void> => {
        setLoading(true)
        setError(null)

        try {
            // Try to get user's location
            let coords: { latitude: number; longitude: number }
            try {
                coords = await getCurrentPosition()
            } catch (geoError) {
                console.warn('Geolocation failed, using default location:', geoError)
                // Default to New York
                coords = { latitude: 40.7128, longitude: -74.0060 }
            }

            setCurrentLocation({
                name: 'Current Location',
                latitude: coords.latitude,
                longitude: coords.longitude,
            })

            // Fetch weather
            const weatherData = await fetchWeather(coords.latitude, coords.longitude)
            setWeather(weatherData)

        } catch (err) {
            console.error('Weather initialization error:', err)
            setError('Could not load weather data. Please try again.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void initializeWeather()
    }, [initializeWeather])

    // Handle location selection from globe
    const handleSelectLocation = async (location: Location): Promise<void> => {
        setShowGlobe(false)
        setLoading(true)
        setError(null)

        try {
            setCurrentLocation({
                name: location.name,
                country: location.country,
                latitude: location.latitude,
                longitude: location.longitude,
            })

            // Save to locations if not already saved
            const updated = saveLocation(location)
            setSavedLocations(updated)

            // Fetch weather for new location
            const weatherData = await fetchWeather(location.latitude, location.longitude)
            setWeather(weatherData)

        } catch (err) {
            console.error('Location change error:', err)
            setError('Could not load weather for this location.')
        } finally {
            setLoading(false)
        }
    }

    // Handle saved location card click
    const handleLocationCardClick = async (loc: SavedLocation): Promise<void> => {
        if (currentLocation?.latitude === loc.latitude &&
            currentLocation?.longitude === loc.longitude) {
            return // Already showing this location
        }

        setLoading(true)
        setError(null)

        try {
            setCurrentLocation({
                name: loc.name,
                country: loc.country,
                latitude: loc.latitude,
                longitude: loc.longitude,
            })

            const weatherData = await fetchWeather(loc.latitude, loc.longitude)
            setWeather(weatherData)
        } catch (err) {
            setError('Could not load weather for this location.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="app-container">
            {/* Dynamic Background */}
            <motion.div
                className="condition-canvas"
                animate={{ background: getConditionGradient(weather?.current?.condition, weather?.current ? !weather.current.isDay : false) }}
                transition={{ duration: 1.5 }}
            />

            {/* Globe Toggle */}
            <motion.button
                className="globe-trigger"
                onClick={() => setShowGlobe(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                <span className="globe-trigger-icon">🌍</span>
                <span>Explore</span>
            </motion.button>

            {/* Settings Button */}
            <motion.button
                className="settings-trigger"
                whileHover={{ scale: 1.1, rotate: 45 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => void initializeWeather()}
                title="Refresh weather"
            >
                🔄
            </motion.button>

            {/* Main Content */}
            <main className="main-content">
                {error ? (
                    <ErrorState message={error} onRetry={() => void initializeWeather()} />
                ) : (
                    <motion.div
                        className={styles.container}
                        variants={staggerContainer}
                        initial="initial"
                        animate="animate"
                    >
                        {/* Header */}
                        <motion.header className={styles.header} variants={fadeUpItem}>
                            <h1 className={styles.locationName}>
                                {loading ? (
                                    <Skeleton width={200} height={24} />
                                ) : (
                                    `${currentLocation?.name ?? 'Loading...'}${currentLocation?.country ? `, ${currentLocation.country}` : ''}`
                                )}
                            </h1>
                            <span className={styles.locationTime}>{formatDate(currentTime)} · {formatTime(currentTime)}</span>
                        </motion.header>

                        {/* Weather Hero */}
                        <motion.div className={styles.hero} variants={fadeUpItem}>
                            <div className={styles.temperatureContainer}>
                                {loading ? (
                                    <Skeleton width={150} height={120} />
                                ) : (
                                    <>
                                        <motion.span
                                            className={styles.temperatureValue}
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                                        >
                                            {weather?.current?.temperature ?? '--'}
                                        </motion.span>
                                        <span className={styles.temperatureUnit}>°</span>
                                    </>
                                )}
                            </div>

                            {loading ? (
                                <Skeleton width={180} height={32} />
                            ) : (
                                <div className={styles.conditionRow}>
                                    <span className={styles.conditionIcon}>
                                        <WeatherIcon
                                            condition={weather?.current?.condition ?? 'clear'}
                                            size={40}
                                            animated
                                        />
                                    </span>
                                    <span className={styles.conditionLabel}>
                                        {weather?.current?.conditionText ?? 'Loading...'}
                                    </span>
                                </div>
                            )}

                            {loading ? (
                                <Skeleton width={120} height={14} />
                            ) : (
                                <span className={styles.feelsLike}>
                                    Feels like {weather?.current?.feelsLike ?? '--'}°
                                </span>
                            )}

                            <div className={styles.highLow}>
                                {loading ? (
                                    <>
                                        <Skeleton width={50} height={16} />
                                        <Skeleton width={50} height={16} />
                                    </>
                                ) : (
                                    <>
                                        <span className={styles.highTemp}>↑ {weather?.current?.high ?? '--'}°</span>
                                        <span className={styles.lowTemp}>↓ {weather?.current?.low ?? '--'}°</span>
                                    </>
                                )}
                            </div>
                        </motion.div>

                        {/* Hourly Forecast */}
                        <motion.section className={styles.sectionCard} variants={fadeUpItem}>
                            <h3 className={styles.sectionTitle}>Today</h3>
                            <motion.div
                                className={styles.hourlyScroll}
                                variants={staggerContainer}
                            >
                                {loading ? (
                                    Array(12).fill(0).map((_, idx) => (
                                        <HourCard key={idx} loading />
                                    ))
                                ) : (
                                    weather?.hourly?.map((hour, idx) => (
                                        <HourCard
                                            key={idx}
                                            time={hour.time}
                                            temp={hour.temp}
                                            condition={hour.condition}
                                            isCurrent={idx === 0}
                                        />
                                    ))
                                )}
                            </motion.div>
                        </motion.section>

                        {/* Weekly Forecast */}
                        <motion.section className={styles.sectionCard} variants={fadeUpItem}>
                            <h3 className={styles.sectionTitle}>This Week</h3>
                            <motion.div
                                className={styles.weeklyList}
                                variants={staggerContainer}
                            >
                                {loading ? (
                                    Array(7).fill(0).map((_, idx) => (
                                        <DayRow key={idx} loading />
                                    ))
                                ) : (
                                    weather?.weekly?.map((day, idx) => (
                                        <DayRow
                                            key={idx}
                                            day={day.day}
                                            high={day.high}
                                            low={day.low}
                                            condition={day.condition}
                                            description={day.description}
                                            isToday={idx === 0}
                                        />
                                    ))
                                )}
                            </motion.div>
                        </motion.section>

                        {/* Weather Details */}
                        <motion.section className={styles.sectionCard} variants={fadeUpItem}>
                            <h3 className={styles.sectionTitle}>Details</h3>
                            <motion.div
                                className={styles.detailsGrid}
                                variants={staggerContainer}
                            >
                                <DetailCard
                                    label="Humidity"
                                    value={weather?.current?.humidity ?? '--'}
                                    unit="%"
                                    icon="💧"
                                    loading={loading}
                                />
                                <DetailCard
                                    label="Wind"
                                    value={weather?.current?.windSpeed ?? '--'}
                                    unit="km/h"
                                    icon="💨"
                                    loading={loading}
                                />
                                <DetailCard
                                    label="UV Index"
                                    value={weather?.current?.uvIndex ?? '--'}
                                    icon="☀️"
                                    loading={loading}
                                />
                                <DetailCard
                                    label="Visibility"
                                    value={weather?.current?.visibility ?? '--'}
                                    unit="km"
                                    icon="👁️"
                                    loading={loading}
                                />
                                <DetailCard
                                    label="Pressure"
                                    value={weather?.current?.pressure ?? '--'}
                                    unit="hPa"
                                    icon="📊"
                                    loading={loading}
                                />
                                <DetailCard
                                    label="Sunrise"
                                    value={weather?.current?.sunrise ?? '--'}
                                    icon="🌅"
                                    loading={loading}
                                />
                            </motion.div>
                        </motion.section>

                        {/* Saved Locations */}
                        {savedLocations.length > 0 && (
                            <motion.section className={styles.sectionCard} variants={fadeUpItem}>
                                <h3 className={styles.sectionTitle}>Your Locations</h3>
                                <motion.div
                                    className={styles.locationsGrid}
                                    variants={staggerContainer}
                                >
                                    {savedLocations.map((loc) => {
                                        const locWeather = locationWeathers[loc.id]
                                        return (
                                            <LocationCard
                                                key={loc.id}
                                                city={loc.name}
                                                country={loc.country}
                                                temp={locWeather?.temperature ?? '--'}
                                                condition={locWeather?.condition ?? 'clear'}
                                                isActive={
                                                    currentLocation?.latitude === loc.latitude &&
                                                    currentLocation?.longitude === loc.longitude
                                                }
                                                onClick={() => void handleLocationCardClick(loc)}
                                                loading={!locWeather}
                                            />
                                        )
                                    })}
                                </motion.div>
                            </motion.section>
                        )}
                    </motion.div>
                )}
            </main>

            {/* Globe View */}
            <GlobeView
                isOpen={showGlobe}
                onClose={() => setShowGlobe(false)}
                onSelectLocation={(loc) => void handleSelectLocation(loc)}
                currentLocation={currentLocation}
            />
        </div>
    )
}

export default App
