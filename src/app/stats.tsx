import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AdminSectionScreen } from '@/components/admin-section-screen';
import { ShopProTheme } from '@/constants/theme';
import { useProducts } from '@/features/products/use-products';
import { getProductQuantity } from '@/types/product';

export default function StatsScreen() {
  const { products, loading, error } = useProducts();
  const totalQuantity = products.reduce((total, product) => total + getProductQuantity(product), 0);
  const totalValue = products.reduce(
    (total, product) => total + getProductQuantity(product) * (product.price || 0),
    0
  );
  const lowStock = products.filter((product) => {
    const quantity = getProductQuantity(product);
    return quantity > 0 && quantity <= 5;
  }).length;
  const outOfStock = products.filter((product) => getProductQuantity(product) <= 0).length;

  return (
    <AdminSectionScreen section="stats" title="Thống kê" description="Số liệu được tính từ danh sách sản phẩm trong Firestore.">
      {loading ? <ActivityIndicator color={ShopProTheme.primary} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.grid}>
        <Stat label="Sản phẩm" value={products.length} />
        <Stat label="Tổng số lượng" value={totalQuantity} />
        <Stat label="Giá trị tồn kho" value={`${totalValue.toLocaleString('vi-VN')} ₫`} />
        <Stat label="Sắp hết / hết hàng" value={`${lowStock} / ${outOfStock}`} />
      </View>
    </AdminSectionScreen>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexGrow: 1, flexBasis: 220, padding: 18, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: ShopProTheme.border, gap: 8 },
  label: { color: ShopProTheme.textMuted, fontSize: 13 },
  value: { color: ShopProTheme.textDark, fontSize: 23, fontWeight: '800' },
  error: { color: ShopProTheme.danger },
});
