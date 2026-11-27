<template>
  <div class="settings" :class="[store.settingsPosition, { open: showSettings }]">
    <button 
      class="settings-btn" 
      @click="showSettings = !showSettings"
      :style="{ opacity: store.settingsOpacity }"
      title="视频设置"
    >⚙️</button>
    <div 
      class="panel" 
      v-if="showSettings"
      :style="{ opacity: store.settingsOpacity }"
    >
      <section class="panel-section">
        <div class="section-heading">
          <span class="section-title">视频来源</span>
          <span class="section-note">支持 YouTube、B站、本地文件与直链</span>
        </div>
        <div class="field">
          <label class="field-label" :style="{ color: store.viewerColor }">视听方</label>
          <div class="input-with-time">
            <input v-model="store.viewer.rawUrl" placeholder="粘贴链接" @input="handleUrlInput('viewer')" />
            <button class="upload-btn" @click="$refs.viewerFileInput.click()">上传</button>
            <input type="file" ref="viewerFileInput" accept="video/*" @change="handleFileUpload($event, 'viewer')" class="visually-hidden" />
            <input v-model.number="store.viewer.startTime" type="number" placeholder="秒" @input="handleUrlInput('viewer')" class="time-input" />
          </div>
        </div>
        <div class="field">
          <label class="field-label" :style="{ color: store.animeColor }">动漫方</label>
          <div class="input-with-time">
            <input v-model="store.anime.rawUrl" placeholder="粘贴链接" @input="handleUrlInput('anime')" />
            <button class="upload-btn" @click="$refs.animeFileInput.click()">上传</button>
            <input type="file" ref="animeFileInput" accept="video/*" @change="handleFileUpload($event, 'anime')" class="visually-hidden" />
            <input v-model.number="store.anime.startTime" type="number" placeholder="秒" @input="handleUrlInput('anime')" class="time-input" />
          </div>
        </div>
      </section>

      <section class="panel-section">
        <div class="section-heading">
          <span class="section-title">播放控制</span>
          <span class="section-note">点「同时播放」将两个视频对齐后一起播放</span>
        </div>
        <div class="sync-play-group">
          <button class="action-btn sync-play-btn" @click="handleSyncPlay">
            <span>▶</span> 同时播放
          </button>
          <div class="forward-controls">
            <span class="forward-label">同时前进</span>
            <div class="time-inputs">
              <input v-model.number="store.forwardMinutes" type="number" placeholder="0" class="forward-input" />
              <span>分</span>
              <input v-model.number="store.forwardSeconds" type="number" placeholder="0" class="forward-input" />
              <span>秒</span>
            </div>
            <button class="reset-btn" @click="resetForwardTime" title="重置时间">↺</button>
          </div>
        </div>
        <p class="field-hint">「同时前进」用于跳过统一视频内容（如片头），在各自开始时间的基础上再往后快进指定时间。</p>
        <button class="action-btn next-episode-btn" @click="handleNextEpisode($event)">⏭️ 下一集</button>
        <p class="field-hint">「下一集」目前仅适用于 B站分集视频。</p>
      </section>

      <section class="panel-section">
        <div class="section-heading">
          <span class="section-title">窗口布局</span>
          <span class="section-note">调整按钮位置、置顶、全屏与面板透明度</span>
        </div>
        <div class="field">
          <label class="field-label">按钮位置</label>
          <div class="radio-group">
            <label><input type="radio" value="left" v-model="store.settingsPosition" /> 左上角</label>
            <label><input type="radio" value="right" v-model="store.settingsPosition" /> 右上角</label>
          </div>
        </div>
        <div class="field">
          <label class="field-label">强制置顶</label>
          <div class="radio-group">
            <label><input type="radio" value="none" v-model="store.forcedTop" /> 无</label>
            <label><input type="radio" value="viewer" v-model="store.forcedTop" /> 视听方</label>
            <label><input type="radio" value="anime" v-model="store.forcedTop" /> 动漫方</label>
          </div>
        </div>
        <div class="field">
          <label class="field-label">全屏显示</label>
          <div class="radio-group">
            <label><input type="radio" value="none" v-model="store.fullScreen" /> 无</label>
            <label><input type="radio" value="viewer" v-model="store.fullScreen" /> 视听方</label>
            <label><input type="radio" value="anime" v-model="store.fullScreen" /> 动漫方</label>
          </div>
        </div>
        <div class="field">
          <label class="field-label">面板透明度</label>
          <div class="slider-group">
            <input 
              type="range" 
              min="0.3" 
              max="1" 
              step="0.05" 
              v-model.number="store.settingsOpacity" 
            />
            <span class="opacity-value">{{ Math.round(store.settingsOpacity * 100) }}%</span>
          </div>
        </div>
      </section>

      <section class="panel-section">
        <div class="section-heading">
          <span class="section-title">极简界面</span>
          <span class="section-note">功能会少一些，但点击播放器不会跳转到平台网站</span>
        </div>
        <div class="field">
          <label class="field-label">B站极简界面</label>
          <div class="radio-group">
            <label><input type="radio" :value="false" v-model="store.bilibiliMinimalMode" /> 关闭</label>
            <label><input type="radio" :value="true" v-model="store.bilibiliMinimalMode" /> 开启</label>
          </div>
        </div>
        <div class="field">
          <label class="field-label">YT 极简界面</label>
          <div class="radio-group">
            <label><input type="radio" :value="false" v-model="store.youTubeMinimalMode" /> 关闭</label>
            <label><input type="radio" :value="true" v-model="store.youTubeMinimalMode" /> 开启</label>
          </div>
        </div>
      </section>

      <section class="panel-section">
        <div class="section-heading">
          <span class="section-title">分享</span>
          <span class="section-note">导出包含两个视频链接和开始时间的本网站链接，可在电脑上操作后发给移动设备使用</span>
        </div>
        <button class="action-btn export-btn" @click="handleExportLink">🔗 导出视频配置链接</button>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { store, setPlayerSource, setPlayerFile } from '@/utils/store'
