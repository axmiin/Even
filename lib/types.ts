export type PublicRestaurant = {
  id: string;
  name: string;
  logo_url: string | null;
  currency: string;
  status: "trial" | "active" | "disabled";
};

// Full row — only ever fetched by the owner (their own row) or
// a super admin (any row). Never exposed to anonymous visitors.
export type Restaurant = {
  id: string;
  owner_id: string;
  subdomain: string;
  name: string;
  logo_url: string | null;
  currency: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string | null;
  status: "trial" | "active" | "disabled";
  access_until: string;
  view_count: number;
  created_at: string;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  sold_out: boolean;
  is_special: boolean;
  is_popular: boolean;
  is_best_seller: boolean;
  sort_order: number;
};

export type Category = {
  id: string;
  name: string;
  image_url: string | null;
  sort_order: number;
  menu_items: MenuItem[];
};
