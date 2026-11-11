import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

import { AdminSectionScreen } from '@/components/admin-section-screen';
import { ShopProTheme } from '@/constants/theme';
import { useProducts } from '@/features/products/use-products';
import { getProductQuantity } from '@/types/product';
import { importSeedProducts } from '@/services/products.service';
import { useNotice } from '@/components/notice-provider';

export default function OverviewScreen() {
  const { products, loading, error } = useProducts();
  const { notify } = useNotice();
  const [importing, setImporting] = useState(false);
  const totalStock = products.reduce((sum, product) => sum + getProductQuantity(product), 0);
  const totalValue = products.reduce((sum, product) => sum + getProductQuantity(product) * product.price, 0);
  const lowStockCount = products.filter((product) => getProductQuantity(product) > 0 && getProductQuantity(product) <= 5).length;
  const outOfStockCount = products.filter((product) => getProductQuantity(product) <= 0).length;

  async function handleImport() {
    setImporting(true);
    try {
      const result = await importSeedProducts();
      notify('Nhập dữ liệu hoàn tất', `Đã thêm ${result.created} sản phẩm mới và cập nhật ${result.updated} sản phẩm trùng tên.`);
    } catch (cause) {
      notify('Không thể nhập dữ liệu', cause instanceof Error ? cause.message : 'Đã xảy ra lỗi khi ghi Firestore.');
    } finally {
      setImporting(false);
    }
  }

  return (
    <AdminSectionScreen section="overview" title="Tổng quan" description="Theo dõi tình hình sản phẩm và tồn kho của Mô Hình Store.">
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? <ActivityIndicator color={ShopProTheme.primary} /> : null}
      <View style={styles.grid}>
        <Metric icon="cube-outline" label="Sản phẩm" value={products.length} color="#2563eb" />
        <Metric icon="layers-outline" label="Tổng tồn kho" value={totalStock} color="#059669" />
        <Metric icon="wallet-outline" label="Giá trị tồn kho" value={`${totalValue.toLocaleString('vi-VN')} ₫`} color="#d97706" />
        <Metric icon="alert-circle-outline" label="Cần nhập thêm" value={lowStockCount + outOfStockCount} color="#dc2626" detail={`${outOfStockCount} hết hàng · ${lowStockCount} sắp hết`} />
      </View>
      <View style={styles.card}>
        <View style={styles.cardCopy}>
          <Text style={styles.cardTitle}>Quản lý sản phẩm</Text>
          <Text style={styles.body}>Xem danh sách, cập nhật thông tin và theo dõi tồn kho sản phẩm.</Text>
        </View>
        <Pressable style={styles.button} onPress={() => router.replace('/')}>
          <Text style={styles.buttonText}>Mở danh sách</Text>
          <Ionicons name="arrow-forward" size={17} color="#fff" />
        </Pressable>
      </View>
      <View style={styles.importCard}>
        <View style={styles.cardCopy}>
          <Text style={styles.cardTitle}>Nhập dữ liệu mẫu</Text>
          <Text style={styles.body}>Upsert 15 sản phẩm từ products.json vào Firestore theo tên sản phẩm.</Text>
        </View>
        <Pressable disabled={importing} style={[styles.importButton, importing && styles.disabled]} onPress={() => void handleImport()}>
          {importing ? <ActivityIndicator size="small" color={ShopProTheme.primary} /> : <Ionicons name="cloud-upload-outline" size={18} color={ShopProTheme.primary} />}
          <Text style={styles.importButtonText}>{importing ? 'Đang nhập…' : 'Nhập vào Firestore'}</Text>
        </Pressable>
      </View>
    </AdminSectionScreen>
  );
}

function Metric({ icon, label, value, color, detail }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string | number; color: string; detail?: string }) {
  return <View style={[styles.metric, { borderLeftColor: color }]}>
    <View style={styles.metricHead}><Text style={styles.metricLabel}>{label}</Text><Ionicons name={icon} size={18} color={color} /></View>
    <Text style={styles.metricValue}>{value}</Text>
    {detail ? <Text style={styles.metricDetail}>{detail}</Text> : null}
  </View>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metric: { flexGrow: 1, flexBasis: 200, minWidth: 145, backgroundColor: '#fff', padding: 16, borderRadius: 14, borderWidth: 1, borderColor: ShopProTheme.border, borderLeftWidth: 4, gap: 8 },
  metricHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metricLabel: { color: ShopProTheme.textMuted, fontSize: 13, fontWeight: '600' },
  metricValue: { color: ShopProTheme.textDark, fontSize: 22, fontWeight: '800' },
  metricDetail: { color: ShopProTheme.textMuted, fontSize: 11 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 14, borderWidth: 1, borderColor: ShopProTheme.border, gap: 14, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  cardCopy: { flex: 1, minWidth: 200, gap: 8 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: ShopProTheme.textDark },
  body: { color: ShopProTheme.textMuted, lineHeight: 21 },
  button: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 16, borderRadius: 9, backgroundColor: ShopProTheme.primary },
  buttonText: { color: '#fff', fontWeight: '700' },
  error: { color: ShopProTheme.danger },
  importCard: { backgroundColor: '#fff', padding: 20, borderRadius: 14, borderWidth: 1, borderColor: ShopProTheme.border, gap: 14, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  importButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 16, borderRadius: 9, backgroundColor: ShopProTheme.primaryLight, borderWidth: 1, borderColor: '#bfdbfe' },
  importButtonText: { color: ShopProTheme.primary, fontWeight: '700' },
  disabled: { opacity: 0.6 },
});
