// =====================================================
// apps\api\src\koperasi\rat\rat-voting.controller.ts
// =====================================================
import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserGuard } from '../../system/users/user.guard';
import { RatVotingService } from './rat-voting.service';
import { VoteDto } from './dto/rat-voting.dto';

@Controller('koperasi/rat/voting')
@UseGuards(AuthGuard('jwt-user'), UserGuard)
export class RatVotingController {
  constructor(private readonly service: RatVotingService) {}

  /**
   * =================================================
   * GET AGENDA VOTING
   * - Anggota      : lihat agenda + suara pribadi
   * - Pengurus RAT : lihat agenda + rekap
   * =================================================
   */
  @Get()
  async getVoting(@Req() req: any) {
    return this.service.getVotingAgenda(req.user);
  }

  /**
   * =================================================
   * SUBMIT VOTE (ANGGOTA)
   * =================================================
   */
  @Post('pilih')
  async pilihVoting(
    @Req() req: any,
    @Body() body: VoteDto,
  ) {
    if (!req.user?.anggota_id) {
      throw new ForbiddenException(
        'Hanya anggota yang dapat melakukan voting',
      );
    }

    return this.service.submitVote(req.user, body);
  }

  /**
   * =================================================
   * KUNCI VOTING (PENGURUS RAT – PER COMPANY)
   * =================================================
   */
  @Post('kunci')
  async kunciVoting(@Req() req: any) {
    if (!req.user?.is_pengurus_rat) {
      throw new ForbiddenException(
        'Hanya pengurus RAT yang dapat mengunci voting',
      );
    }

    return this.service.lockVoting(req.user);
  }
}