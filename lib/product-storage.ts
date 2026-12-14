
import type { Product } from "@/data/products";
import { products as defaultProducts } from "@/data/products";

const PRODUCTS_STORAGE_KEY = "bloopit-products";

export function getProducts(): Product[] {
  try {
    const savedProducts = localStorage.getItem(PRODUCTS_STORAGE_KEY);

    if (!savedProducts) {
      return defaultProducts;
    }

    return JSON.parse(savedProducts) as Product[];
  } catch (error) {
    console.error("Failed to load products:", error);
    return defaultProducts;
  }
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(
    PRODUCTS_STORAGE_KEY,
    JSON.stringify(products)
  );
}

export function addProduct(product: Product): void {
  const existingProducts = getProducts();
  saveProducts([...existingProducts, product]);
}

export function updateProduct(
  productId: string,
  updatedProduct: Product
): Product | undefined {
  const existingProducts = getProducts();

  const productIndex = existingProducts.findIndex(
    (product) => product.id === productId
  );

  if (productIndex === -1) return undefined;

  const updatedProducts = [...existingProducts];
  updatedProducts[productIndex] = updatedProduct;

  saveProducts(updatedProducts);
  return updatedProduct;
}

export function deleteProduct(productId: string): boolean {
  const existingProducts = getProducts();

  const updatedProducts = existingProducts.filter(
    (product) => product.id !== productId
  );

  if (updatedProducts.length === existingProducts.length) {
    return false;
  }

  saveProducts(updatedProducts);
  return true;
}
