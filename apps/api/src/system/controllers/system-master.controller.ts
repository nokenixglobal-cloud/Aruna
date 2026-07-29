//=====================================================================
// D:\aruna\apps\api\src\system\controllers\system-master.controller.ts
//=====================================================================


import { Controller, Get } from "@nestjs/common";
import { PAYMENT_METHOD_TYPES } from "../constants/payment-method-types";

@Controller("system")
export class SystemMasterController {

  @Get("payment-method-types")
  getPaymentMethodTypes() {
    return PAYMENT_METHOD_TYPES;
  }

}
