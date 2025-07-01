export class FileManager {
  constructor() {
    this.fileInput = document.getElementById("fileInput");
    this.dropzone = document.getElementById("dropzone");
    this.fileInfo = document.getElementById("fileInfo");
    this.fileName = document.getElementById("fileName");
    this.fileSize = document.getElementById("fileSize");
    this.fileDuration = document.getElementById("fileDuration");
  }

  init(callbacks) {
    this.callbacks = callbacks;

    document
      .getElementById("selectFileBtn")
      .addEventListener("click", () => this.fileInput.click());

    this.fileInput.addEventListener("change", (e) => this.handleFileSelect(e));

    this.dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      this.dropzone.classList.add("active");
    });

    this.dropzone.addEventListener("dragleave", () => {
      this.dropzone.classList.remove("active");
    });

    this.dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      this.dropzone.classList.remove("active");
      if (e.dataTransfer.files.length) {
        this.fileInput.files = e.dataTransfer.files;
        this.handleFileSelect({ target: this.fileInput });
      }
    });
  }

  handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.match("audio.*")) {
      alert("Por favor, selecione um arquivo de áudio.");
      return;
    }

    this.fileName.textContent = file.name;
    this.fileSize.textContent = this.formatFileSize(file.size);
    this.fileInfo.classList.add("show");

    const reader = new FileReader();
    reader.onload = (e) => {
      this.callbacks.onFileLoaded(e.target.result);
    };
    reader.readAsArrayBuffer(file);
  }

  formatFileSize(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }
}
