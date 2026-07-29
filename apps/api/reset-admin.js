//=================================
// D:\aruna\apps\api\reset-admin.js
//=================================


const argon2 = require("argon2");

async function run() {
  const hash = await argon2.hash("123456", {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });
  console.log("HASH:", hash);
}

run();
