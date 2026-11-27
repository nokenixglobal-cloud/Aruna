//==================================
// apps\api\scripts\bri-get-token.js
//==================================

const fs = require("fs");
const crypto = require("crypto");
const https = require("https");

const CLIENT_ID = "63kFcrGLGzGoJidHpF6ABH0ch0BqkQnP";
const PRIVATE_KEY_PATH = "./bri_private_key.pem";
const BASE_URL = "sandbox.partner.api.bri.co.id";
const TOKEN_PATH = "/snap/v1.0/access-token/b2b";

const privateKey = fs.readFileSync(PRIVATE_KEY_PATH, "utf8");
const timestamp = new Date().toISOString();
const stringToSign = `${CLIENT_ID}|${timestamp}`;

const signer = crypto.createSign("RSA-SHA256");
signer.update(stringToSign);
signer.end();

const signature = signer.sign(privateKey, "base64");

const body = JSON.stringify({
  grantType: "client_credentials",
});

const options = {
  hostname: BASE_URL,
  path: TOKEN_PATH,
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-CLIENT-KEY": CLIENT_ID,
    "X-TIMESTAMP": timestamp,
    "X-SIGNATURE": signature,
    "Content-Length": Buffer.byteLength(body),
  },
};

const req = https.request(options, (res) => {
  let data = "";

  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    let response;

    try {
      response = JSON.parse(data);
    } catch {
      console.error(`BRI API mengembalikan respons tidak valid (HTTP ${res.statusCode}).`);
      return;
    }

    if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
      console.error(`Permintaan token gagal (HTTP ${res.statusCode}).`);
      console.error(JSON.stringify(response, null, 2));
      return;
    }

    console.log(JSON.stringify(response, null, 2));
  });
});

req.on("error", (err) => {
  console.error("Permintaan token gagal:", err.message);
});

req.write(body);
req.end();