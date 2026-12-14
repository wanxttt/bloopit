
export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  image: string;
  color: string;
  tag?: string;
  description: string;
  stock: number;
  isActive: boolean;
}

export const products: Product[] = [
  {
    id: "tiny-mushroom",
    slug: "the-tiny-mushroom",
    name: "The Tiny Mushroom",
    category: "Desk Buddies",
    price: 349,
    image:
      "https://images.unsplash.com/photo-1504545102780-26774c1bb073?auto=format&fit=crop&w=900&q=85",
    color: "#E9E1F3",
    tag: "BESTSELLER",
    description:
      "A tiny mushroom with a big personality. A playful little desk buddy made to bring a smile to your everyday space.",
    stock: 25,
    isActive: true,
  },
  {
    id: "cloud-lamp",
    slug: "little-cloud-lamp",
    name: "Little Cloud Lamp",
    category: "Home Objects",
    price: 599,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85",
    color: "#E4EEDC",
    tag: "NEW DROP",
    description:
      "A soft, cloud-inspired object for your cosy corners and happy little spaces.",
    stock: 15,
    isActive: true,
  },
  {
    id: "playful-loop",
    slug: "playful-loop",
    name: "Playful Loop",
    category: "Fidgets & Toys",
    price: 199,
    image:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=85",
    color: "#F5DFD2",
    description:
      "A satisfying little loop for curious hands, playful desks, and everyday fun.",
    stock: 40,
    isActive: true,
  },
  {
    id: "wavy-vase",
    slug: "the-wavy-vase",
    name: "The Wavy Vase",
    category: "Home Objects",
    price: 449,
    image:
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=85",
    color: "#DDE9F5",
    description:
      "A sculptural vase with gentle curves that adds a little personality to your favourite corner.",
    stock: 20,
    isActive: true,
  },
];
