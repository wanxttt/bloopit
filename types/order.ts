
export interface ShippingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  shippingDetails: ShippingDetails;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: "Cash on Delivery";
  status: "Placed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  cancellationReason?: string;
  createdAt: string;
}
