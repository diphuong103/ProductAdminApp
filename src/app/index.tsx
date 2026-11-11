import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { ProductCard, formatCurrency } from '@/components/products/product-card';
import { useAuth } from '@/features/auth/use-auth';
import { useProducts } from '@/features/products/use-products';
import { signOutAdmin } from '@/services/auth.service';
import { removeProduct } from '@/services/products.service';
import { AdminSectionScreen } from '@/components/admin-section-screen';
import { useNotice } from '@/components/notice-provider';
import { downloadProductsExcel } from '@/lib/export-products';

type FilterType = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';
type SortType = 'default' | 'price_asc' | 'price_desc' | 'qty_desc';

export default function ProductsScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const columns = Platform.OS === 'web' && windowWidth >= 1200 ? 2 : 1;
  const { user } = useAuth();
  const { notify, confirm } = useNotice();
  const { products, loading, error, refresh } = useProducts();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [activeSort, setActiveSort] = useState<SortType>('default');

  async function handleLogout() {
    confirm('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất tài khoản quản trị?', async () => {
      try {
        await signOutAdmin();
      } catch (cause) {
        notify('Lỗi đăng xuất', cause instanceof Error ? cause.message : 'Không thể đăng xuất.');
      }
    }, 'Đăng xuất', true);
  }

  async function deleteItem(id: string) {
    setDeletingId(id);
    try {
      await removeProduct(id);
      await refresh();
    } catch (cause) {
      notify('Không thể xóa', cause instanceof Error ? cause.message : 'Đã xảy ra lỗi.');
    } finally {
      setDeletingId(null);
    }
  }

  function confirmDelete(id: string, name: string) {
    const message = `Bạn có chắc chắn muốn xóa mô hình "${name}" khỏi kho?`;
    confirm('Xác nhận xóa', message, () => void deleteItem(id), 'Xóa mô hình', true);
  }

  function exportProducts() {
    try {
      downloadProductsExcel(filteredProducts);
      notify('Đã xuất Excel', `Đã tải ${filteredProducts.length} sản phẩm ra file Excel.`);
    } catch (cause) {
      notify('Không thể xuất Excel', cause instanceof Error ? cause.message : 'Đã xảy ra lỗi khi tạo file.');
    }
  }

  // Calculate Dashboard Metrics
  const stats = useMemo(() => {
    let totalStock = 0;
    let totalValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const p of products) {
      const qty = Number.isFinite(p.quantity) ? p.quantity : 0;
      const price = p.price || 0;
      totalStock += qty;
      totalValue += qty * price;
      if (qty <= 0) {
        outOfStockCount++;
      } else if (qty <= 5) {
        lowStockCount++;
      }
    }

    return {
      totalProducts: products.length,
      totalStock,
      totalValue,
      needRestock: lowStockCount + outOfStockCount,
      lowStockCount,
      outOfStockCount,
    };
  }, [products]);

  // Filtered and Sorted Products
  const filteredProducts = getFilteredProducts(products, searchQuery, activeFilter, activeSort);

  return (
    <AdminSectionScreen section="products" title="Sản phẩm" description="Quản lý danh sách và tồn kho sản phẩm." scrollable={false}>
    <View style={styles.screen}>
      {/* 1. Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerBrand}>
          <View style={styles.logoBadge}>
            <Ionicons name="cube" size={24} color="#ffffff" />
          </View>
          <View>
            <Text style={styles.brandTitle}>Mô Hình Store</Text>
            <Text style={styles.brandSubtitle}>
              {user?.email ? user.email : 'Trang quản trị hệ thống'}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => void handleLogout()}
          hitSlop={8}
          style={({ pressed }) => [styles.logoutBtn, pressed && styles.btnPressed]}>
          <Ionicons name="log-out-outline" size={18} color="#dc2626" />
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredProducts}
        key={`products-${columns}`}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void refresh()}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        }
        ListHeaderComponent={
          <View style={styles.listHeaderContainer}>
            {/* 2. KPI / Quick Stats Cards */}
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { borderLeftColor: '#2563eb' }]}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Tổng mô hình</Text>
                  <Ionicons name="shapes-outline" size={18} color="#2563eb" />
                </View>
                <Text style={styles.statNumber}>{stats.totalProducts}</Text>
                <Text style={styles.statHint}>sản phẩm trong hệ thống</Text>
              </View>

              <View style={[styles.statCard, { borderLeftColor: '#059669' }]}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Tổng tồn kho</Text>
                  <Ionicons name="layers-outline" size={18} color="#059669" />
                </View>
                <Text style={styles.statNumber}>{stats.totalStock}</Text>
                <Text style={styles.statHint}>mô hình sẵn sàng giao</Text>
              </View>

              <View style={[styles.statCard, { borderLeftColor: '#d97706' }]}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Giá trị kho</Text>
                  <Ionicons name="wallet-outline" size={18} color="#d97706" />
                </View>
                <Text style={styles.statNumberPrice}>{formatCurrency(stats.totalValue)}</Text>
                <Text style={styles.statHint}>tổng giá trị hàng hóa</Text>
              </View>

              <View style={[styles.statCard, { borderLeftColor: '#dc2626' }]}>
                <View style={styles.statHeader}>
                  <Text style={styles.statTitle}>Cần nhập thêm</Text>
                  <Ionicons name="alert-circle-outline" size={18} color="#dc2626" />
                </View>
                <Text style={[styles.statNumber, { color: '#dc2626' }]}>
                  {stats.needRestock}
                </Text>
                <Text style={styles.statHint}>
                  {stats.outOfStockCount} hết hàng, {stats.lowStockCount} sắp hết
                </Text>
              </View>
            </View>

            {/* Error message banner */}
            {!!error && (
              <View style={styles.errorBanner}>
                <Ionicons name="warning-outline" size={20} color="#dc2626" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* 3. Search and Action Bar */}
            <View style={styles.searchSection}>
              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={20} color="#64748b" style={styles.searchIcon} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Tìm kiếm theo tên mô hình..."
                  placeholderTextColor="#94a3b8"
                  style={styles.searchInput}
                  returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery('')} hitSlop={8} style={styles.clearSearchBtn}>
                    <Ionicons name="close-circle" size={18} color="#94a3b8" />
                  </Pressable>
                )}
              </View>

              <Pressable
                onPress={() => router.push('/products/new')}
                style={({ pressed }) => [styles.addButton, pressed && styles.btnPressed]}>
                <Ionicons name="add" size={22} color="#ffffff" />
                <Text style={styles.addButtonText}>Thêm mới</Text>
              </Pressable>
              {Platform.OS === 'web' ? (
                <Pressable
                  onPress={exportProducts}
                  style={({ pressed }) => [styles.exportButton, pressed && styles.btnPressed]}>
                  <Ionicons name="download-outline" size={19} color="#2563eb" />
                  <Text style={styles.exportButtonText}>Xuất Excel</Text>
                </Pressable>
              ) : null}
            </View>

            {/* 4. Filter Chips & Sort Options */}
            <View style={styles.filterSection}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                <Pressable
                  onPress={() => setActiveFilter('all')}
                  style={[styles.filterChip, activeFilter === 'all' && styles.filterChipActive]}>
                  <Text style={[styles.filterChipText, activeFilter === 'all' && styles.filterChipTextActive]}>
                    Tất cả ({products.length})
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setActiveFilter('in_stock')}
                  style={[styles.filterChip, activeFilter === 'in_stock' && styles.filterChipActive]}>
                  <Text style={[styles.filterChipText, activeFilter === 'in_stock' && styles.filterChipTextActive]}>
                    Còn hàng
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setActiveFilter('low_stock')}
                  style={[styles.filterChip, activeFilter === 'low_stock' && styles.filterChipActive]}>
                  <Text style={[styles.filterChipText, activeFilter === 'low_stock' && styles.filterChipTextActive]}>
                    Sắp hết ({stats.lowStockCount})
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setActiveFilter('out_of_stock')}
                  style={[styles.filterChip, activeFilter === 'out_of_stock' && styles.filterChipActive]}>
                  <Text style={[styles.filterChipText, activeFilter === 'out_of_stock' && styles.filterChipTextActive]}>
                    Hết hàng ({stats.outOfStockCount})
                  </Text>
                </Pressable>
              </ScrollView>

              {/* Sort pills */}
              <View style={styles.sortRow}>
                <Text style={styles.sortLabel}>Sắp xếp:</Text>
                <Pressable
                  onPress={() =>
                    setActiveSort((prev) =>
                      prev === 'default'
                        ? 'price_asc'
                        : prev === 'price_asc'
                          ? 'price_desc'
                          : prev === 'price_desc'
                            ? 'qty_desc'
                            : 'default'
                    )
                  }
                  style={styles.sortBtn}>
                  <Ionicons name="swap-vertical-outline" size={14} color="#2563eb" />
                  <Text style={styles.sortBtnText}>
                    {activeSort === 'default'
                      ? 'Mặc định'
                      : activeSort === 'price_asc'
                        ? 'Giá: Thấp → Cao'
                        : activeSort === 'price_desc'
                          ? 'Giá: Cao → Thấp'
                          : 'Tồn kho: Nhiều nhất'}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* List summary info */}
            <View style={styles.listSummaryRow}>
              <Text style={styles.listSummaryText}>
                Hiển thị <Text style={styles.listSummaryBold}>{filteredProducts.length}</Text> sản phẩm
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => router.push(`/products/${item.id}`)}
            onDelete={() => confirmDelete(item.id, item.name)}
            deleting={deletingId === item.id}
          />
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="file-tray-outline" size={42} color="#94a3b8" />
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery || activeFilter !== 'all'
                  ? 'Không tìm thấy mô hình phù hợp'
                  : 'Kho hàng chưa có mô hình nào'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery || activeFilter !== 'all'
                  ? 'Thử thay đổi từ khóa tìm kiếm hoặc bỏ bộ lọc hiện tại'
                  : 'Hãy nhấn vào nút "+ Thêm mới" bên trên để tạo sản phẩm đầu tiên!'}
              </Text>
              {(searchQuery || activeFilter !== 'all') && (
                <Pressable
                  onPress={() => {
                    setSearchQuery('');
                    setActiveFilter('all');
                  }}
                  style={styles.resetFilterBtn}>
                  <Text style={styles.resetFilterBtnText}>Đặt lại bộ lọc</Text>
                </Pressable>
              )}
            </View>
          ) : undefined
        }
      />
    </View>
    </AdminSectionScreen>
  );
}

