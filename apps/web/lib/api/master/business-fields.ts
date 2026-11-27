//==========================================
//apps\web\lib\api\master\business-fields.ts
//==========================================

import axios from "@/lib/axios";

export async function getBusinessFields() {
  const res = await axios.get("/master/public/business-fields");
  return res.data;
}