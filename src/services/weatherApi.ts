// Weather API Service using Open-Meteo (free, no API key required)

const BASE_URL = 'https://api.open-meteo.com/v1'
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1'

// Type definitions
export interface Coordinates {
    latitude: number
    longitude: number
}

export interface City {
    id: number
    name: string
    country: string
    countryCode?: string
    admin1?: string
    latitude: number
    longitude: number
    timezone?: string
}

export interface SavedLocation extends Coordinates {
    id: number
    name: string
    country?: string
    addedAt?: string
}

export interface CurrentWeather {
    temperature: number
    feelsLike: number
    condition: string
    conditionText: string
    humidity: number
    windSpeed: number
    windDirection: string
    windGusts: number
    pressure: number
    isDay: boolean
    high: number
    low: number
    sunrise: string
    sunset: string
    uvIndex: number
    visibility: number
}

export interface HourlyForecast {
    time: string
    temp: number
    condition: string
    humidity: number
    windSpeed: number
}

export interface DailyForecast {
    day: string
    date: string
    high: number
    low: number
    condition: string
    description: string
    precipProbability: number
    precipSum: number
    uvIndex: number
    windSpeed: number
}

export interface WeatherData {
    current: CurrentWeather
    hourly: HourlyForecast[]
    weekly: DailyForecast[]
    timezone: string
    lastUpdated: string
}

// API Response types
interface OpenMeteoCurrentData {
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    is_day: number
    weather_code: number
    wind_speed_10m: number
    wind_direction_10m: number
    wind_gusts_10m: number
    surface_pressure: number
}

interface OpenMeteoHourlyData {
    time: string[]
    temperature_2m: number[]
    relative_humidity_2m: number[]
    apparent_temperature: number[]
    weather_code: number[]
    wind_speed_10m: number[]
    visibility: number[]
    uv_index: number[]
}

interface OpenMeteoDailyData {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    apparent_temperature_max: number[]
    apparent_temperature_min: number[]
    sunrise: string[]
    sunset: string[]
    uv_index_max: number[]
    wind_speed_10m_max: number[]
    wind_gusts_10m_max: number[]
    precipitation_sum: number[]
    precipitation_probability_max: number[]
}

interface OpenMeteoResponse {
    current: OpenMeteoCurrentData
    hourly: OpenMeteoHourlyData
    daily: OpenMeteoDailyData
    timezone: string
}

interface GeocodingResult {
    id: number
    name: string
    country: string
    country_code: string
    admin1?: string
    latitude: number
    longitude: number
    timezone: string
}

interface GeocodingResponse {
    results?: GeocodingResult[]
}

// Weather code mappings
const weatherDescriptions: Record<number, string> = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snowfall',
    73: 'Moderate snowfall',
    75: 'Heavy snowfall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail',
}

// Weather code to condition mapping
const weatherCodeToCondition = (code: number, isNight = false): string => {
    if (code === 0) return isNight ? 'night' : 'clear'
    if (code === 1 || code === 2) return 'partly-cloudy'
    if (code === 3) return 'cloudy'
    if (code >= 45 && code <= 48) return 'fog'
    if (code >= 51 && code <= 67) return 'rain'
    if (code >= 71 && code <= 77) return 'snow'
    if (code >= 80 && code <= 82) return 'rain'
    if (code >= 85 && code <= 86) return 'snow'
    if (code >= 95 && code <= 99) return 'storm'
    return 'clear'
}

const weatherCodeToText = (code: number): string => {
    return weatherDescriptions[code] ?? 'Unknown'
}

// Get user's current location
export const getCurrentPosition = (): Promise<Coordinates> => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by your browser'))
            return
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                })
            },
            (error) => {
                reject(error)
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
        )
    })
}

// Search for cities by name
export const searchCities = async (query: string): Promise<City[]> => {
    if (!query || query.length < 2) return []

    try {
        const response = await fetch(
            `${GEOCODING_URL}/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`
        )

        if (!response.ok) throw new Error('Geocoding failed')

        const data: GeocodingResponse = await response.json()

        if (!data.results) return []

        return data.results.map((city) => ({
            id: city.id,
            name: city.name,
            country: city.country,
            countryCode: city.country_code,
            admin1: city.admin1,
            latitude: city.latitude,
            longitude: city.longitude,
            timezone: city.timezone,
        }))
    } catch (error) {
        console.error('City search error:', error)
        return []
    }
}

// Reverse geocode coordinates to city name
export const reverseGeocode = async (latitude: number, longitude: number): Promise<{ name: string; country: string; latitude: number; longitude: number }> => {
    try {
        const response = await fetch(
            `${GEOCODING_URL}/search?name=&count=1&language=en&format=json&latitude=${latitude}&longitude=${longitude}`
        )

        if (!response.ok) {
            return {
                name: 'Current Location',
                country: '',
                latitude,
                longitude,
            }
        }

        const data: GeocodingResponse = await response.json()
        if (data.results && data.results.length > 0) {
            return {
                name: data.results[0].name,
                country: data.results[0].country,
                latitude,
                longitude,
            }
        }

        return {
            name: 'Current Location',
            country: '',
            latitude,
            longitude,
        }
    } catch {
        return {
            name: 'Current Location',
            country: '',
            latitude,
            longitude,
        }
    }
}

