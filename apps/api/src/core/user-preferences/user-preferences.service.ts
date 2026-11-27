//============================================================
// apps/api/src/core/user-preferences/user-preferences.service.ts
//============================================================

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  InjectRepository,
} from "@nestjs/typeorm";

import {
  Repository,
} from "typeorm";

import {
  UserPreferenceEntity,
} from "./entities/user-preference.entity";

import {
  UpdateUserPreferencesDto,
} from "./dto/update-user-preferences.dto";

import {
  UpdateThemePreferencesDto,
} from "./dto/update-theme-preferences.dto";

@Injectable()
export class UserPreferencesService {

  constructor(
    @InjectRepository(
      UserPreferenceEntity,
    )
    private readonly preferenceRepo:
      Repository<UserPreferenceEntity>,
  ) {}

  /* ========================================================
     FIND BY USER
  ======================================================== */

  async findByUser(
    userId: string,
  ) {
    let preference =
      await this.preferenceRepo.findOne({
        where: {
          user_id: userId,
        },
      });

    /*
     * Jika preference belum ada,
     * buat default otomatis.
     */

    if (!preference) {
      preference =
        this.preferenceRepo.create({
          user_id: userId,

          theme_mode:
            "light",

          theme_color:
            "emerald",

          custom_theme:
            null,

          notifications_enabled:
            true,

          notification_categories: {
            transaksi: true,
            chat: true,
            promo: true,
            system: true,
          },
          notification_sound_enabled: false,
          notification_sound_type: "soft_chime",
        });

      preference =
        await this.preferenceRepo.save(
          preference,
        );
    }

    return preference;
  }

  /* ========================================================
     UPDATE GENERAL PREFERENCES
  ======================================================== */

  async update(
    userId: string,
    dto: UpdateUserPreferencesDto,
  ) {

    const preference =
      await this.findByUser(
        userId,
      );

    if (
      dto.notifications_enabled !==
      undefined
    ) {
      preference.notifications_enabled =
        dto.notifications_enabled;
    }

    if (dto.notification_categories !== undefined) {
      const current = preference.notification_categories ?? {
        transaksi: true,
        chat: true,
        promo: true,
        system: true,
      };
      const incoming = dto.notification_categories;
      preference.notification_categories = {
        transaksi: typeof incoming.transaksi === "boolean" ? incoming.transaksi : current.transaksi,
        chat: typeof incoming.chat === "boolean" ? incoming.chat : current.chat,
        promo: typeof incoming.promo === "boolean" ? incoming.promo : current.promo,
        system: typeof incoming.system === "boolean" ? incoming.system : current.system,
      };
    }

    if (dto.notification_sound_enabled !== undefined) {
      preference.notification_sound_enabled = dto.notification_sound_enabled;
    }
    if (dto.notification_sound_type !== undefined) {
      const allowedSounds = new Set(["soft_chime", "double_chime", "warm_bell", "gentle_ping"]);
      if (!allowedSounds.has(dto.notification_sound_type)) {
        throw new BadRequestException("Jenis suara notifikasi tidak dikenal.");
      }
      preference.notification_sound_type = dto.notification_sound_type as UserPreferenceEntity["notification_sound_type"];
    }

    return this.preferenceRepo.save(
      preference,
    );
  }

  /* ========================================================
     UPDATE THEME
  ======================================================== */

  async updateTheme(
    userId: string,
    dto: UpdateThemePreferencesDto,
  ) {

    const preference =
      await this.findByUser(
        userId,
      );

    /*
     * MODE
     */

    if (
      dto.theme_mode !==
      undefined
    ) {
      preference.theme_mode =
        dto.theme_mode;
    }

    /*
     * PRESET COLOR
     */

    if (
      dto.theme_color !==
      undefined
    ) {
      preference.theme_color =
        dto.theme_color;

      /*
       * Memilih preset berarti
       * custom theme dinonaktifkan.
       */

      preference.custom_theme =
        null;
    }

    /*
     * CUSTOM THEME
     */

    if (
      dto.custom_theme !==
      undefined
    ) {
      preference.custom_theme =
        dto.custom_theme;
    }

    return this.preferenceRepo.save(
      preference,
    );
  }

  /* ========================================================
     RESET CUSTOM THEME
  ======================================================== */

  async resetCustomTheme(
    userId: string,
  ) {

    const preference =
      await this.findByUser(
        userId,
      );

    preference.custom_theme =
      null;

    return this.preferenceRepo.save(
      preference,
    );
  }

  /* ========================================================
     DELETE PREFERENCE
     
     Optional.
     Biasanya tidak perlu dipanggil
     dari frontend.
  ======================================================== */

  async remove(
    userId: string,
  ) {

    const preference =
      await this.preferenceRepo.findOne({
        where: {
          user_id: userId,
        },
      });

    if (!preference) {
      throw new NotFoundException(
        "Preferensi pengguna tidak ditemukan.",
      );
    }

    await this.preferenceRepo.remove(
      preference,
    );

    return {
      success: true,
      message:
        "Preferensi pengguna berhasil dihapus.",
    };
  }
}
