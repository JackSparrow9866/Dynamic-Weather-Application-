// Format time (e.g., 14:30)
export const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    })
}

// Format date (e.g., Mon, 12 Aug)
export const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
    })
}

// Determine gradient based on condition and time
export const getConditionGradient = (condition: string | null | undefined, isNight = false): string => {
    if (isNight) {
        return 'linear-gradient(to bottom, #08101C, #122036, #243B55)'
    }

    switch (condition?.toLowerCase()) {
        case 'clear':
        case 'sunny':
            return 'linear-gradient(to bottom, #4FA4F4, #8AC6FD, #E0F4FF)'
        case 'clouds':
        case 'cloudy':
        case 'partly cloudy':
        case 'partly-cloudy':
            return 'linear-gradient(to bottom, #758A9E, #A4B5C4, #DDE4E8)'
        case 'rain':
        case 'drizzle':
        case 'thunderstorm':
        case 'storm':
            return 'linear-gradient(to bottom, #3B4B5E, #5C6E82, #8FA1B5)'
        case 'snow':
            return 'linear-gradient(to bottom, #C8DDF2, #E1EEF6, #F5FAFC)'
        case 'mist':
        case 'fog':
            return 'linear-gradient(to bottom, #CCD6DD, #DDE4E8, #E8ECF0)'
        default:
            return 'linear-gradient(to bottom, #4FA4F4, #8AC6FD, #E0F4FF)'
    }
}