import { eventBus } from '@/utils/eventBus'
import { createPlayer, getNextEpisodeUrl } from '@/utils/VideoPlayer'

const showSettings = ref(true)

const flashButton = (event, text) => {
  const btn = event?.target?.closest('button')
  if (!btn) return
  const originalText = btn.innerHTML
  btn.innerHTML = text
  setTimeout(() => { btn.innerHTML = originalText }, 2000)
}

const handleFileUpload = (event, type) => {
  const file = event.target.files[0]
  if (!file) return
  setPlayerFile(type, file)
}

const handleUrlInput = (type) => {
  setPlayerSource(type, store[type].rawUrl)
}

const handleSyncPlay = () => {
  const totalOffset = (store.forwardMinutes || 0) * 60 + (store.forwardSeconds || 0)
  eventBus.emit('sync-forward', totalOffset)
}

const handleNextEpisode = (e) => {
  let switched = false

  if (store.viewer.type === 'youtube' || store.viewer.type === 'bilibili') {
    const newUrl = getNextEpisodeUrl(store.viewer.rawUrl)
    if (newUrl && newUrl !== store.viewer.rawUrl) {
      const newPlayer = createPlayer(newUrl)
      newPlayer.startTime = store.viewer.startTime
      store.viewer = newPlayer
      switched = true
    }
  }
  
  if (store.anime.type === 'youtube' || store.anime.type === 'bilibili') {
    const newUrl = getNextEpisodeUrl(store.anime.rawUrl)
    if (newUrl && newUrl !== store.anime.rawUrl) {
      const newPlayer = createPlayer(newUrl)
      newPlayer.startTime = store.anime.startTime
      store.anime = newPlayer
      switched = true
    }
  }

  if (!switched) flashButton(e, '无下一集')
}

const resetForwardTime = () => {
  store.forwardMinutes = 0
  store.forwardSeconds = 0
}

const handleExportLink = async (e) => {
  const baseUrl = 'https://noodles-lover.github.io/VideoSynchronizer/'
  const params = new URLSearchParams()
  
  if (store.viewer.type !== 'local' && store.viewer.rawUrl) {
    params.append('v_url', store.viewer.rawUrl)
    if (store.viewer.startTime > 0) params.append('v_t', store.viewer.startTime)
  }
  
  if (store.anime.type !== 'local' && store.anime.rawUrl) {
    params.append('a_url', store.anime.rawUrl)
    if (store.anime.startTime > 0) params.append('a_t', store.anime.startTime)
  }
  
  if (store.forwardMinutes > 0) params.append('f_m', store.forwardMinutes)
  if (store.forwardSeconds > 0) params.append('f_s', store.forwardSeconds)

  if (!params.toString()) {
    flashButton(e, '无在线视频')
    return
  }
  
  const fullUrl = `${baseUrl}?${params.toString()}`
  
  const copyToClipboard = async (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch (err) {
        console.warn('Clipboard API failed', err)
      }
    }
    
    const textArea = document.createElement("textarea")
    textArea.value = text
    textArea.style.position = "fixed"
    textArea.style.left = "-9999px"
    textArea.style.top = "0"
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    
    try {
      const successful = document.execCommand('copy')
      document.body.removeChild(textArea)
      return successful
    } catch (err) {
      document.body.removeChild(textArea)
      return false
    }
  }

  const success = await copyToClipboard(fullUrl)
  
  if (success) {
    flashButton(e, '✅ 已复制！')
  } else {
    prompt('请手动复制链接：', fullUrl)
  }
}
</script>

<style scoped>
.settings { position: absolute; top: 16px; z-index: 1000; display: flex; flex-direction: column; }
.settings.right { right: 16px; align-items: flex-end; }
.settings.left { left: 16px; align-items: flex-start; }

.settings-btn {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  border: 1px solid rgba(31, 35, 40, 0.12);
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  font-size: 17px;
  line-height: 1;
  transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
}
.settings-btn:hover { transform: rotate(25deg); box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16); }
.settings-btn:active { transform: rotate(0) scale(0.94); }