// Fetch weather data for a location
export const fetchWeather = async (latitude: number, longitude: number, timezone = 'auto'): Promise<WeatherData> => {
    try {
        const params = new URLSearchParams({
            latitude: latitude.toString(),
            longitude: longitude.toString(),
            timezone,
            current: [
                'temperature_2m',
                'relative_humidity_2m',
                'apparent_temperature',
                'is_day',
                'weather_code',
                'wind_speed_10m',
                'wind_direction_10m',
                'wind_gusts_10m',
                'surface_pressure',
            ].join(','),
            hourly: [
                'temperature_2m',
                'relative_humidity_2m',
                'apparent_temperature',
                'weather_code',
                'wind_speed_10m',
                'visibility',
                'uv_index',
            ].join(','),
            daily: [
                'weather_code',
                'temperature_2m_max',
                'temperature_2m_min',
                'apparent_temperature_max',
                'apparent_temperature_min',
                'sunrise',
                'sunset',
                'uv_index_max',
                'wind_speed_10m_max',
                'wind_gusts_10m_max',
                'precipitation_sum',
                'precipitation_probability_max',
            ].join(','),
            forecast_days: '7',
        })

        const response = await fetch(`${BASE_URL}/forecast?${params}`)

        if (!response.ok) {
            throw new Error(`Weather API error: ${response.status}`)
        }

        const data: OpenMeteoResponse = await response.json()
        return transformWeatherData(data)
    } catch (error) {
        console.error('Weather fetch error:', error)
        throw error
    }
}

// Transform API response to app format
const transformWeatherData = (data: OpenMeteoResponse): WeatherData => {
    const { current, hourly, daily, timezone } = data
    const now = new Date()
    const isNight = current.is_day === 0

    // Find current hour index in hourly data
    const currentTimeStr = now.toISOString().slice(0, 13)
    let startHourIndex = hourly.time.findIndex(t => t.startsWith(currentTimeStr))
    if (startHourIndex === -1) startHourIndex = 0

    // Current weather
    const currentWeather: CurrentWeather = {
        temperature: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        condition: weatherCodeToCondition(current.weather_code, isNight),
        conditionText: weatherCodeToText(current.weather_code),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        windDirection: getWindDirection(current.wind_direction_10m),
        windGusts: Math.round(current.wind_gusts_10m),
        pressure: Math.round(current.surface_pressure),
        isDay: current.is_day === 1,
        high: Math.round(daily.temperature_2m_max[0] ?? 0),
        low: Math.round(daily.temperature_2m_min[0] ?? 0),
        sunrise: formatTime(daily.sunrise[0] ?? ''),
        sunset: formatTime(daily.sunset[0] ?? ''),
        uvIndex: Math.round(hourly.uv_index[startHourIndex] ?? 0),
        visibility: Math.round((hourly.visibility[startHourIndex] ?? 10000) / 1000),
    }

    // Hourly forecast (next 24 hours)
    const hourlyForecast: HourlyForecast[] = []
    for (let i = 0; i < 24; i++) {
        const idx = startHourIndex + i
        if (idx >= hourly.time.length) break

        const time = new Date(hourly.time[idx] ?? '')
        const hour = time.getHours()
        const isHourNight = hour < 6 || hour > 20

        hourlyForecast.push({
            time: i === 0 ? 'Now' : formatHour(hourly.time[idx] ?? ''),
            temp: Math.round(hourly.temperature_2m[idx] ?? 0),
            condition: weatherCodeToCondition(hourly.weather_code[idx] ?? 0, isHourNight),
            humidity: hourly.relative_humidity_2m[idx] ?? 0,
            windSpeed: Math.round(hourly.wind_speed_10m[idx] ?? 0),
        })
    }

    // Daily forecast (7 days)
    const weeklyForecast: DailyForecast[] = daily.time.map((date, idx) => {
        const dayDate = new Date(date)
        const isToday = idx === 0
        const dayName = isToday ? 'Today' : dayDate.toLocaleDateString('en-US', { weekday: 'long' })

        return {
            day: dayName,
            date: dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            high: Math.round(daily.temperature_2m_max[idx] ?? 0),
            low: Math.round(daily.temperature_2m_min[idx] ?? 0),
            condition: weatherCodeToCondition(daily.weather_code[idx] ?? 0),
            description: weatherCodeToText(daily.weather_code[idx] ?? 0),
            precipProbability: daily.precipitation_probability_max[idx] ?? 0,
            precipSum: daily.precipitation_sum[idx] ?? 0,
            uvIndex: Math.round(daily.uv_index_max[idx] ?? 0),
            windSpeed: Math.round(daily.wind_speed_10m_max[idx] ?? 0),
        }
    })

    return {
        current: currentWeather,
        hourly: hourlyForecast,
        weekly: weeklyForecast,
        timezone,
        lastUpdated: new Date().toISOString(),
    }
}

// Helper functions
const formatTime = (isoString: string): string => {
    const date = new Date(isoString)
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    })
}

const formatHour = (isoString: string): string => {
    const date = new Date(isoString)
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        hour12: true
    })
}

const getWindDirection = (degrees: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
        'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
    const index = Math.round(degrees / 22.5) % 16
    return directions[index] ?? 'N'
}

// Local storage helpers for saved locations
const STORAGE_KEY = 'weather_app_locations'

export const getSavedLocations = (): SavedLocation[] => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)
        return saved ? JSON.parse(saved) as SavedLocation[] : []
    } catch {
        return []
    }
}

export const saveLocation = (location: Omit<SavedLocation, 'id' | 'addedAt'>): SavedLocation[] => {
    const locations = getSavedLocations()
    // Check if already exists
    const exists = locations.some(
        loc => loc.latitude === location.latitude && loc.longitude === location.longitude
    )
    if (!exists) {
        locations.push({
            id: Date.now(),
            ...location,
            addedAt: new Date().toISOString(),
        })
        localStorage.setItem(STORAGE_KEY, JSON.stringify(locations))
    }
    return locations
}

export const removeLocation = (locationId: number): SavedLocation[] => {
    const locations = getSavedLocations()
    const filtered = locations.filter(loc => loc.id !== locationId)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
    return filtered
}

export const reorderLocations = (locations: SavedLocation[]): void => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(locations))
}
