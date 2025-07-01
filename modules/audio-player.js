export class AudioPlayer {
  constructor() {
    this.audioContext = new (window.AudioContext ||
      window.webkitAudioContext)();
    this.originalSource = null;
    this.processedSource = null;
    this.analyserOriginal = null;
    this.analyserProcessed = null;
  }

  playOriginal(buffer) {
    this.stop();

    this.originalSource = this.audioContext.createBufferSource();
    this.originalSource.buffer = buffer;

    // Criar chain de efeitos para melhor qualidade
    const compressor = this.audioContext.createDynamicsCompressor();
    compressor.threshold.value = -30;
    compressor.knee.value = 10;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.1;
    compressor.release.value = 0.25;

    this.analyserOriginal = this.audioContext.createAnalyser();
    this.analyserOriginal.smoothingTimeConstant = 0.8;
    this.analyserOriginal.fftSize = 2048;

    this.originalSource.connect(compressor);
    compressor.connect(this.analyserOriginal);
    this.analyserOriginal.connect(this.audioContext.destination);

    this.originalSource.start();
    return this.analyserOriginal;
  }

  playProcessed(buffer) {
    this.stop();

    this.processedSource = this.audioContext.createBufferSource();
    this.processedSource.buffer = buffer;

    // Chain de efeitos para áudio processado
    const compressor = this.audioContext.createDynamicsCompressor();
    compressor.threshold.value = -30;
    compressor.knee.value = 10;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.1;
    compressor.release.value = 0.25;

    this.analyserProcessed = this.audioContext.createAnalyser();
    this.analyserProcessed.smoothingTimeConstant = 0.8;
    this.analyserProcessed.fftSize = 2048;

    this.processedSource.connect(compressor);
    compressor.connect(this.analyserProcessed);
    this.analyserProcessed.connect(this.audioContext.destination);

    this.processedSource.start();
    return this.analyserProcessed;
  }

  stop() {
    if (this.originalSource) {
      this.originalSource.stop();
      this.originalSource = null;
    }

    if (this.processedSource) {
      this.processedSource.stop();
      this.processedSource = null;
    }

    this.analyserOriginal = null;
    this.analyserProcessed = null;
  }
}
