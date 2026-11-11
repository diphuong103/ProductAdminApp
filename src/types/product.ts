/** Product shape required by the assignment. Keep exactly these four fields. */
export type Product = {
  name: string;
  price: number;
  quantity: number;
  image: string;
};

/** Firestore document id is metadata, not a product field. */
export type ProductRecord = Product & { id: string };

export type ProductInput = Product;

type LegacyProduct = Omit<Partial<Product>, 'quantity'> & {
  soluong?: number | string;
  quantity?: number | string;
};

export function normalizeProduct(id: string, value: LegacyProduct): ProductRecord {
  const quantity = Number(value.quantity ?? value.soluong ?? 0);

  return {
    id,
    name: typeof value.name === 'string' ? value.name : '',
    price: Number(value.price) || 0,
    quantity: Number.isFinite(quantity) ? quantity : 0,
    image: typeof value.image === 'string' ? value.image : '',
  };
}

export function getProductQuantity(product: ProductRecord): number {
  return Number.isFinite(product.quantity) ? product.quantity : 0;
}
