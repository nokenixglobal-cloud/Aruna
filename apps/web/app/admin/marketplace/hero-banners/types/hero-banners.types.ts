export interface MarketplaceHeroBanner {
  id: string;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  image_alt: string | null;
  button_text: string | null;
  button_url: string | null;
  is_active: boolean;
  sort_order: number;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MarketplaceHeroBannerForm {
  title: string;
  subtitle: string;
  image_url: string;
  image_alt: string;
  button_text: string;
  button_url: string;
  is_active: boolean;
  sort_order: string;
  starts_at: string;
  ends_at: string;
}

export const EMPTY_HERO_BANNER_FORM: MarketplaceHeroBannerForm = {
  title: "",
  subtitle: "",
  image_url: "",
  image_alt: "",
  button_text: "",
  button_url: "",
  is_active: true,
  sort_order: "0",
  starts_at: "",
  ends_at: "",
};
