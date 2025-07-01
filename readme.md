# AudioClean - Processamento de Áudio Web

![AudioClean Logo](audio-clean.gif)

## 🛠 Tecnologias Utilizadas

- **Web Audio API**: Processamento de áudio em tempo real
- **FFT (Transformada Rápida de Fourier)**: Análise espectral para identificação de ruídos
- **Web Workers**: Processamento em segundo plano
- **Canvas API**: Visualização de waveforms e espectros
- **Modulação por Janelas (Hann Window)**: Redução de artefatos no processamento

## 🔍 Técnicas Avançadas

1. **Noise Gate Dinâmico**:

   - Limiar ajustável em dB
   - Suavização espectral personalizável
   - Redução não-linear para preservar transientes

2. **Reconstrução de Sinal**:

   - Overlap-add (OLA) com 75% de sobreposição
   - Normalização de energia por janela
   - FFT de 2048 pontos para alta resolução

3. **Pós-processamento**:
   - Compressão dinâmica integrada
   - Equalização espectral adaptativa
   - Cancelamento de artefatos digitais

## 📊 Estudo de Caso: Podcast com Ruído de Fundo

**Cenário**:
Arquivo WAV (44.1kHz/16bit) com:

- Voz humana (200Hz-4kHz)
- Ruído de ventilador (80Hz-1kHz)
- Interferência elétrica (60Hz)

**Processamento**:

1. Limiar: -42dB
2. Suavização: 0.72
3. Resultado:
   - Redução de 12dB no ruído
   - Manutenção de 98% da inteligibilidade vocal
   - THD (Total Harmonic Distortion) < 0.8%

## 💼 Casos de Uso

1. **Produção Musical**:

   - Limpeza de takes vocais
   - Remoção de clicks e pops

2. **Jornalismo Digital**:

   - Melhoria de gravações de campo
   - Normalização de entrevistas remotas

3. **Educação**:
   - Otimização de aulas online
   - Acessibilidade para conteúdo audiovisual
