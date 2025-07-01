export class Visualizer {
  constructor() {
    this.waveformCanvas = document.getElementById("waveformCanvas");
    this.originalSpectrum = document.getElementById("originalSpectrum");
    this.processedSpectrum = document.getElementById("processedSpectrum");

    this.waveformCtx = this.waveformCanvas.getContext("2d");
    this.originalCtx = this.originalSpectrum.getContext("2d");
    this.processedCtx = this.processedSpectrum.getContext("2d");

    this.animationId = null;
    this.analyserOriginal = null;
    this.analyserProcessed = null;
    this.dataArrayOriginal = null;
    this.dataArrayProcessed = null;

    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());
  }

  resizeCanvas() {
    const width = this.waveformCanvas.offsetWidth;
    const height = this.waveformCanvas.offsetHeight;

    this.waveformCanvas.width = width;
    this.waveformCanvas.height = height;
    this.originalSpectrum.width = width;
    this.originalSpectrum.height = height;
    this.processedSpectrum.width = width;
    this.processedSpectrum.height = height;
  }

  drawWaveform(buffer) {
    const width = this.waveformCanvas.width;
    const height = this.waveformCanvas.height;
    const channelData = buffer.getChannelData(0);
    const step = Math.ceil(channelData.length / width);
    const amp = height / 2;

    this.waveformCtx.clearRect(0, 0, width, height);
    this.waveformCtx.fillStyle = "rgba(42, 63, 84, 0.1)";
    this.waveformCtx.strokeStyle = "#2a3f54";
    this.waveformCtx.lineWidth = 2;
    this.waveformCtx.beginPath();

    for (let i = 0; i < width; i++) {
      let min = 1.0;
      let max = -1.0;

      for (let j = 0; j < step; j++) {
        const datum = channelData[i * step + j] || 0;
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }

      const x = i;
      const yMin = (1 + min) * amp;
      const yMax = (1 + max) * amp;

      if (i === 0) {
        this.waveformCtx.moveTo(x, yMin);
      } else {
        this.waveformCtx.lineTo(x, yMin);
      }

      this.waveformCtx.lineTo(x, yMax);
    }

    this.waveformCtx.stroke();
  }

  startVisualization(analyserOriginal, analyserProcessed) {
    this.analyserOriginal = analyserOriginal;
    this.analyserProcessed = analyserProcessed;

    if (this.analyserOriginal) {
      this.analyserOriginal.fftSize = 2048;
      this.dataArrayOriginal = new Uint8Array(
        this.analyserOriginal.frequencyBinCount
      );
    }

    if (this.analyserProcessed) {
      this.analyserProcessed.fftSize = 2048;
      this.dataArrayProcessed = new Uint8Array(
        this.analyserProcessed.frequencyBinCount
      );
    }

    this.stopVisualization();
    this.draw();
  }

  draw() {
    this.animationId = requestAnimationFrame(() => this.draw());

    const width = this.originalSpectrum.width;
    const height = this.originalSpectrum.height;

    // Desenhar espectro original
    if (this.analyserOriginal && this.dataArrayOriginal) {
      this.analyserOriginal.getByteFrequencyData(this.dataArrayOriginal);
      this.originalCtx.clearRect(0, 0, width, height);

      const barWidth = (width / this.dataArrayOriginal.length) * 2.5;
      for (let i = 0; i < this.dataArrayOriginal.length; i++) {
        const barHeight = (this.dataArrayOriginal[i] / 255) * height;
        const x = i * barWidth;

        // Gradiente de cor para melhor visualização
        const hue = 240 - (i / this.dataArrayOriginal.length) * 240;
        this.originalCtx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        this.originalCtx.fillRect(x, height - barHeight, barWidth, barHeight);
      }
    }

    // Desenhar espectro processado
    if (this.analyserProcessed && this.dataArrayProcessed) {
      this.analyserProcessed.getByteFrequencyData(this.dataArrayProcessed);
      this.processedCtx.clearRect(0, 0, width, height);

      const barWidth = (width / this.dataArrayProcessed.length) * 2.5;
      for (let i = 0; i < this.dataArrayProcessed.length; i++) {
        const barHeight = (this.dataArrayProcessed[i] / 255) * height;
        const x = i * barWidth;

        // Gradiente de cor diferente para distinguir
        const hue = 120 - (i / this.dataArrayProcessed.length) * 120;
        this.processedCtx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        this.processedCtx.fillRect(x, height - barHeight, barWidth, barHeight);
      }
    }
  }

  stopVisualization() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  clearCanvases() {
    this.waveformCtx.clearRect(
      0,
      0,
      this.waveformCanvas.width,
      this.waveformCanvas.height
    );
    this.originalCtx.clearRect(
      0,
      0,
      this.originalSpectrum.width,
      this.originalSpectrum.height
    );
    this.processedCtx.clearRect(
      0,
      0,
      this.processedSpectrum.width,
      this.processedSpectrum.height
    );
  }
}
