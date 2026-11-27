export type HeaderAnnouncement = {
  id: string;
  message: string;
  is_active: boolean;
  sort_order: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
};

export type HeaderAnnouncementForm = {
  message: string;
  is_active: boolean;
  sort_order: string;
  starts_at: string;
  ends_at: string;
};
