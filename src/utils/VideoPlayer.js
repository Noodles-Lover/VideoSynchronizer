import { useYouTube } from '@/utils/useYouTube';
import { useBilibili } from '@/utils/useBilibili';
import { VideoPlayer } from './videoPlayers/BaseVideoPlayer.js';
import { YouTubeVideo } from './videoPlayers/YouTubeVideo.js';
import { LocalVideo } from './videoPlayers/LocalVideo.js';
import { DirectLinkVideo } from './videoPlayers/DirectLinkVideo.js';
import { BilibiliVideo } from './videoPlayers/BilibiliVideo.js';

const { isYouTube, getNextYouTubeUrl } = useYouTube();
const { isBilibili, getNextBilibiliUrl } = useBilibili();

export function createPlayer(source) {
  if (!source) {
    return new VideoPlayer();
  }
  
  const sourceStr = String(source).trim();
  
  if (isYouTube(sourceStr)) {
    const p = new YouTubeVideo();
    p.load(sourceStr);
    return p;
  } else if (isBilibili(sourceStr)) {
    const p = new BilibiliVideo();
    p.load(sourceStr);
    return p;
  } else if (sourceStr.startsWith('http') || sourceStr.startsWith('/') || sourceStr.startsWith('./')) {
    const p = new DirectLinkVideo();
    p.load(sourceStr);
    return p;
  } else {
    const p = new LocalVideo();
    p.load(source);
    return p;
  }
}

// 本地文件的 rawUrl 只是显示标记，createPlayer 无法据此重建播放器
export function updatePlayerSource(player, source) {
  const sourceText = String(source)
  if (sourceText.startsWith('本地文件:')) return player

  const nextPlayer = createPlayer(sourceText)
  // 尚未构成有效地址时保留原实例，避免输入框因实例替换被清空
  if (nextPlayer.type === 'local') return player

  if (nextPlayer.type === player.type) {
    if (player.type === 'bilibili') {
      player.load(sourceText, true)
    } else {
      player.load(sourceText)
    }
    return player
  }

  // 新来源自带时间戳时以它为准，否则沿用当前设置的开始时间
  const hasOwnTimestamp = (nextPlayer.type === 'youtube' || nextPlayer.type === 'bilibili') && nextPlayer.startTime > 0
  if (!hasOwnTimestamp) {
    nextPlayer.startTime = player.startTime
  }

  return nextPlayer
}

export function getNextEpisodeUrl(url) {
  if (!url) return url
  if (isYouTube(url)) {
    return getNextYouTubeUrl(url)
  } else if (isBilibili(url)) {
    return getNextBilibiliUrl(url)
  }
  return url
}

export { YouTubeVideo, LocalVideo, DirectLinkVideo, BilibiliVideo };
