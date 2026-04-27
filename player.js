"use strict";

class Player {
  constructor(x, y, w, h, speed) {
    this.x = x;
    this.y = y;
    this.width = w;
    this.height = h;
    this.speed = speed;
  }

  update(canvas, input) {
    let moved = false;

    if (input.isDown("ArrowUp")) { this.y -= this.speed; moved = true; }
    if (input.isDown("ArrowDown")) { this.y += this.speed; moved = true; }
    if (input.isDown("ArrowLeft")) { this.x -= this.speed; moved = true; }
    if (input.isDown("ArrowRight")) { this.x += this.speed; moved = true; }

    if (this.x < 0) this.x = 0;
    if (this.y < 0) this.y = 0;
    if (this.x + this.width > canvas.width) this.x = canvas.width - this.width;
    if (this.y + this.height > canvas.height) this.y = canvas.height - this.height;

    return moved;
  }

  draw(ctx, img) {
    if (img) ctx.drawImage(img, this.x, this.y, this.width, this.height);
    else {
      ctx.fillStyle = "yellow";
      ctx.fillRect(this.x, this.y, this.width, this.height);
    }
  }
}
