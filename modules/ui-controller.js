export class UIController {
  constructor() {
    this.playOriginalBtn = document.getElementById("playOriginalBtn");
    this.playProcessedBtn = document.getElementById("playProcessedBtn");
    this.processBtn = document.getElementById("processBtn");
    this.downloadBtn = document.getElementById("downloadBtn");
    this.resetBtn = document.getElementById("resetBtn");
    this.progressContainer = document.getElementById("progressContainer");
    this.progressBar = document.getElementById("progressBar");
    this.noiseThreshold = document.getElementById("noiseThreshold");
    this.thresholdValue = document.getElementById("thresholdValue");
    this.smoothingFactor = document.getElementById("smoothingFactor");
    this.smoothingValue = document.getElementById("smoothingValue");
    this.fileDuration = document.getElementById("fileDuration");

    this.audioBuffer = null;
    this.processedBuffer = null;
    this.isProcessing = false;

    this.noiseThreshold.value = -45;
    this.thresholdValue.textContent = -45;
    this.smoothingFactor.value = 0.7;
    this.smoothingValue.textContent = 0.7;
  }

  init(modules) {
    this.modules = modules;
    this.fileManager = modules.fileManager;
    this.audioDecoder = modules.audioDecoder;
    this.audioProcessor = modules.audioProcessor;
    this.audioPlayer = modules.audioPlayer;
    this.visualizer = modules.visualizer;

    this.fileManager.init({
      onFileLoaded: (arrayBuffer) => this.handleFileLoaded(arrayBuffer),
    });

    this.playOriginalBtn.addEventListener("click", () => this.playOriginal());
    this.playProcessedBtn.addEventListener("click", () => this.playProcessed());
    this.processBtn.addEventListener("click", () => this.processAudio());
    this.downloadBtn.addEventListener("click", () => this.downloadProcessed());
    this.resetBtn.addEventListener("click", () => this.reset());

    this.noiseThreshold.addEventListener("input", () => {
      this.thresholdValue.textContent = this.noiseThreshold.value;
    });

    this.smoothingFactor.addEventListener("input", () => {
      this.smoothingValue.textContent = parseFloat(
        this.smoothingFactor.value
      ).toFixed(2);
    });
  }

  async handleFileLoaded(arrayBuffer) {
    try {
      const { buffer, duration } = await this.audioDecoder.decode(arrayBuffer);
      this.audioBuffer = buffer;
      this.fileDuration.textContent = duration;
      this.enableButtons([
        this.playOriginalBtn,
        this.processBtn,
        this.resetBtn,
      ]);
      this.visualizer.drawWaveform(buffer);
    } catch (error) {
      alert("Erro ao carregar o arquivo de áudio.");
    }
  }

  async processAudio() {
    if (!this.audioBuffer || this.isProcessing) return;

    this.isProcessing = true;
    this.progressContainer.classList.add("show");
    this.processBtn.disabled = true;

    try {
      const thresholdDb = parseFloat(this.noiseThreshold.value);
      const smoothing = parseFloat(this.smoothingFactor.value);

      // Adicionar delay para permitir que a UI atualize
      await new Promise((resolve) => setTimeout(resolve, 100));

      this.processedBuffer = this.audioProcessor.process(
        this.audioBuffer,
        thresholdDb,
        smoothing
      );

      this.enableButtons([this.playProcessedBtn, this.downloadBtn]);
      this.visualizer.drawWaveform(this.processedBuffer);

      // Atualizar visualização do espectro
      if (
        this.audioPlayer.analyserOriginal &&
        this.audioPlayer.analyserProcessed
      ) {
        this.visualizer.startVisualization(
          this.audioPlayer.analyserOriginal,
          this.audioPlayer.analyserProcessed
        );
      }
    } catch (error) {
      console.error("Erro no processamento:", error);
      alert("Ocorreu um erro durante o processamento.");
    } finally {
      this.isProcessing = false;
      this.processBtn.disabled = false;
      this.progressContainer.classList.remove("show");
    }
  }

  playOriginal() {
    if (!this.audioBuffer) return;

    const analyser = this.audioPlayer.playOriginal(this.audioBuffer);
    this.visualizer.startVisualization(analyser, analyser);

    this.playOriginalBtn.textContent = "Parar";
    this.playOriginalBtn.removeEventListener("click", this.playOriginal);
    this.playOriginalBtn.addEventListener("click", () => this.stopAudio());
  }

  playProcessed() {
    if (!this.processedBuffer) return;

    const analyser = this.audioPlayer.playProcessed(this.processedBuffer);
    this.visualizer.startVisualization(analyser, analyser);

    this.playProcessedBtn.textContent = "Parar";
    this.playProcessedBtn.removeEventListener("click", this.playProcessed);
    this.playProcessedBtn.addEventListener("click", () => this.stopAudio());
  }

  stopAudio() {
    this.audioPlayer.stop();
    this.visualizer.stopVisualization();

    this.playOriginalBtn.textContent = "Ouvir Original";
    this.playOriginalBtn.removeEventListener("click", this.stopAudio);
    this.playOriginalBtn.addEventListener("click", () => this.playOriginal());

    this.playProcessedBtn.textContent = "Ouvir Processado";
    this.playProcessedBtn.removeEventListener("click", this.stopAudio);
    this.playProcessedBtn.addEventListener("click", () => this.playProcessed());
  }

  downloadProcessed() {
    if (!this.processedBuffer) return;

    const wavBuffer = this.audioBufferToWav(this.processedBuffer);
    const blob = new Blob([wavBuffer], { type: "audio/wav" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    a.download = "audio_processed.wav";
    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  audioBufferToWav(buffer) {
    const numChannels = buffer.numberOfChannels;
    const length = buffer.length;
    const sampleRate = buffer.sampleRate;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;

    const bufferSize = 44 + length * blockAlign;
    const wavBuffer = new ArrayBuffer(bufferSize);
    const view = new DataView(wavBuffer);

    this.writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + length * blockAlign, true);
    this.writeString(view, 8, "WAVE");
    this.writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bytesPerSample * 8, true);
    this.writeString(view, 36, "data");
    view.setUint32(40, length * blockAlign, true);

    const offset = 44;
    for (let i = 0; i < numChannels; i++) {
      const channelData = buffer.getChannelData(i);
      for (let j = 0; j < channelData.length; j++) {
        const sample = Math.max(-1, Math.min(1, channelData[j]));
        const value = sample < 0 ? sample * 32768 : sample * 32767;
        view.setInt16(
          offset + j * blockAlign + i * bytesPerSample,
          value,
          true
        );
      }
    }

    return wavBuffer;
  }

  writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  reset() {
    this.stopAudio();
    this.visualizer.stopVisualization();

    this.audioBuffer = null;
    this.processedBuffer = null;

    this.visualizer.clearCanvases();

    this.fileManager.fileInfo.classList.remove("show");
    this.progressContainer.classList.remove("show");
    this.progressBar.style.width = "0%";
    this.progressBar.textContent = "0%";

    this.playOriginalBtn.disabled = true;
    this.playProcessedBtn.disabled = true;
    this.processBtn.disabled = true;
    this.downloadBtn.disabled = true;
    this.resetBtn.disabled = true;

    this.playOriginalBtn.textContent = "Ouvir Original";
    this.playOriginalBtn.removeEventListener("click", this.stopAudio);
    this.playOriginalBtn.addEventListener("click", () => this.playOriginal());

    this.playProcessedBtn.textContent = "Ouvir Processado";
    this.playProcessedBtn.removeEventListener("click", this.stopAudio);
    this.playProcessedBtn.addEventListener("click", () => this.playProcessed());

    this.fileManager.fileInput.value = "";
  }

  enableButtons(buttons) {
    buttons.forEach((btn) => {
      btn.disabled = false;
    });
  }
}
