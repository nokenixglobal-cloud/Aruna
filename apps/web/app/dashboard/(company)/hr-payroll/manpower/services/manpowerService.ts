//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\services\manpowerService.ts
//=======================================================================================

import type {
  Manpower,
  ManpowerFormValues,
  UnitOption,
  JabatanOption,
} from "../types/manpower";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

/* =====================================================
   HELPERS
===================================================== */

const unwrap = (response: any) =>
  response?.data ?? response;

/* =====================================================
   GET MANPOWER
===================================================== */

export async function getManpower(): Promise<
  Manpower[]
> {
  const res = await fetch(
    `${API}/company-hrd/manpower`,
    {
      credentials: "include",
    },
  );

  if (!res.ok) {
    return [];
  }

  const json =
    await res.json();

  return unwrap(json) || [];
}

/* =====================================================
   GET DETAIL
===================================================== */

export async function getManpowerById(
  id: string,
): Promise<Manpower | null> {
  const res = await fetch(
    `${API}/company-hrd/manpower/${id}`,
    {
      credentials: "include",
    },
  );

  if (!res.ok) {
    return null;
  }

  const json =
    await res.json();

  return unwrap(json);
}

/* =====================================================
   GET STRUKTUR POSISI
===================================================== */

export async function getStrukturPosisi(): Promise<{
  units: UnitOption[];
  jabatan: JabatanOption[];

  /**
   * Daftar jabatan berdasarkan placement.
   *
   * COMPANY
   *   -> jabatan milik Company
   *
   * UUID UNIT
   *   -> jabatan milik Unit Usaha tersebut
   */
  jabatanByPlacement: Record<
    string,
    JabatanOption[]
  >;
}> {
  const res = await fetch(
    `${API}/company-hrd/struktur-posisi`,
    {
      credentials: "include",
    },
  );

  if (!res.ok) {
    return {
      units: [],
      jabatan: [],
      jabatanByPlacement: {},
    };
  }

  const json =
    await res.json();

  const data =
    unwrap(json) || [];

  if (!Array.isArray(data)) {
    return {
      units: [],
      jabatan: [],
      jabatanByPlacement: {},
    };
  }

  /* ===================================================
     COMPANY NAME
  =================================================== */

  const companyName =
    data[0]?.company_name ||
    "COMPANY";

  /* ===================================================
     COMPANY + UNIT USAHA YANG MEMILIKI STRUKTUR
  =================================================== */

  const units =
    Array.from(
      new Map<string, UnitOption>(
        data.map((item: any) => {
          /*
           * unit_id null
           * = Company / Pusat
           *
           * unit_id berisi UUID
           * = Unit Usaha
           */

          const id =
            item.unit_id ||
            "COMPANY";

          const name =
            item.unit_id
              ? item.unit_usaha ||
                "Unit Usaha"
              : companyName;

          return [
            id,
            {
              id,
              name,
            },
          ];
        }),
      ).values(),
    );

  /* ===================================================
     SEMUA JABATAN UNIK
  =================================================== */

  const jabatan =
    Array.from(
      new Map<string, JabatanOption>(
        data
          .filter(
            (item: any) =>
              item.jabatan?.id,
          )
          .map(
            (item: any) => [
              item.jabatan.id,
              {
                id:
                  item.jabatan.id,

                name:
                  item.jabatan.name,
              },
            ],
          ),
      ).values(),
    );

  /* ===================================================
     JABATAN BERDASARKAN PLACEMENT
  =================================================== */

  const jabatanByPlacement: Record<
    string,
    JabatanOption[]
  > = {};

  data.forEach((item: any) => {
    /*
     * Abaikan data yang tidak memiliki jabatan.
     */

    if (!item.jabatan?.id) {
      return;
    }

    /*
     * unit_id null
     * = COMPANY
     *
     * unit_id UUID
     * = Unit Usaha
     */

    const placementId =
      item.unit_id ||
      "COMPANY";

    /*
     * Buat bucket placement jika
     * belum tersedia.
     */

    if (
      !jabatanByPlacement[
        placementId
      ]
    ) {
      jabatanByPlacement[
        placementId
      ] = [];
    }

    /*
     * Hindari jabatan duplikat
     * dalam placement yang sama.
     */

    const exists =
      jabatanByPlacement[
        placementId
      ].some(
        (jabatanItem) =>
          jabatanItem.id ===
          item.jabatan.id,
      );

    if (!exists) {
      jabatanByPlacement[
        placementId
      ].push({
        id:
          item.jabatan.id,

        name:
          item.jabatan.name,
      });
    }
  });

  /* ===================================================
     RESULT
  =================================================== */

  return {
    units,

    jabatan,

    jabatanByPlacement,
  };
}

/* =====================================================
   CREATE
===================================================== */

export async function createManpower(
  payload: ManpowerFormValues,
) {

  const body: Record<string, any> = {
    nama: payload.nama.trim(),
    nik: payload.nik.trim(),
    npwp: payload.npwp
      ? payload.npwp.replace(/\D/g, "")
      : "",
    no_hp: payload.no_hp.trim(),
    tempat_lahir:
      payload.tempat_lahir.trim(),
    tanggal_lahir:
      payload.tanggal_lahir,
    email:
      payload.email.trim(),
    alamat:
      payload.alamat.trim(),

    pendidikan:
      payload.pendidikan.trim(),
    keahlian:
      payload.keahlian.trim(),

    pengalaman_tahun:
      payload.pengalaman_tahun !== ""
        ? Number(
            payload.pengalaman_tahun,
          )
        : null,

    sertifikasi:
      payload.sertifikasi.trim(),
    nomor_sertifikat:
      payload.nomor_sertifikat.trim(),

    unit_id:
      payload.unit_id || null,
    jabatan_id:
      payload.jabatan_id,

    alasan_penempatan:
      payload.alasan_penempatan.trim(),

  };


  /* =================================================
     DEBUG
  ================================================= */

  console.log(
    "CREATE MANPOWER PAYLOAD:",
    JSON.stringify(body, null, 2),
  );


  /* =================================================
     REQUEST
  ================================================= */

  const res =
    await fetch(
      `${API}/company-hrd/manpower`,
      {
        method: "POST",

        credentials: "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(body),
      },
    );


  const json =
    await res.json();


  if (!res.ok) {
    throw new Error(
      json?.message ||
        "Gagal menyimpan data manpower",
    );
  }


  return unwrap(json);
}

/* =====================================================
   UPLOAD DOCUMENT
===================================================== */

export async function uploadManpowerDocuments(
  manpowerId: string,
  files: File[],
) {
  for (const file of files) {
    const formData =
      new FormData();

    formData.append(
      "file",
      file,
    );

    const res =
      await fetch(
        `${API}/company/manpower/documents/${manpowerId}`,
        {
          method: "POST",

          credentials: "include",

          body: formData,
        },
      );

    if (!res.ok) {
      throw new Error(
        "Gagal upload dokumen manpower",
      );
    }
  }
}

/* =====================================================
   DELETE
===================================================== */

export async function deleteManpower(
  id: string,
  password: string,
) {
  const res =
    await fetch(
      `${API}/company-hrd/manpower/${id}/delete`,
      {
        method: "POST",

        credentials: "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            password,
          }),
      },
    );

  if (!res.ok) {
    const json =
      await res.json();

    throw new Error(
      json?.message ||
        "Gagal menghapus manpower",
    );
  }

  return true;
}

export async function offboardManpower(id: string, password: string) {
  const res = await fetch(`${API}/company-hrd/manpower/${id}/offboard`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message || "Gagal menonaktifkan Manpower");
  }
  return json?.data ?? json;
}
