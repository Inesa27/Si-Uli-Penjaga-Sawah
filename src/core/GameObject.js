// Abstract Class
class GameObject {
  constructor() {
    if (this.constructor === GameObject) {
      throw new Error("Abstract class tidak bisa diinstansiasi langsung");
    }
  }

  // Abstract method (harus dioverride)
  draw() {
    throw new Error("Method draw() harus diimplementasikan");
  }

  update() {
    throw new Error("Method update() harus diimplementasikan");
  }
}