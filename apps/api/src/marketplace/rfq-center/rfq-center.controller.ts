import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import type { Response } from "express";
import { AuthGuard } from "@nestjs/passport";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { randomUUID } from "crypto";
import { extname, join } from "path";
import { tmpdir } from "os";
import * as fs from "fs";
import { UserGuard } from "../../core/users/user.guard";
import { RFQCenterService, type RFQMode } from "./rfq-center.service";
import { RFQExecutionService } from "./rfq-execution.service";
import { RfqS3UploadInterceptor } from "../../upload/rfq/rfq-s3-upload.interceptor";

const rfqStagingDirectory = join(tmpdir(), "aruna-rfq-upload");
const uploadOptions = {
  storage: diskStorage({
    destination: (_req: any, _file: Express.Multer.File, callback: (error: Error | null, destination: string) => void) => {
      fs.mkdirSync(rfqStagingDirectory, { recursive: true });
      callback(null, rfqStagingDirectory);
    },
    filename: (_req: any, file: Express.Multer.File, callback: (error: Error | null, filename: string) => void) => {
      callback(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 128 },
  fileFilter: (_req: any, file: Express.Multer.File, callback: (error: Error | null, accept: boolean) => void) => {
    const extension = extname(file.originalname).toLowerCase();
    const image = ["images", "itemImages", "executionFiles", "changeRequestFiles", "handoverFiles"].includes(file.fieldname)
      && [".jpg", ".jpeg", ".png", ".webp"].includes(extension)
      && ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    const supportingImage = file.fieldname === "documents"
      && [".jpg", ".jpeg", ".png", ".webp"].includes(extension)
      && ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    const document = ["documents", "executionFiles", "changeRequestFiles", "handoverFiles"].includes(file.fieldname)
      && [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".csv"].includes(extension)
      && !file.mimetype.startsWith("image/");
    if (!image && !supportingImage && !document) {
      callback(new BadRequestException("Format lampiran RFQ tidak didukung."), false);
      return;
    }
    callback(null, true);
  },
};

const useRfqUploads = (fields: any[], options = uploadOptions) =>
  UseInterceptors(FileFieldsInterceptor(fields, options), RfqS3UploadInterceptor);

const executionReportUploadOptions = {
  ...uploadOptions,
  limits: { ...uploadOptions.limits, fileSize: 2 * 1024 * 1024, files: 8 },
};

function parseMode(value: string): RFQMode {
  if (value === "company" || value === "tenant") return value;
  throw new BadRequestException("Mode RFQ harus company atau tenant.");
}

@Controller("marketplace/rfqs")
export class RFQCenterController {
  constructor(
    private readonly service: RFQCenterService,
    private readonly executionService: RFQExecutionService,
  ) {}

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get(":mode/executions")
  listExecutions(@Param("mode") mode: string, @Req() req: any) {
    return this.executionService.list(parseMode(mode), req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("executions/:id")
  getExecution(@Param("id", new ParseUUIDPipe()) id: string, @Req() req: any) {
    return this.executionService.detail(id, req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/schedule")
  updateExecutionSchedule(@Param("id", new ParseUUIDPipe()) id: string, @Body() body: any, @Req() req: any) {
    return this.executionService.schedule(id, req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/milestones")
  addExecutionMilestone(@Param("id", new ParseUUIDPipe()) id: string, @Body() body: any, @Req() req: any) {
    return this.executionService.addMilestone(id, req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/reports")
  @useRfqUploads([{ name: "executionFiles", maxCount: 8 }], executionReportUploadOptions)
  addExecutionReport(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() body: any,
    @UploadedFiles() uploaded: { executionFiles?: Express.Multer.File[] },
    @Req() req: any,
  ) {
    return this.executionService.report(id, req.user, body, uploaded?.executionFiles ?? []);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/milestones/:milestoneId/review")
  reviewExecutionMilestone(@Param("id", new ParseUUIDPipe()) id: string, @Param("milestoneId", new ParseUUIDPipe()) milestoneId: string, @Body() body: any, @Req() req: any) {
    return this.executionService.reviewMilestone(id, milestoneId, req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/change-requests")
  @useRfqUploads([{ name: "changeRequestFiles", maxCount: 8 }], uploadOptions)
  createExecutionChangeRequest(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() body: any,
    @UploadedFiles() uploaded: { changeRequestFiles?: Express.Multer.File[] },
    @Req() req: any,
  ) {
    return this.executionService.changeRequest(id, req.user, body, uploaded?.changeRequestFiles ?? []);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/change-requests/:changeId/respond")
  respondExecutionChange(@Param("id", new ParseUUIDPipe()) id: string, @Param("changeId", new ParseUUIDPipe()) changeId: string, @Body() body: any, @Req() req: any) {
    return this.executionService.respondChange(id, changeId, req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/addenda")
  @useRfqUploads([{ name: "itemImages", maxCount: 40 }], uploadOptions)
  createExecutionAddendum(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body("payload") payloadValue: string,
    @UploadedFiles() uploaded: { itemImages?: Express.Multer.File[] },
    @Req() req: any,
  ) {
    let payload: any;
    try {
      payload = JSON.parse(payloadValue ?? "");
    } catch {
      throw new BadRequestException("Payload addendum tidak valid.");
    }
    return this.executionService.createAddendum(id, req.user, payload, uploaded?.itemImages ?? []);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/addenda/:addendumId/respond")
  respondExecutionAddendum(@Param("id", new ParseUUIDPipe()) id: string, @Param("addendumId", new ParseUUIDPipe()) addendumId: string, @Body() body: any, @Req() req: any) {
    return this.executionService.respondAddendum(id, addendumId, req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("executions/:id/addenda/:addendumId/pdf")
  async downloadExecutionAddendum(@Param("id", new ParseUUIDPipe()) id: string, @Param("addendumId", new ParseUUIDPipe()) addendumId: string, @Req() req: any, @Res() response: Response) {
    const document = await this.executionService.downloadAddendum(id, addendumId, req.user);
    response.setHeader("Content-Type", "application/pdf");
    response.setHeader("Content-Disposition", `attachment; filename="${document.fileName}"`);
    response.setHeader("Content-Length", String(document.buffer.length));
    response.setHeader("Cache-Control", "private, no-store");
    response.send(document.buffer);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/handover")
  @useRfqUploads([{ name: "handoverFiles", maxCount: 8 }], executionReportUploadOptions)
  submitExecutionHandover(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() body: any,
    @UploadedFiles() uploaded: { handoverFiles?: Express.Multer.File[] },
    @Req() req: any,
  ) {
    return this.executionService.handover(id, req.user, body, uploaded?.handoverFiles ?? []);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("executions/:id/handover/review")
  reviewExecutionHandover(@Param("id", new ParseUUIDPipe()) id: string, @Body() body: any, @Req() req: any) {
    return this.executionService.reviewHandover(id, req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("executions/:id/bast")
  async downloadExecutionBAST(@Param("id", new ParseUUIDPipe()) id: string, @Req() req: any, @Res() response: Response) {
    const document = await this.executionService.downloadBAST(id, req.user);
    response.setHeader("Content-Type", "application/pdf");
    response.setHeader("Content-Disposition", `attachment; filename="${document.fileName}"`);
    response.setHeader("Content-Length", String(document.buffer.length));
    response.setHeader("Cache-Control", "private, no-store");
    response.send(document.buffer);
  }

  @Get("public")
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  listPublic(@Query() query: any, @Req() req: any) {
    return this.service.listPublic(query, req.user);
  }

  @Get("public/:id")
  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  getPublic(@Param("id", new ParseUUIDPipe()) id: string, @Req() req: any) {
    return this.service.getPublic(id, req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("public/:id/my-offer")
  getMyOffer(@Param("id", new ParseUUIDPipe()) id: string, @Req() req: any, @Query("mode") mode: string) {
    return this.service.getMyOffer(id, parseMode(mode), req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("public/:id/offer-payment-accounts")
  getOfferPaymentAccounts(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Req() req: any,
    @Query("mode") mode: string,
    @Query("bidder_company_unit_uuid") unitUuid?: string,
  ) {
    return this.service.getOfferPaymentAccounts(id, parseMode(mode), req.user, unitUuid);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("public/:id/my-follow")
  getMyFollow(@Param("id", new ParseUUIDPipe()) id: string, @Req() req: any, @Query("mode") mode: string) {
    return this.service.getMyFollow(id, parseMode(mode), req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("public/:id/follow")
  follow(@Param("id", new ParseUUIDPipe()) id: string, @Body() body: any, @Req() req: any) {
    return this.service.follow(id, parseMode(body?.mode), req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Delete("public/:id/follow")
  unfollow(@Param("id", new ParseUUIDPipe()) id: string, @Req() req: any, @Query("mode") mode: string) {
    return this.service.unfollow(id, parseMode(mode), req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("public/:id/offer-draft")
  saveOfferDraft(@Param("id", new ParseUUIDPipe()) id: string, @Body() body: any, @Req() req: any) {
    return this.service.saveOfferDraft(id, parseMode(body?.mode), req.user, body?.draft);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("public/:id/offers")
  @useRfqUploads([
    { name: "documents", maxCount: 8 },
    { name: "itemImages", maxCount: 100 },
  ], uploadOptions)
  submitOffer(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body("payload") payloadValue: string,
    @UploadedFiles() uploaded: { documents?: Express.Multer.File[]; itemImages?: Express.Multer.File[] },
    @Req() req: any,
  ) {
    let payload: any;
    try {
      payload = JSON.parse(payloadValue ?? "");
    } catch {
      throw new BadRequestException("Payload penawaran tidak valid.");
    }
    return this.service.submitOffer(
      id,
      parseMode(payload?.mode),
      req.user,
      payload,
      uploaded?.documents ?? [],
      uploaded?.itemImages ?? [],
    );
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get(":mode/mine")
  listMine(@Param("mode") mode: string, @Req() req: any, @Query() query: any) {
    return this.service.listMine(parseMode(mode), req.user, query);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post(":mode/invitees/validate")
  validateInvitee(@Param("mode") mode: string, @Body() body: any, @Req() req: any) {
    return this.service.validateInvitee(parseMode(mode), req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get(":mode/my-rfqs")
  listMyRFQs(@Param("mode") mode: string, @Req() req: any, @Query() query: any) {
    return this.service.listMyRFQs(parseMode(mode), req.user, query);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get(":mode/my-offers")
  listMyOffers(@Param("mode") mode: string, @Req() req: any, @Query() query: any) {
    return this.service.listMyOffers(parseMode(mode), req.user, query);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get(":mode/mine/:id")
  getMine(@Param("mode") mode: string, @Param("id", new ParseUUIDPipe()) id: string, @Req() req: any) {
    return this.service.getMine(parseMode(mode), req.user, id);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get(":mode/mine/:id/offers")
  getMineOffers(@Param("mode") mode: string, @Param("id", new ParseUUIDPipe()) id: string, @Req() req: any) {
    return this.service.getMineOffers(parseMode(mode), req.user, id);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get(":mode/negotiations")
  listNegotiations(@Param("mode") mode: string, @Req() req: any) {
    return this.service.listNegotiations(parseMode(mode), req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("negotiations/:rfqId/:offerId")
  getNegotiation(
    @Param("rfqId", new ParseUUIDPipe()) rfqId: string,
    @Param("offerId", new ParseUUIDPipe()) offerId: string,
    @Req() req: any,
  ) {
    return this.service.getNegotiation(rfqId, offerId, req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("negotiations/:rfqId/:offerId/rounds")
  createNegotiationRound(
    @Param("rfqId", new ParseUUIDPipe()) rfqId: string,
    @Param("offerId", new ParseUUIDPipe()) offerId: string,
    @Body() body: any,
    @Req() req: any,
  ) {
    return this.service.createNegotiationRound(rfqId, offerId, req.user, body);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("negotiations/:rfqId/:offerId/accept")
  acceptNegotiationRound(
    @Param("rfqId", new ParseUUIDPipe()) rfqId: string,
    @Param("offerId", new ParseUUIDPipe()) offerId: string,
    @Req() req: any,
  ) {
    return this.service.acceptNegotiationRound(rfqId, offerId, req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Get("negotiations/:rfqId/:offerId/contract")
  async downloadRFQContract(
    @Param("rfqId", new ParseUUIDPipe()) rfqId: string,
    @Param("offerId", new ParseUUIDPipe()) offerId: string,
    @Req() req: any,
    @Res() response: Response,
  ) {
    const document = await this.service.downloadRFQContract(rfqId, offerId, req.user);
    response.setHeader("Content-Type", "application/pdf");
    response.setHeader("Content-Disposition", `attachment; filename="${document.fileName}"`);
    response.setHeader("Content-Length", String(document.buffer.length));
    response.setHeader("Cache-Control", "private, no-store");
    response.send(document.buffer);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post("negotiations/:rfqId/:offerId/chat")
  startNegotiationChat(
    @Param("rfqId", new ParseUUIDPipe()) rfqId: string,
    @Param("offerId", new ParseUUIDPipe()) offerId: string,
    @Req() req: any,
  ) {
    return this.service.startNegotiationChat(rfqId, offerId, req.user);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post(":mode/drafts")
  @useRfqUploads([
    { name: "images", maxCount: 8 },
    { name: "documents", maxCount: 8 },
    { name: "itemImages", maxCount: 100 },
  ], uploadOptions)
  createDraft(
    @Param("mode") modeValue: string,
    @Req() req: any,
    @Body("payload") payloadValue: string,
    @UploadedFiles() uploaded: { images?: Express.Multer.File[]; documents?: Express.Multer.File[]; itemImages?: Express.Multer.File[] },
  ) {
    let payload: any;
    try {
      payload = JSON.parse(payloadValue ?? "");
    } catch {
      throw new BadRequestException("Payload RFQ tidak valid.");
    }
    const files = [...(uploaded?.images ?? []), ...(uploaded?.documents ?? [])];
    return this.service.createDraft(parseMode(modeValue), req.user, payload, files, uploaded?.itemImages ?? []);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Put(":mode/drafts/:id")
  @useRfqUploads([
    { name: "images", maxCount: 8 },
    { name: "documents", maxCount: 8 },
    { name: "itemImages", maxCount: 100 },
  ], uploadOptions)
  updateDraft(
    @Param("mode") modeValue: string,
    @Param("id", new ParseUUIDPipe()) id: string,
    @Req() req: any,
    @Body("payload") payloadValue: string,
    @UploadedFiles() uploaded: { images?: Express.Multer.File[]; documents?: Express.Multer.File[]; itemImages?: Express.Multer.File[] },
  ) {
    let payload: any;
    try {
      payload = JSON.parse(payloadValue ?? "");
    } catch {
      throw new BadRequestException("Payload RFQ tidak valid.");
    }
    const files = [...(uploaded?.images ?? []), ...(uploaded?.documents ?? [])];
    return this.service.updateDraft(parseMode(modeValue), req.user, id, payload, files, uploaded?.itemImages ?? []);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Post(":mode/:id/publish")
  publish(@Param("mode") mode: string, @Param("id", new ParseUUIDPipe()) id: string, @Req() req: any) {
    return this.service.publish(parseMode(mode), req.user, id);
  }

  @UseGuards(AuthGuard("jwt-user"), UserGuard)
  @Delete(":mode/:id")
  remove(@Param("mode") modeValue: string, @Param("id", new ParseUUIDPipe()) id: string, @Req() req: any) {
    return this.service.removeDraft(parseMode(modeValue), req.user, id);
  }
}
