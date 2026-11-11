import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Không tìm thấy trang</Text>
      <Link href="/" style={styles.link}>Về danh sách sản phẩm</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  link: { color: '#2563eb', fontWeight: '600' },
});
