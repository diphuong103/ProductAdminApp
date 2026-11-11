/** Product shape required by the assignment. Keep exactly these four fields. */
export type Product = {
  name: string;
  price: number;
  soluong: number;
  image: string;
};

/** Firestore document id is metadata, not a product field. */
export type ProductRecord = Product & { id: string };

export type ProductInput = Product;

type LegacyProduct = Omit<Partial<Product>, 'soluong'> & {
  soluong?: number | string;
  soluong?: number | string;
};

export function normalizeProduct(id: string, value: LegacyProduct): ProductRecord {
  const soluong = Number(value.soluong ?? value.soluong ?? 0);

  return {
    id,
    name: typeof value.name === 'string' ? value.name : '',
    price: Number(value.price) || 0,
    soluong: Number.isFinite(soluong) ? soluong : 0,
    image: typeof value.image === 'string' ? value.image : '',
  };
}

export function getProductsoluong(product: ProductRecord): number {
  return Number.isFinite(product.soluong) ? product.soluong : 0;
}
