import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ShopProTheme } from '@/constants/theme';

type Section = 'overview' | 'products' | 'stats' | 'activity';

type Props = {
  section: Section;
  title: string;
  description: string;
  children: React.ReactNode;
  scrollable?: boolean;
};

export const adminNavItems: { key: Section | 'products'; label: string; route: '/' | '/overview' | '/stats' | '/activity'; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'overview', label: 'Tổng quan', route: '/overview', icon: 'grid-outline' },
  { key: 'products', label: 'Sản phẩm', route: '/', icon: 'cube-outline' },
  { key: 'stats', label: 'Thống kê', route: '/stats', icon: 'bar-chart-outline' },
  { key: 'activity', label: 'Hoạt động', route: '/activity', icon: 'time-outline' },
];

export function AdminSectionScreen({ section, title, description, children, scrollable = true }: Props) {
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === 'web';
  return (
    <View style={[styles.root, !isWeb && { paddingTop: insets.top }]}>
      {isWeb ? (
        <View style={styles.sidebar}>
          <Text style={styles.brand}>Mô Hình Store</Text>
          <Text style={styles.caption}>QUẢN TRỊ KHO</Text>
          {adminNavItems.map((item) => (
            <NavItem key={item.key} item={item} active={item.key === section} />
          ))}
        </View>
      ) : null}
      <View style={styles.main}>
        {isWeb ? null : <MobileNav active={section} />}
        {scrollable ? <ScrollView contentContainerStyle={[styles.content, !isWeb && { paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.pageHeader}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          {children}
        </ScrollView> : <View style={[styles.content, styles.fillContent, !isWeb && { paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.pageHeader}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          {children}
        </View>}
      </View>
    </View>
  );
}

function NavItem({ item, active }: { item: (typeof adminNavItems)[number]; active: boolean }) {
  return (
    <Pressable onPress={() => router.replace(item.route as never)} style={[styles.navItem, active && styles.navItemActive]}>
      <Ionicons name={item.icon} size={19} color={active ? ShopProTheme.primary : ShopProTheme.textMuted} />
      <Text style={[styles.navText, active && styles.navTextActive]}>{item.label}</Text>
    </Pressable>
  );
}

function MobileNav({ active }: { active: Section | 'products' }) {
  return (
    <View style={styles.mobileNav}>
      {adminNavItems.map((item) => {
        const selected = item.key === active;
        return (
          <Pressable key={item.key} onPress={() => router.replace(item.route as never)} style={styles.mobileNavItem}>
            <Ionicons name={item.icon} size={20} color={selected ? ShopProTheme.primary : ShopProTheme.textMuted} />
            <Text numberOfLines={1} style={[styles.mobileNavText, selected && styles.navTextActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: ShopProTheme.pageBg },
  main: { flex: 1, minWidth: 0 },
  sidebar: {
    width: 230,
    padding: 18,
    backgroundColor: ShopProTheme.cardBg,
    borderRightWidth: 1,
    borderRightColor: ShopProTheme.border,
    gap: 8,
  },
  brand: { fontSize: 22, fontWeight: '800', color: ShopProTheme.primary, marginBottom: 24 },
  caption: { fontSize: 10, fontWeight: '800', color: ShopProTheme.textMuted, marginBottom: 6 },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8 },
  navItemActive: { backgroundColor: ShopProTheme.primaryLight },
  navText: { color: ShopProTheme.textMuted, fontWeight: '600' },
  navTextActive: { color: ShopProTheme.primary },
  content: { width: '100%', maxWidth: 1600, padding: 28, gap: 18, alignSelf: 'center', flexGrow: 1 },
  fillContent: { flex: 1, alignSelf: 'stretch' },
  pageHeader: { gap: 6, marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '800', color: ShopProTheme.textDark },
  description: { fontSize: 14, color: ShopProTheme.textMuted, lineHeight: 20 },
  mobileNav: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 8, paddingBottom: 7, backgroundColor: ShopProTheme.cardBg, borderBottomWidth: 1, borderBottomColor: ShopProTheme.border },
  mobileNavItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 2 },
  mobileNavText: { fontSize: 10, fontWeight: '600', color: ShopProTheme.textMuted },
});
