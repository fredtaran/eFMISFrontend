<script>
import { useCurrentTime } from '../composables/useCurrentTime';

export default {
    name: 'DigitalClock',
    setup() {
        const { currentTime } = useCurrentTime();
        return { currentTime };
    },
};
</script>

<template>
    <p class="text-xl font-bold text-gray-700">{{ currentTime.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }) }} {{
        currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toUpperCase() }}
    </p>
</template>