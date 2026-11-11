import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    updateDoc,
    writeBatch,
} from 'firebase/firestore';

import { requireFirestore } from '@/lib/firebase';
import { normalizeProduct, type ProductInput, type ProductRecord } from '@/types/product';
import seedProducts from '../../products.json';

const PRODUCTS_COLLECTION = 'products';

export async function listProducts(): Promise<ProductRecord[]> {
  const snapshot = await getDocs(collection(requireFirestore(), PRODUCTS_COLLECTION));
  return snapshot.docs.map((item) => normalizeProduct(item.id, item.data()));
}

export async function createProduct(product: ProductInput): Promise<string> {
  const created = await addDoc(collection(requireFirestore(), PRODUCTS_COLLECTION), product);
  return created.id;
}

export async function updateProduct(id: string, product: ProductInput): Promise<void> {
  await updateDoc(doc(requireFirestore(), PRODUCTS_COLLECTION, id), product);
}

export async function removeProduct(id: string): Promise<void> {
  await deleteDoc(doc(requireFirestore(), PRODUCTS_COLLECTION, id));
}

export async function importSeedProducts(): Promise<{ created: number; updated: number }> {
  const firestore = requireFirestore();
  const snapshot = await getDocs(collection(firestore, PRODUCTS_COLLECTION));
  const existingByName = new Map<string, string>();

  for (const item of snapshot.docs) {
    const name = item.data().name;
    if (typeof name === 'string' && !existingByName.has(name.trim().toLocaleLowerCase())) {
      existingByName.set(name.trim().toLocaleLowerCase(), item.id);
    }
  }

  const batch = writeBatch(firestore);
  let created = 0;
  let updated = 0;

  for (const raw of seedProducts) {
    const product: ProductInput = {
      name: raw.name,
      price: raw.price,
      soluong: raw.soluong,
      image: raw.image,
    };
    const existingId = existingByName.get(product.name.trim().toLocaleLowerCase());
    const documentId = existingId ?? product.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    batch.set(doc(firestore, PRODUCTS_COLLECTION, documentId), product);
    if (existingId) updated += 1;
    else created += 1;
  }

  await batch.commit();
  return { created, updated };
}