function getFilteredProducts(
  products: ReturnType<typeof useProducts>['products'],
  searchQuery: string,
  activeFilter: FilterType,
  activeSort: SortType
) {
  let list = [...products];
  const query = searchQuery.trim().toLowerCase();
  if (query) list = list.filter((product) => product.name.toLowerCase().includes(query));

  if (activeFilter === 'in_stock') list = list.filter((product) => product.quantity > 0);
  if (activeFilter === 'low_stock') list = list.filter((product) => product.quantity > 0 && product.quantity <= 5);
  if (activeFilter === 'out_of_stock') list = list.filter((product) => product.quantity <= 0);

  if (activeSort === 'price_asc') list.sort((a, b) => a.price - b.price);
  if (activeSort === 'price_desc') list.sort((a, b) => b.price - a.price);
  if (activeSort === 'qty_desc') list.sort((a, b) => b.quantity - a.quantity);
  return list;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  brandSubtitle: {
    fontSize: 12,
    color: '#64748b',
    maxWidth: 180,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#dc2626',
  },
  listContent: {
    paddingHorizontal: 16,
          maxWidth: 1600,
    width: '100%',
          alignSelf: 'stretch',
          flexGrow: 1,
  },
  listHeaderContainer: {
    paddingTop: 16,
    gap: 16,
    paddingBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 4,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
    gap: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 2,
  },
  statNumberPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 4,
  },
  statHint: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#dc2626',
    fontWeight: '500',
  },
  searchSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingHorizontal: 12,
    height: 46,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
    height: '100%',
  },
  clearSearchBtn: {
    padding: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563eb',
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  exportButtonText: { fontSize: 14, fontWeight: '700', color: '#2563eb' },
  filterSection: {
    gap: 10,
  },
  filterScroll: {
    gap: 8,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sortLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#eff6ff',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  sortBtnText: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '600',
  },
  listSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  listSummaryText: {
    fontSize: 13,
    color: '#64748b',
  },
  listSummaryBold: {
    fontWeight: '700',
    color: '#0f172a',
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 18,
  },
  resetFilterBtn: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  resetFilterBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563eb',
  },
  btnPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
});
