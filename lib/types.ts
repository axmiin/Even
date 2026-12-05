export type PublicRestaurant = {
  id: string;
  name: string;
  logo_url: string | null;
  currency: string;
  status: "trial" | "active" | "disabled";
};

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  sort_order: number;
};

export type Category = {
  id: string;
  name: string;
  image_url: string | null;
  sort_order: number;
  menu_items: MenuItem[];
};
