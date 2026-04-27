"use strict";

class Star {
  constructor(x, y, size, value, spawnTime, lifeTime) {
    this.x = x;
    this.y = y;
    this.width = size;
    this.height = size;

    this.value = value;      
    this.spawnTime = spawnTime;
    this.lifeTime = lifeTime;

    this.collected = false;
    this.collectTime = 0;
    this.rotation = 0;
    this.scale = 1;
  }

  isExpired(now) {
    return (now - this.spawnTime) >= this.lifeTime;
  }

  triggerCollect(now) {
    this.collected = true;
    this.collectTime = now;
  }

  updateCollectAnim(now) {
    const duration = 220;
    const elapsed = now - this.collectTime;

    this.scale = 1 + (elapsed / duration) * 0.5;
    this.rotation = elapsed * 0.05;

    return elapsed < duration; 
  }

  draw(ctx, img) {
    ctx.save();

    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;

    ctx.translate(cx, cy);
    ctx.rotate(this.rotation || 0);
    ctx.scale(this.scale || 1, this.scale || 1);

    if (img) {
      ctx.drawImage(img, -this.width / 2, -this.height / 2, this.width, this.height);
    } else {
      ctx.fillStyle = "white";
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    }

    ctx.fillStyle = "black";
    ctx.font = "16px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(this.value), 0, 0);

    ctx.restore();
  }
}
