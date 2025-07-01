export class AudioProcessor {
  constructor(audioContext) {
    this.audioContext = audioContext;
  }

  process(buffer, thresholdDb, smoothing) {
    const processedBuffer = this.audioContext.createBuffer(
      buffer.numberOfChannels,
      buffer.length,
      buffer.sampleRate
    );

    // Configurações melhoradas para remoção de ruído
    const thresholdLinear = Math.pow(10, thresholdDb / 20);
    const fftSize = 2048;
    const overlap = 0.75; // Aumentando a sobreposição para melhor qualidade
    const hopSize = Math.floor(fftSize * (1 - overlap));

    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const inputData = buffer.getChannelData(channel);
      const outputData = processedBuffer.getChannelData(channel);

      // Zerar o buffer de saída
      for (let i = 0; i < outputData.length; i++) {
        outputData[i] = 0;
      }

      let position = 0;
      let windowSum = new Float32Array(outputData.length).fill(0);

      while (position + fftSize <= inputData.length) {
        // Extrair chunk de áudio
        const chunk = new Float32Array(fftSize);
        for (let i = 0; i < fftSize; i++) {
          chunk[i] = inputData[position + i] || 0;
        }

        // Aplicar janela de Hann
        const windowedChunk = this.applyHannWindow(chunk);

        // Processar o chunk
        const processedChunk = this.processChunk(
          windowedChunk,
          thresholdLinear,
          smoothing
        );

        // Reconstruir o sinal com sobreposição e soma
        for (let i = 0; i < processedChunk.length; i++) {
          const outputPos = position + i;
          if (outputPos < outputData.length) {
            const windowValue =
              0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));
            outputData[outputPos] += processedChunk[i] * windowValue;
            windowSum[outputPos] += windowValue * windowValue;
          }
        }

        position += hopSize;
      }

      // Normalizar o sinal reconstruído
      for (let i = 0; i < outputData.length; i++) {
        if (windowSum[i] > 0) {
          outputData[i] /= windowSum[i];
        }
      }
    }

    return processedBuffer;
  }

  processChunk(chunk, threshold, smoothing) {
    // Usar FFT real (simulado aqui para simplificação)
    // Em produção, considere usar uma biblioteca de FFT como FFT.js
    const numBands = 64; // Mais bandas para melhor resolução
    const bandMagnitudes = new Array(numBands).fill(0);

    // Simulação de análise espectral
    for (let i = 0; i < chunk.length; i++) {
      const band = Math.floor((i / chunk.length) * numBands);
      bandMagnitudes[band] += Math.abs(chunk[i]);
    }

    // Normalizar magnitudes
    const maxMagnitude = Math.max(...bandMagnitudes);
    if (maxMagnitude > 0) {
      for (let i = 0; i < bandMagnitudes.length; i++) {
        bandMagnitudes[i] /= maxMagnitude;
      }
    }

    // Aplicar suavização e limiar
    const smoothedMagnitudes = new Array(numBands).fill(0);
    for (let i = 0; i < bandMagnitudes.length; i++) {
      smoothedMagnitudes[i] =
        smoothing * (i > 0 ? smoothedMagnitudes[i - 1] : 0) +
        (1 - smoothing) * bandMagnitudes[i];

      // Aplicar gate de ruído com curva mais suave
      if (smoothedMagnitudes[i] < threshold) {
        smoothedMagnitudes[i] *= Math.sqrt(smoothedMagnitudes[i] / threshold);
      }
    }

    // Reconstruir o sinal
    const processedChunk = new Float32Array(chunk.length);
    for (let i = 0; i < processedChunk.length; i++) {
      const band = Math.floor((i / chunk.length) * numBands);
      const scale = smoothedMagnitudes[band] / (bandMagnitudes[band] || 1);
      processedChunk[i] = chunk[i] * scale;
    }

    return processedChunk;
  }

  applyHannWindow(data) {
    const windowed = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) {
      const windowValue =
        0.5 * (1 - Math.cos((2 * Math.PI * i) / (data.length - 1)));
      windowed[i] = data[i] * windowValue;
    }
    return windowed;
  }
}
