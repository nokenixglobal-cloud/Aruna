// D:\aruna\apps\web\gen-hash.js
//==============================

import bcrypt from "bcrypt";

const plain = process.argv[2] || "P@ssw0rd123";
const saltRounds = 10;

bcrypt.hash(plain, saltRounds).then(hash => {
  console.log("Plain:", plain);
  console.log("Hash :", hash);
});
