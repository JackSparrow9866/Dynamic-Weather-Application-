import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import {
    getSavedLocations,
    saveLocation,
    removeLocation,
    reorderLocations
} from '../services/weatherApi'

// Mock localStorage with proper reset
let mockStore: Record<string, string> = {}

const localStorageMock = {
    getItem: vi.fn((key: string) => mockStore[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
        mockStore[key] = value.toString()
    }),
    clear: vi.fn(() => {
        mockStore = {}
    }),
    removeItem: vi.fn((key: string) => {
        delete mockStore[key]
    })
}

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
})

// ========================================
// Local Storage Tests
// ========================================
describe('Weather API Service - Local Storage', () => {
    beforeEach(() => {
        mockStore = {} // Reset store directly
        vi.clearAllMocks()
    })

    describe('getSavedLocations', () => {
        it('should return empty array when no locations saved', () => {
            const locations = getSavedLocations()
            expect(locations).toEqual([])
        })

        it('should return empty array on parse error', () => {
            localStorageMock.getItem.mockReturnValueOnce('invalid json')
            const locations = getSavedLocations()
            expect(locations).toEqual([])
        })
    })

    describe('saveLocation', () => {
        it('should save a new location', () => {
            const location = {
                name: 'London',
                country: 'UK',
                latitude: 51.5074,
                longitude: -0.1278
            }

            const updated = saveLocation(location)

            expect(updated).toHaveLength(1)
            expect(updated[0]).toMatchObject(location)
            expect(updated[0]).toHaveProperty('id')
            expect(updated[0]).toHaveProperty('addedAt')
            expect(localStorage.setItem).toHaveBeenCalled()
        })

        it('should not save duplicate locations by coordinates', () => {
            const location = {
                name: 'London',
                country: 'UK',
                latitude: 51.5074,
                longitude: -0.1278
            }

            saveLocation(location)
            const updated = saveLocation(location)

            expect(updated).toHaveLength(1)
        })

        it('should save locations with same name but different coordinates', () => {
            const london1 = {
                name: 'London',
                country: 'UK',
                latitude: 51.5074,
                longitude: -0.1278
            }
            const london2 = {
                name: 'London',
                country: 'Canada',
                latitude: 42.9849,
                longitude: -81.2453
            }

            saveLocation(london1)
            const updated = saveLocation(london2)

            expect(updated).toHaveLength(2)
        })

        it('should assign unique IDs to each location', () => {
            vi.useFakeTimers()
            const loc1 = { name: 'A', country: 'X', latitude: 1, longitude: 1 }
            const loc2 = { name: 'B', country: 'Y', latitude: 2, longitude: 2 }

            saveLocation(loc1)
            vi.advanceTimersByTime(10)
            const updated = saveLocation(loc2)

            expect(updated[0].id).not.toBe(updated[1].id)
            vi.useRealTimers()
        })
    })

    describe('removeLocation', () => {
        it('should remove a location by id', () => {
            const location = {
                name: 'London',
                country: 'UK',
                latitude: 51.5074,
                longitude: -0.1278
            }

            const saved = saveLocation(location)
            const idToRemove = saved[0].id

            const remaining = removeLocation(idToRemove)
            expect(remaining).toHaveLength(0)
        })

        it('should not affect other locations when removing one', () => {
            vi.useFakeTimers()
            const loc1 = { name: 'First', country: 'X', latitude: 10, longitude: 10 }
            const loc2 = { name: 'Second', country: 'Y', latitude: 20, longitude: 20 }

            const afterFirst = saveLocation(loc1)
            const firstId = afterFirst[0].id

            vi.advanceTimersByTime(10)
            saveLocation(loc2)

            // Remove the first location specifically
            const remaining = removeLocation(firstId)

            expect(remaining).toHaveLength(1)
            expect(remaining[0].name).toBe('Second')
            vi.useRealTimers()
        })

        it('should return same list if id not found', () => {
            const location = { name: 'A', country: 'X', latitude: 1, longitude: 1 }
            const saved = saveLocation(location)

            const remaining = removeLocation(99999)

            expect(remaining).toHaveLength(1)
            expect(remaining[0].id).toBe(saved[0].id)
        })
    })

    describe('reorderLocations', () => {
        it('should save reordered locations to storage', () => {
            const locations = [
                { id: 1, name: 'A', latitude: 1, longitude: 1 },
                { id: 2, name: 'B', latitude: 2, longitude: 2 }
            ]

            reorderLocations(locations)

            expect(localStorage.setItem).toHaveBeenCalledWith(
                'weather_app_locations',
                JSON.stringify(locations)
            )
        })
    })
})

