import { FileManager } from "../modules/file-manager.js";
import { AudioDecoder } from "../modules/audio-decoder.js";
import { AudioProcessor } from "../modules/audio-processor.js";
import { AudioPlayer } from "../modules/audio-player.js";
import { Visualizer } from "../modules/visualizer.js";
import { UIController } from "../modules/ui-controller.js";

document.addEventListener("DOMContentLoaded", () => {
  const audioPlayer = new AudioPlayer();
  const audioProcessor = new AudioProcessor(audioPlayer.audioContext);
  const audioDecoder = new AudioDecoder();
  const fileManager = new FileManager();
  const visualizer = new Visualizer();
  const uiController = new UIController();

  uiController.init({
    fileManager,
    audioDecoder,
    audioProcessor,
    audioPlayer,
    visualizer,
  });
});
