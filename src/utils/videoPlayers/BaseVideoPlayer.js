export class VideoPlayer {
  constructor() {
    this.displayText = '';
    this.rawUrl = '';
    this.embedUrl = '';
    this.startTime = 0;
    this.type = 'none'; // 'youtube', 'bilibili', 'local', 'direct', 'none'
  }

  // 兜底实现避免缺失方法的播放器中断事件总线
  load(source) {
    console.log('Base player load called with:', source);
  }

  play(videoElement) {
    console.log('Base player play called');
  }

  seekAndPlay(videoElement, offsetSeconds) {
    console.log('Base player seekAndPlay called with offset:', offsetSeconds);
  }
}
