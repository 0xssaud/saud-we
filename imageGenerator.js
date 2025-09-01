const { createCanvas, loadImage, registerFont } = require('canvas');
const fs = require('fs');
const path = require('path');

class ImageGenerator {
  constructor() {
    this.canvas = createCanvas(800, 400);
    this.ctx = this.canvas.getContext('2d');
  }

  async generateQuestionImage(questionText, questionNumber = 1) {
    const ctx = this.ctx;
    const canvas = this.canvas;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Create semi-transparent gray background
    ctx.fillStyle = 'rgba(128, 128, 128, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add subtle border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    // Set text properties
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Question number styling
    ctx.font = 'bold 24px Arial';
    ctx.fillText(`Question ${questionNumber}`, canvas.width / 2, 60);

    // Main question text styling
    ctx.font = 'bold 32px Arial';
    
    // Word wrap for long questions
    const words = questionText.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      if (width < canvas.width - 100) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);

    // Draw each line
    const lineHeight = 45;
    const startY = canvas.height / 2 - (lines.length - 1) * lineHeight / 2;
    
    lines.forEach((line, index) => {
      ctx.fillText(line, canvas.width / 2, startY + index * lineHeight);
    });

    // Add decorative elements
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(50, 50, 20, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(canvas.width - 50, canvas.height - 50, 20, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toBuffer('image/png');
  }

  async saveQuestionImage(questionText, filename, questionNumber = 1) {
    const buffer = await this.generateQuestionImage(questionText, questionNumber);
    const filepath = path.join(__dirname, 'temp', filename);
    
    // Ensure temp directory exists
    const tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    fs.writeFileSync(filepath, buffer);
    return filepath;
  }

  // Clean up temporary files
  cleanupTempFiles() {
    const tempDir = path.join(__dirname, 'temp');
    if (fs.existsSync(tempDir)) {
      const files = fs.readdirSync(tempDir);
      files.forEach(file => {
        if (file.endsWith('.png')) {
          fs.unlinkSync(path.join(tempDir, file));
        }
      });
    }
  }
}

module.exports = ImageGenerator;
