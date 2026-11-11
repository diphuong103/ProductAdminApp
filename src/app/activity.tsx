import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AdminSectionScreen } from '@/components/admin-section-screen';
import { ShopProTheme } from '@/constants/theme';

export default function ActivityScreen() {
  return (
    <AdminSectionScreen section="activity" title="Lịch sử hoạt động" description="Theo dõi các thay đổi được thực hiện trong hệ thống.">
      <View style={styles.card}>
        <View style={styles.icon}><Ionicons name="time-outline" size={24} color={ShopProTheme.primary} /></View>
        <Text style={styles.title}>Chưa có lịch sử hoạt động</Text>
        <Text style={styles.body}>Backend hiện lưu dữ liệu sản phẩm trong Firestore và tài khoản qua Firebase Authentication; chưa có bộ sưu tập nhật ký thao tác.</Text>
        <Text style={styles.body}>Khi bổ sung audit log, các hoạt động thêm, sửa và xóa sẽ hiển thị tại đây.</Text>
      </View>
    </AdminSectionScreen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 22, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: ShopProTheme.border, gap: 10, alignItems: 'flex-start' },
  icon: { width: 48, height: 48, borderRadius: 14, backgroundColor: ShopProTheme.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  title: { color: ShopProTheme.textDark, fontSize: 17, fontWeight: '700' },
  body: { color: ShopProTheme.textMuted, lineHeight: 21 },
});
