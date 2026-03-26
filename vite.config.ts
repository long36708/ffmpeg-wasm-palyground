import {defineConfig, Plugin} from 'vite'
import vue from '@vitejs/plugin-vue'

function addCorpHeaders(): Plugin {
    return {
        name: 'add-corp-headers',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                if (req.url?.includes('ffmpeg-core') || req.url?.includes('ffmpeg-worker')) {
                    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
                }
                next()
            })
        }
    }
}

export default defineConfig({
    plugins: [vue(), addCorpHeaders()],
    optimizeDeps: {
        exclude: ['@ffmpeg/ffmpeg','@ffmpeg/util']
    },
    server: {
        headers: {
            'Cross-Origin-Embedder-Policy': 'require-corp',
            'Cross-Origin-Opener-Policy': 'same-origin'
        },
        port: 5173
    },
    preview: {
        headers: {
            'Cross-Origin-Embedder-Policy': 'require-corp',
            'Cross-Origin-Opener-Policy': 'same-origin'
        }
    },
    worker: {
        format: 'es'
    }
})