.panel {
  margin-top: 8px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  color: #1f2328;
  border: 1px solid rgba(31, 35, 40, 0.12);
  border-radius: 12px;
  padding: 4px 1.5vw 1.5vw;
  width: 50vw;
  min-width: 400px;
  max-height: calc(100vh - 100px);
  overflow-y: auto;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
}

.panel-section { padding: 1.2vw 0; }
.panel-section:first-child { padding-top: 0.8vw; }
.panel-section + .panel-section { border-top: 1px solid rgba(31, 35, 40, 0.1); }

.section-heading {
  display: flex;
  align-items: baseline;
  gap: 0.8vw;
  margin-bottom: 0.9vw;
  flex-wrap: wrap;
}
.section-title { font-size: clamp(15px, 1.15vw, 18px); font-weight: 700; color: #0969da; letter-spacing: 0.02em; }
.section-note { flex: 1; min-width: 160px; }
.section-note, .field-hint { font-size: clamp(11px, 0.85vw, 13px); color: #6e7781; line-height: 1.5; }
.field-hint { margin: 0.3vw 0 0.8vw; }

.field { display: flex; flex-wrap: wrap; align-items: center; gap: 1vw; margin-bottom: 0.8vw; }
.field-label { width: 7vw; min-width: 76px; font-size: clamp(14px, 0.95vw, 18px); color: #57606a; font-weight: 500; }

.field input:not([type="radio"]):not([type="range"]):not([type="file"]) {
  flex: 1;
  padding: 0.6vw 0.8vw;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  font-size: clamp(12px, 1vw, 16px);
  background: rgba(255, 255, 255, 0.85);
  min-width: 0;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.field input:not([type="radio"]):not([type="range"]):not([type="file"]):focus {
  outline: none;
  border-color: #0969da;
  box-shadow: 0 0 0 3px rgba(9, 105, 218, 0.12);
}

.upload-btn {
  padding: 0.6vw 1vw;
  background: #f6f8fa;
  border: 1px solid #d0d7de;
  border-radius: 6px;
  font-size: clamp(11px, 0.9vw, 14px);
  color: #24292f;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s, border-color 0.2s;
}
.upload-btn:hover { background: #eef1f4; border-color: #afb8c1; }
.upload-btn:active { background: #e4e8ec; }

.input-with-time { flex: 1; display: flex; gap: 0.5vw; align-items: center; }
.time-input { width: 3.5vw !important; min-width: 45px !important; flex: none !important; text-align: center; }
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.radio-group { display: flex; gap: 1vw; font-size: clamp(12px, 0.9vw, 15px); color: #444; flex-wrap: wrap; }
.radio-group label { display: flex; align-items: center; gap: 0.35vw; cursor: pointer; width: auto; min-width: 0; }
.radio-group input[type="radio"] { accent-color: #0969da; cursor: pointer; }
.slider-group { flex: 1; display: flex; align-items: center; gap: 1vw; }
.slider-group input[type="range"] { flex: 1; cursor: pointer; accent-color: #0969da; }
.opacity-value { font-size: clamp(11px, 0.9vw, 14px); color: #666; min-width: 35px; }

.forward-input {
  width: 2.5vw !important;
  min-width: 35px !important;
  flex: none !important;
  text-align: center;
  padding: 0.3vw !important;
  border: 1px solid #d0d7de;
  border-radius: 4px;
  background: white;
}

.sync-play-group { display: flex; align-items: stretch; gap: 0.8vw; width: 100%; }
.forward-controls {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4vw;
  font-size: clamp(12px, 0.9vw, 15px);
  color: #666;
  background: #f6f8fa;
  padding: 0.4vw 0.8vw;
  border-radius: 8px;
  border: 1px solid #d0d7de;
}
.forward-label { font-weight: 500; color: #444; white-space: nowrap; }
.time-inputs { display: flex; align-items: center; gap: 0.3vw; }
.reset-btn {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 1.2vw;
  padding: 0 0.2vw;
  transition: color 0.2s, transform 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.reset-btn:hover { color: #57606a; transform: rotate(-90deg); }

.action-btn {
  width: 100%;
  padding: 0.75vw;
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: clamp(13px, 1.05vw, 16px);
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5vw;
  transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
}
.action-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); }
.action-btn:active { transform: translateY(0); box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.15); }

.sync-play-btn { flex: 1; background: #2ea44f; }
.sync-play-btn:hover { background: #2c974b; }
.sync-play-btn span { font-size: 1vw; }

.next-episode-btn { background: #8b5cf6; }
.next-episode-btn:hover { background: #7c3aed; }

.export-btn { background: #0969da; }
.export-btn:hover { background: #0550ae; }

@media (max-width: 640px) {
  .panel { width: calc(100vw - 32px); min-width: 0; padding: 12px; }
  .panel-section { padding: 14px 0; }
  .section-heading { flex-direction: column; gap: 2px; }
  .field-label { width: 100%; min-width: 0; }
  .input-with-time { width: 100%; flex-wrap: wrap; }
  .time-input { width: 64px !important; min-width: 64px !important; }
  .sync-play-group { flex-direction: column; }
  .action-btn { padding: 10px; }
  .sync-play-btn span { font-size: 14px; }
  .reset-btn { font-size: 18px; }
}
</style>
