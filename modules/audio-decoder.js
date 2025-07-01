export class AudioDecoder {
  constructor() {
    this.audioContext = null;
  }

  async decode(arrayBuffer) {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
    }

    try {
      const buffer = await this.audioContext.decodeAudioData(arrayBuffer);
      return {
        buffer,
        duration: this.formatDuration(buffer.duration),
      };
    } catch (error) {
      console.error("Erro ao decodificar áudio:", error);
      throw error;
    }
  }

  formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  }
}