// ========================================
// Network Calls Tests
// ========================================
describe('Weather API Service - Network Calls', () => {
    beforeEach(() => {
        global.fetch = vi.fn() as Mock
        vi.clearAllMocks()
    })

    describe('fetchWeather', () => {
        it('should fetch and transform weather data correctly', async () => {
            const mockResponse = {
                current: {
                    temperature_2m: 20,
                    apparent_temperature: 19,
                    weather_code: 0,
                    relative_humidity_2m: 50,
                    wind_speed_10m: 10,
                    wind_direction_10m: 180,
                    wind_gusts_10m: 15,
                    surface_pressure: 1013,
                    is_day: 1
                },
                hourly: {
                    time: Array(24).fill(new Date().toISOString()) as string[],
                    temperature_2m: Array(24).fill(20) as number[],
                    relative_humidity_2m: Array(24).fill(50) as number[],
                    weather_code: Array(24).fill(0) as number[],
                    wind_speed_10m: Array(24).fill(10) as number[],
                    visibility: Array(24).fill(10000) as number[],
                    uv_index: Array(24).fill(5) as number[]
                },
                daily: {
                    time: Array(7).fill(new Date().toISOString()) as string[],
                    temperature_2m_max: Array(7).fill(25) as number[],
                    temperature_2m_min: Array(7).fill(15) as number[],
                    weather_code: Array(7).fill(0) as number[],
                    sunrise: Array(7).fill(new Date().toISOString()) as string[],
                    sunset: Array(7).fill(new Date().toISOString()) as string[],
                    uv_index_max: Array(7).fill(8) as number[],
                    wind_speed_10m_max: Array(7).fill(20) as number[],
                    precipitation_probability_max: Array(7).fill(0) as number[],
                    precipitation_sum: Array(7).fill(0) as number[]
                },
                timezone: 'UTC'
            }

                ; (global.fetch as Mock).mockResolvedValueOnce({
                    ok: true,
                    json: async () => mockResponse
                })

            const { fetchWeather } = await import('../services/weatherApi')
            const data = await fetchWeather(51.5074, -0.1278)

            expect(data.current.temperature).toBe(20)
            expect(data.current.condition).toBe('clear')
            expect(data.current.humidity).toBe(50)
            expect(data.current.windSpeed).toBe(10)
            expect(data.weekly).toHaveLength(7)
            expect(data.hourly.length).toBeGreaterThan(0)
            expect(global.fetch).toHaveBeenCalledTimes(1)
        })

        it('should map weather code 3 to cloudy', async () => {
            const mockResponse = {
                current: {
                    temperature_2m: 15,
                    apparent_temperature: 14,
                    weather_code: 3, // Overcast
                    relative_humidity_2m: 80,
                    wind_speed_10m: 5,
                    wind_direction_10m: 90,
                    wind_gusts_10m: 8,
                    surface_pressure: 1010,
                    is_day: 1
                },
                hourly: {
                    time: Array(24).fill(new Date().toISOString()) as string[],
                    temperature_2m: Array(24).fill(15) as number[],
                    relative_humidity_2m: Array(24).fill(80) as number[],
                    weather_code: Array(24).fill(3) as number[],
                    wind_speed_10m: Array(24).fill(5) as number[],
                    visibility: Array(24).fill(10000) as number[],
                    uv_index: Array(24).fill(2) as number[]
                },
                daily: {
                    time: Array(7).fill(new Date().toISOString()) as string[],
                    temperature_2m_max: Array(7).fill(18) as number[],
                    temperature_2m_min: Array(7).fill(10) as number[],
                    weather_code: Array(7).fill(3) as number[],
                    sunrise: Array(7).fill(new Date().toISOString()) as string[],
                    sunset: Array(7).fill(new Date().toISOString()) as string[],
                    uv_index_max: Array(7).fill(3) as number[],
                    wind_speed_10m_max: Array(7).fill(10) as number[],
                    precipitation_probability_max: Array(7).fill(20) as number[],
                    precipitation_sum: Array(7).fill(0) as number[]
                },
                timezone: 'Europe/London'
            }

                ; (global.fetch as Mock).mockResolvedValueOnce({
                    ok: true,
                    json: async () => mockResponse
                })

            const { fetchWeather } = await import('../services/weatherApi')
            const data = await fetchWeather(51.5074, -0.1278)

            expect(data.current.condition).toBe('cloudy')
        })

        it('should map weather code 61 to rain', async () => {
            const mockResponse = {
                current: {
                    temperature_2m: 12,
                    apparent_temperature: 10,
                    weather_code: 61, // Slight rain
                    relative_humidity_2m: 90,
                    wind_speed_10m: 15,
                    wind_direction_10m: 270,
                    wind_gusts_10m: 25,
                    surface_pressure: 1005,
                    is_day: 1
                },
                hourly: {
                    time: Array(24).fill(new Date().toISOString()) as string[],
                    temperature_2m: Array(24).fill(12) as number[],
                    relative_humidity_2m: Array(24).fill(90) as number[],
                    weather_code: Array(24).fill(61) as number[],
                    wind_speed_10m: Array(24).fill(15) as number[],
                    visibility: Array(24).fill(5000) as number[],
                    uv_index: Array(24).fill(1) as number[]
                },
                daily: {
                    time: Array(7).fill(new Date().toISOString()) as string[],
                    temperature_2m_max: Array(7).fill(14) as number[],
                    temperature_2m_min: Array(7).fill(8) as number[],
                    weather_code: Array(7).fill(61) as number[],
                    sunrise: Array(7).fill(new Date().toISOString()) as string[],
                    sunset: Array(7).fill(new Date().toISOString()) as string[],
                    uv_index_max: Array(7).fill(2) as number[],
                    wind_speed_10m_max: Array(7).fill(25) as number[],
                    precipitation_probability_max: Array(7).fill(80) as number[],
                    precipitation_sum: Array(7).fill(5) as number[]
                },
                timezone: 'Europe/London'
            }

                ; (global.fetch as Mock).mockResolvedValueOnce({
                    ok: true,
                    json: async () => mockResponse
                })

            const { fetchWeather } = await import('../services/weatherApi')
            const data = await fetchWeather(51.5074, -0.1278)

            expect(data.current.condition).toBe('rain')
        })

        it('should map wind direction degrees to compass direction', async () => {
            const mockResponse = {
                current: {
                    temperature_2m: 20,
                    apparent_temperature: 19,
                    weather_code: 0,
                    relative_humidity_2m: 50,
                    wind_speed_10m: 10,
                    wind_direction_10m: 0, // North
                    wind_gusts_10m: 15,
                    surface_pressure: 1013,
                    is_day: 1
                },
                hourly: {
                    time: Array(24).fill(new Date().toISOString()) as string[],
                    temperature_2m: Array(24).fill(20) as number[],
                    relative_humidity_2m: Array(24).fill(50) as number[],
                    weather_code: Array(24).fill(0) as number[],
                    wind_speed_10m: Array(24).fill(10) as number[],
                    visibility: Array(24).fill(10000) as number[],
                    uv_index: Array(24).fill(5) as number[]
                },
                daily: {
                    time: Array(7).fill(new Date().toISOString()) as string[],
                    temperature_2m_max: Array(7).fill(25) as number[],
                    temperature_2m_min: Array(7).fill(15) as number[],
                    weather_code: Array(7).fill(0) as number[],
                    sunrise: Array(7).fill(new Date().toISOString()) as string[],
                    sunset: Array(7).fill(new Date().toISOString()) as string[],
                    uv_index_max: Array(7).fill(8) as number[],
                    wind_speed_10m_max: Array(7).fill(20) as number[],
                    precipitation_probability_max: Array(7).fill(0) as number[],
                    precipitation_sum: Array(7).fill(0) as number[]
                },
                timezone: 'UTC'
            }

                ; (global.fetch as Mock).mockResolvedValueOnce({
                    ok: true,
                    json: async () => mockResponse
                })

            const { fetchWeather } = await import('../services/weatherApi')
            const data = await fetchWeather(51.5074, -0.1278)

            expect(data.current.windDirection).toBe('N')
        })

        it('should throw error on API failure', async () => {
            ; (global.fetch as Mock).mockResolvedValueOnce({
                ok: false,
                status: 500
            })

            const { fetchWeather } = await import('../services/weatherApi')

            await expect(fetchWeather(51.5074, -0.1278)).rejects.toThrow()
        })
    })

    describe('searchCities', () => {
        it('should search cities correctly', async () => {
            const mockResults = {
                results: [
                    {
                        id: 1,
                        name: 'London',
                        country: 'United Kingdom',
                        latitude: 51.5074,
                        longitude: -0.1278
                    }
                ]
            }

                ; (global.fetch as Mock).mockResolvedValueOnce({
                    ok: true,
                    json: async () => mockResults
                })

            const { searchCities } = await import('../services/weatherApi')
            const results = await searchCities('London')

            expect(results).toHaveLength(1)
            expect(results[0].name).toBe('London')
            expect(global.fetch).toHaveBeenCalled()
        })

        it('should return empty array for short query', async () => {
            const { searchCities } = await import('../services/weatherApi')
            const results = await searchCities('L')

            expect(results).toEqual([])
            expect(global.fetch).not.toHaveBeenCalled()
        })

        it('should return empty array for empty query', async () => {
            const { searchCities } = await import('../services/weatherApi')
            const results = await searchCities('')

            expect(results).toEqual([])
        })

        it('should return empty array when no results found', async () => {
            ; (global.fetch as Mock).mockResolvedValueOnce({
                ok: true,
                json: async () => ({})
            })

            const { searchCities } = await import('../services/weatherApi')
            const results = await searchCities('XYZ123NonExistent')

            expect(results).toEqual([])
        })

        it('should handle network errors gracefully', async () => {
            ; (global.fetch as Mock).mockRejectedValueOnce(new Error('Network error'))

            const { searchCities } = await import('../services/weatherApi')
            const results = await searchCities('London')

            expect(results).toEqual([])
        })
    })
})
