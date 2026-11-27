import { reactive, watch } from 'vue'
import { createPlayer, updatePlayerSource, LocalVideo } from '@/utils/VideoPlayer'

export const store = reactive({
  viewer: createPlayer(''),
  anime: createPlayer(''),
  viewerColor: '#3498db',
  animeColor: '#e74c3c',
  forcedTop: 'none',
  fullScreen: 'none',
  settingsPosition: 'right', // 'left' or 'right'
  settingsOpacity: 0.85,
  viewerOpacity: 1,
  animeOpacity: 1,
  forwardMinutes: 0,
  forwardSeconds: 0,
  bilibiliMinimalMode: false,
  youTubeMinimalMode: false
})

export function setPlayerSource(paneId, source) {
  if (paneId !== 'viewer' && paneId !== 'anime') return
  store[paneId] = updatePlayerSource(store[paneId], source)
}

export function setPlayerFile(paneId, file) {
  if (paneId !== 'viewer' && paneId !== 'anime') return
  const player = new LocalVideo()
  player.load(file)
  store[paneId] = player
}

watch(() => store.fullScreen, (newVal) => {
  if (newVal === 'viewer') {
    // 全屏視聽方時，自動置頂動漫方
    store.forcedTop = 'anime'
  } else if (newVal === 'anime') {
    // 全屏動漫方時，自動置頂視聽方
    store.forcedTop = 'viewer'
  }
})

function applyMinimalMode(player, type) {
  if (!player || !player.setMinimalMode) return
  if (type === 'bilibili') {
    player.setMinimalMode(store.bilibiliMinimalMode)
  } else if (type === 'youtube') {
    player.setMinimalMode(store.youTubeMinimalMode)
  }
}

watch(() => store.bilibiliMinimalMode, () => {
  applyMinimalMode(store.viewer, 'bilibili')
  applyMinimalMode(store.anime, 'bilibili')
})

watch(() => store.youTubeMinimalMode, () => {
  applyMinimalMode(store.viewer, 'youtube')
  applyMinimalMode(store.anime, 'youtube')
})

// 播放器实例替换后，等响应式更新完成再应用极简模式
watch(() => store.viewer.type, (newType) => {
  setTimeout(() => applyMinimalMode(store.viewer, newType), 0)
})

watch(() => store.anime.type, (newType) => {
  setTimeout(() => applyMinimalMode(store.anime, newType), 0)
})
