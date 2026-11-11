import { useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProductRecord } from '@/types/product';

type Props = {
  product: ProductRecord;
  onPress?: () => void;
  onDelete?: () => void;
  deleting?: boolean;
};

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return '0 ₫';
  return `${amount.toLocaleString('vi-VN')} ₫`;
}

export function ProductCard({ product, onPress, onDelete, deleting = false }: Props) {
  const [imageError, setImageError] = useState(false);

  const stockBadge =
    product.quantity <= 0
      ? { label: 'Hết hàng', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' }
      : product.quantity <= 5
        ? { label: `Sắp hết (${product.quantity})`, color: '#b45309', bg: '#fffbeb', border: '#fde68a' }
        : { label: `Kho: ${product.quantity}`, color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Chỉnh sửa ${product.name}`}
      style={({ pressed }) => [styles.cardContainer, pressed && styles.cardPressed]}>
      {/* Product Image */}
      <View style={styles.imageContainer}>
        {product.image && !imageError ? (
          <Image
            source={{ uri: product.image }}
            contentFit="cover"
            cachePolicy="memory-disk"
            priority="low"
            recyclingKey={product.id}
            transition={200}
            style={styles.image}
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="cube-outline" size={32} color="#94a3b8" />
            <Text style={styles.placeholderText}>Chưa có ảnh</Text>
          </View>
        )}
      </View>

      {/* Product Details */}
      <View style={styles.infoContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.productName} numberOfLines={2}>
            {product.name}
          </Text>
        </View>

        <Text style={styles.productPrice}>{formatCurrency(product.price)}</Text>

        <View style={styles.footerRow}>
          {/* Stock status badge */}
          <View
            style={[
              styles.stockBadge,
              { backgroundColor: stockBadge.bg, borderColor: stockBadge.border },
            ]}>
            <Text style={[styles.stockBadgeText, { color: stockBadge.color }]}>
              {stockBadge.label}
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.actionsGroup}>
            <Pressable
              onPress={onPress}
              hitSlop={6}
              style={({ pressed }) => [styles.actionButton, styles.editButton, pressed && styles.btnPressed]}>
              <Ionicons name="pencil-outline" size={15} color="#2563eb" />
              <Text style={styles.editButtonText}>Sửa</Text>
            </Pressable>

            {onDelete && (
              <Pressable
                onPress={onDelete}
                disabled={deleting}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.deleteButton,
                  deleting && styles.actionButtonDisabled,
                  pressed && styles.btnPressed,
                ]}>
                {deleting ? (
                  <ActivityIndicator size="small" color="#dc2626" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={15} color="#dc2626" />
                    <Text style={styles.deleteButtonText}>Xóa</Text>
                  </>
                )}
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: 14,
    alignItems: 'center',
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
    backgroundColor: '#f8fafc',
  },
  imageContainer: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f1f5f9',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    gap: 4,
  },
  placeholderText: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '500',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    lineHeight: 20,
    flex: 1,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#d97706',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  stockBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  editButton: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  editButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563eb',
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#dc2626',
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  btnPressed: {
    opacity: 0.7,
  },
});
