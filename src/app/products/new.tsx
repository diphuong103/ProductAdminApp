import { useState } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProductForm } from '@/components/products/product-form';
import { uploadImageToImgbb } from '@/lib/imgbb';
import { createProduct } from '@/services/products.service';
import type { ProductInput } from '@/types/product';
import { useNotice } from '@/components/notice-provider';

export default function NewProductScreen() {
  const insets = useSafeAreaInsets();
  const { notify } = useNotice();
  const [saving, setSaving] = useState(false);

  async function handleSave(value: ProductInput, localImageUri?: string) {
    setSaving(true);
    try {
      let finalImageUrl = value.image;

      // If a local image was picked, upload to ImgBB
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

      await createProduct({
        ...value,
        image: finalImageUrl,
      });

      notify('Thành công', 'Đã thêm mô hình mới vào kho hàng!', () => router.replace('/'));
    } catch (cause) {
      notify('Không thể lưu', cause instanceof Error ? cause.message : 'Đã xảy ra lỗi.');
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
            <Text style={styles.headerTitle}>Thêm mô hình mới</Text>
            <Text style={styles.headerSubtitle}>Nhập thông tin sản phẩm cần quản lý</Text>
          </View>
        </View>

        {/* Form Container */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <ProductForm
            onSubmit={handleSave}
            submitting={saving}
            submitLabel="Thêm vào kho hàng"
            onCancel={goToProductsList}
          />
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
  btnPressed: {
    opacity: 0.7,
  },
});
