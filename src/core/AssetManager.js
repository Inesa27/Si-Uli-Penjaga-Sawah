class AssetManager {
  constructor(assets) {
    // Memproses semua sprite saat objek dibuat
    this.sprites = this._initSprites(assets);
  }

  _initSprites(assets) {
    let ss = assets.spriteSheet;
    let w = ss.width / 8;
    let h = ss.height / 2;

    // Simpan hasil potongan di dalam objek, bukan di window
    let snakeSprites = {
      headUp: ss.get(0, 0, w, h),
      headRight: ss.get(w, 0, w, h),
      headLeft: ss.get(w * 2, 0, w, h),
      headDown: ss.get(w * 4, 0, w, h),
      bodyHoriz: ss.get(w * 5, 0, w, h),
      bodyVert: ss.get(w * 3, 0, w, h)
    };

    let rs = assets.ratSprite;
    let ratW = rs.width / 4;
    snakeSprites.ratVariants = [];
    for (let i = 0; i < 4; i++) {
      snakeSprites.ratVariants.push(rs.get(i * ratW, 0, ratW, rs.height));
    }
    return snakeSprites;
  }
}