import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { doc, getDoc } from 'firebase/firestore';

import { ProductForm } from '@/components/products/product-form';
import { requireFirestore } from '@/lib/firebase';
import { uploadImageToImgbb } from '@/lib/imgbb';
import { updateProduct } from '@/services/products.service';
import type { ProductInput } from '@/types/product';
import { useNotice } from '@/components/notice-provider';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { notify } = useNotice();
  const [product, setProduct] = useState<ProductInput | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (!id) return;

    void getDoc(doc(requireFirestore(), 'products', id))
      .then((snapshot) => {
        if (!active) return;
        if (snapshot.exists()) {
          setProduct(snapshot.data() as ProductInput);
        } else {
          notify('Không tìm thấy', 'Sản phẩm này không tồn tại trong hệ thống.');
          router.replace('/');
        }
      })
      .catch((cause) => {
        if (!active) return;
        notify('Lỗi', cause instanceof Error ? cause.message : 'Không tải được sản phẩm.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, notify]);

  async function handleSave(value: ProductInput, localImageUri?: string) {
    if (!id) return;

    setSaving(true);
    try {
      let finalImageUrl = value.image;

      // If a new local image was picked from device, upload it to ImgBB
      if (localImageUri) {
        try {
          finalImageUrl = await uploadImageToImgbb(localImageUri);
        } catch (uploadError) {
          notify(
            'Lỗi tải ảnh lên ImgBB',
            uploadError instanceof Error ? uploadError.message : 'Không thể tải ảnh lên ImgBB.'
          );
          setSaving(false);
          return;
        }
      }

      await updateProduct(id, {
        ...value,
        image: finalImageUrl,
      });

      notify('Thành công', 'Thông tin mô hình đã được cập nhật!', () => router.replace('/'));
    } catch (cause) {
      notify('Không thể cập nhật', cause instanceof Error ? cause.message : 'Đã xảy ra lỗi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Navigation Header */}
        <View style={styles.header}>
          <Pressable
            onPress={goToProductsList}
            hitSlop={8}
            style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}>
            <Ionicons name="arrow-back" size={20} color="#0f172a" />
            <Text style={styles.backBtnText}>Danh sách</Text>
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Chỉnh sửa mô hình</Text>
            <Text style={styles.headerSubtitle}>
              {product ? product.name : 'Đang tải thông tin...'}
            </Text>
          </View>
        </View>

        {/* Content Container */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#2563eb" />
              <Text style={styles.loadingText}>Đang tải dữ liệu sản phẩm...</Text>
            </View>
          ) : product ? (
            <ProductForm
              initialValue={product}
              onSubmit={handleSave}
              submitting={saving}
              submitLabel="Cập nhật mô hình"
              onCancel={goToProductsList}
            />
          ) : (
            <View style={styles.notFoundBox}>
              <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
              <Text style={styles.notFoundText}>Không tìm thấy thông tin sản phẩm.</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function goToProductsList() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  headerTitleContainer: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748b',
  },
  scrollContent: {
    padding: 16,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  loadingBox: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  notFoundBox: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  notFoundText: {
    fontSize: 15,
    color: '#ef4444',
    fontWeight: '600',
  },
  btnPressed: {
    opacity: 0.7,
  },
});
