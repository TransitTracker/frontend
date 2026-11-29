import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

export default defineNuxtPlugin(() => {
  if (typeof window !== 'undefined') {
    window.Pusher = Pusher
  }

  const config = useRuntimeConfig().public

  const laravelEcho = new Echo({
    broadcaster: 'pusher',
    key: config.wsKey,
    wsHost: config.wsHost,
    forceTLS: true,
    disableStats: true,
    enabledTransports: ['ws', 'wss'],
  })

  return {
    provide: {
      echo: laravelEcho,
    },
  }
})
