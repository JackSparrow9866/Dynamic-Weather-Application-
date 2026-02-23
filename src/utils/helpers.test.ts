import { describe, it, expect } from 'vitest'
import { formatTime, formatDate, getConditionGradient } from './helpers'

describe('Helper Functions', () => {
    // ========================================
    // formatTime Tests
    // ========================================
    describe('formatTime', () => {
        it('should format time in 24-hour format', () => {
            const date = new Date('2023-01-01T14:30:00')
            const result = formatTime(date)
            expect(result).toMatch(/\d{1,2}:\d{2}/)
        })

        it('should format morning time correctly', () => {
            const date = new Date('2023-01-01T09:05:00')
            const result = formatTime(date)
            expect(result).toMatch(/09:05|9:05/)
        })

        it('should format midnight correctly', () => {
            const date = new Date('2023-01-01T00:00:00')
            const result = formatTime(date)
            expect(result).toMatch(/00:00|0:00/)
        })

        it('should format noon correctly', () => {
            const date = new Date('2023-01-01T12:00:00')
            const result = formatTime(date)
            expect(result).toMatch(/12:00/)
        })

        it('should format evening time correctly', () => {
            const date = new Date('2023-01-01T23:59:00')
            const result = formatTime(date)
            expect(result).toMatch(/23:59/)
        })
    })

    // ========================================
    // formatDate Tests
    // ========================================
    describe('formatDate', () => {
        it('should format date with weekday, day, and month', () => {
            const date = new Date('2023-08-12T12:00:00')
            const result = formatDate(date)
            expect(result).toBe('Sat, Aug 12')
        })

        it('should format first day of month', () => {
            const date = new Date('2023-01-01T12:00:00')
            const result = formatDate(date)
            expect(result).toBe('Sun, Jan 1')
        })

        it('should format last day of month', () => {
            const date = new Date('2023-12-31T12:00:00')
            const result = formatDate(date)
            expect(result).toBe('Sun, Dec 31')
        })

        it('should handle leap year date', () => {
            const date = new Date('2024-02-29T12:00:00')
            const result = formatDate(date)
            expect(result).toBe('Thu, Feb 29')
        })
    })

    // ========================================
    // getConditionGradient Tests
    // ========================================
    describe('getConditionGradient', () => {
        describe('Night Mode', () => {
            it('should return night gradient when isNight is true', () => {
                const gradient = getConditionGradient('clear', true)
                expect(gradient).toContain('#08101C')
                expect(gradient).toContain('#122036')
                expect(gradient).toContain('#243B55')
            })

            it('should return night gradient regardless of condition when isNight', () => {
                const conditions = ['clear', 'rain', 'snow', 'cloudy', 'fog']
                conditions.forEach(condition => {
                    const gradient = getConditionGradient(condition, true)
                    expect(gradient).toContain('#08101C')
                })
            })
        })

        describe('Clear Conditions', () => {
            it('should return clear day gradient for "clear"', () => {
                const gradient = getConditionGradient('clear', false)
                expect(gradient).toContain('#4FA4F4')
                expect(gradient).toContain('#E0F4FF')
            })

            it('should return clear day gradient for "sunny"', () => {
                const gradient = getConditionGradient('sunny', false)
                expect(gradient).toContain('#4FA4F4')
            })

            it('should handle uppercase "CLEAR"', () => {
                const gradient = getConditionGradient('CLEAR', false)
                expect(gradient).toContain('#4FA4F4')
            })

            it('should handle mixed case "Sunny"', () => {
                const gradient = getConditionGradient('Sunny', false)
                expect(gradient).toContain('#4FA4F4')
            })
        })

        describe('Cloudy Conditions', () => {
            it('should return cloudy gradient for "clouds"', () => {
                const gradient = getConditionGradient('clouds', false)
                expect(gradient).toContain('#758A9E')
            })

            it('should return cloudy gradient for "cloudy"', () => {
                const gradient = getConditionGradient('cloudy', false)
                expect(gradient).toContain('#758A9E')
            })

            it('should return cloudy gradient for "partly cloudy"', () => {
                const gradient = getConditionGradient('partly cloudy', false)
                expect(gradient).toContain('#758A9E')
            })

            it('should return cloudy gradient for "partly-cloudy"', () => {
                const gradient = getConditionGradient('partly-cloudy', false)
                expect(gradient).toContain('#758A9E')
            })
        })

        describe('Rain/Storm Conditions', () => {
            it('should return rain gradient for "rain"', () => {
                const gradient = getConditionGradient('rain', false)
                expect(gradient).toContain('#3B4B5E')
            })

            it('should return rain gradient for "drizzle"', () => {
                const gradient = getConditionGradient('drizzle', false)
                expect(gradient).toContain('#3B4B5E')
            })

            it('should return rain gradient for "thunderstorm"', () => {
                const gradient = getConditionGradient('thunderstorm', false)
                expect(gradient).toContain('#3B4B5E')
            })

            it('should return rain gradient for "storm"', () => {
                const gradient = getConditionGradient('storm', false)
                expect(gradient).toContain('#3B4B5E')
            })
        })

        describe('Snow Conditions', () => {
            it('should return snow gradient for "snow"', () => {
                const gradient = getConditionGradient('snow', false)
                expect(gradient).toContain('#C8DDF2')
                expect(gradient).toContain('#F5FAFC')
            })
        })

        describe('Fog/Mist Conditions', () => {
            it('should return fog gradient for "fog"', () => {
                const gradient = getConditionGradient('fog', false)
                expect(gradient).toContain('#CCD6DD')
            })

            it('should return fog gradient for "mist"', () => {
                const gradient = getConditionGradient('mist', false)
                expect(gradient).toContain('#CCD6DD')
            })
        })

        describe('Edge Cases', () => {
            it('should default to clear gradient for unknown condition', () => {
                const gradient = getConditionGradient('unknown', false)
                expect(gradient).toContain('#4FA4F4')
            })

            it('should handle null condition gracefully', () => {
                const gradient = getConditionGradient(null, false)
                expect(gradient).toContain('#4FA4F4')
            })

            it('should handle undefined condition gracefully', () => {
                const gradient = getConditionGradient(undefined, false)
                expect(gradient).toContain('#4FA4F4')
            })

            it('should handle empty string condition', () => {
                const gradient = getConditionGradient('', false)
                expect(gradient).toContain('#4FA4F4')
            })

            it('should return valid CSS gradient format', () => {
                const gradient = getConditionGradient('clear', false)
                expect(gradient).toMatch(/^linear-gradient\(to bottom,.*\)$/)
            })
        })
    })
})
