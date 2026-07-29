// D:\aruna\apps\api\hash-admin.js
//================================

const argon2 = require("argon2");

(async () => {
  const hash = await argon2.hash("123456");
  console.log("HASH BARU UNTUK ADMIN =", hash);
})();
