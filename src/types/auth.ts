export interface Shop {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
}

export type ShopRole = 'owner' | 'admin' | 'manager' | 'staff' | 'viewer';

export interface ShopMember {
  id: string;
  shop_id: string;
  user_id: string;
  role: ShopRole;
  active: boolean;
  permissions?: {
    stock?: boolean;
    products?: boolean;
    inventory?: boolean;
    purchasing?: boolean;
    sales?: boolean;
    reports?: boolean;
    settings?: boolean;
  };
  created_at: string;
}

export interface User {
  id: string;
  email?: string;
  name?: string;
  role?: string;
}
