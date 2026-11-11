import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { ProductInput } from '@/types/product';
import { formatCurrency } from './product-card';
import { useNotice } from '@/components/notice-provider';

type Props = {
  initialValue?: ProductInput;
  onSubmit: (product: ProductInput, localImageUri?: string) => Promise<void>;
  submitting?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
};

export function ProductForm({
  initialValue,
  onSubmit,
  submitting = false,
  submitLabel = 'Lưu sản phẩm',
  onCancel,
}: Props) {
  const { notify } = useNotice();
  const [name, setName] = useState(initialValue?.name ?? '');
  const [price, setPrice] = useState(initialValue?.price ? String(initialValue.price) : '');
  const [quantity, setQuantity] = useState(
    initialValue?.quantity !== undefined ? String(initialValue.quantity) : '1'
  );
  const [imageUri, setImageUri] = useState(initialValue?.image ?? '');
  const [isLocalImage, setIsLocalImage] = useState(false);
  const [imageMode, setImageMode] = useState<'picker' | 'url'>('picker');
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (initialValue) {
      // Synchronize form when initialValue loads
      /* eslint-disable react-hooks/set-state-in-effect */
      setName(initialValue.name ?? '');
      setPrice(initialValue.price ? String(initialValue.price) : '');
      setQuantity(initialValue.quantity !== undefined ? String(initialValue.quantity) : '1');
      setImageUri(initialValue.image ?? '');
      setIsLocalImage(false);
      setImageError(false);
      if (initialValue.image && initialValue.image.startsWith('http')) {
        setImageMode('url');
      }
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [initialValue]);

  async function handlePickImage() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        notify('Quyền truy cập', 'Vui lòng cấp quyền truy cập thư viện ảnh để tiếp tục.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.72,
        exif: false,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setImageUri(result.assets[0].uri);
        setIsLocalImage(true);
        setImageError(false);
      }
    } catch (cause) {
      notify('Lỗi chọn ảnh', cause instanceof Error ? cause.message : 'Không thể chọn ảnh.');
    }
  }

  function handleAdjustQty(delta: number) {
    const current = parseInt(quantity, 10) || 0;
    const next = Math.max(0, current + delta);
    setQuantity(String(next));
  }

  function handleAddPrice(increment: number) {
    const current = parseFloat(price.replace(/,/g, '')) || 0;
    setPrice(String(current + increment));
  }

  function handleSubmit() {
    const trimmedName = name.trim();
    const numPrice = Number(price);
    const numQty = Number(quantity);

    if (!trimmedName) {
      notify('Thiếu thông tin', 'Vui lòng nhập tên mô hình.');
      return;
    }

    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      notify('Giá không hợp lệ', 'Giá sản phẩm phải là một số lớn hơn 0.');
      return;
    }

    if (!Number.isInteger(numQty) || numQty < 0) {
      notify('Số lượng không hợp lệ', 'Số lượng sản phẩm phải là số nguyên không âm.');
      return;
    }

    if (!imageUri.trim()) {
      notify('Thiếu ảnh', 'Vui lòng chọn ảnh từ thiết bị hoặc dán URL ảnh sản phẩm.');
      return;
    }

    void onSubmit(
      {
        name: trimmedName,
        price: numPrice,
        quantity: numQty,
        image: imageUri.trim(),
      },
      isLocalImage ? imageUri : undefined
    );
  }

  const parsedPrice = Number(price);

  return (
    <View style={styles.container}>
      {/* 1. Image Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="image-outline" size={20} color="#2563eb" />
          <Text style={styles.sectionTitle}>Hình ảnh sản phẩm</Text>
        </View>

        {/* Mode selector */}
        <View style={styles.modeTabs}>
          <Pressable
            onPress={() => setImageMode('picker')}
            style={[styles.modeTab, imageMode === 'picker' && styles.modeTabActive]}>
            <Ionicons
              name="images-outline"
              size={16}
              color={imageMode === 'picker' ? '#2563eb' : '#64748b'}
            />
            <Text
              style={[
                styles.modeTabText,
                imageMode === 'picker' && styles.modeTabTextActive,
              ]}>
              Chọn từ máy
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setImageMode('url')}
            style={[styles.modeTab, imageMode === 'url' && styles.modeTabActive]}>
            <Ionicons
              name="link-outline"
              size={16}
              color={imageMode === 'url' ? '#2563eb' : '#64748b'}
            />
            <Text
              style={[styles.modeTabText, imageMode === 'url' && styles.modeTabTextActive]}>
              Nhập link URL
            </Text>
          </Pressable>
        </View>

        {/* Image preview & upload action */}
        {imageUri && !imageError ? (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: imageUri }}
              contentFit="contain"
              cachePolicy="memory-disk"
              transition={150}
              style={styles.previewImage}
              onError={() => setImageError(true)}
            />
            <View style={styles.previewActions}>
              {imageMode === 'picker' ? (
                <Pressable onPress={() => void handlePickImage()} style={styles.changeImageBtn}>
                  <Ionicons name="camera-reverse-outline" size={16} color="#ffffff" />
                  <Text style={styles.changeImageText}>Đổi ảnh khác</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => {
                    setImageUri('');
                    setImageError(false);
                  }}
                  style={styles.clearImageBtn}>
                  <Ionicons name="close-circle-outline" size={16} color="#ffffff" />
                  <Text style={styles.changeImageText}>Xóa link</Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : (
          <>
            {imageMode === 'picker' ? (
              <Pressable onPress={() => void handlePickImage()} style={styles.uploadBox}>
                <View style={styles.uploadIconCircle}>
                  <Ionicons name="cloud-upload-outline" size={28} color="#2563eb" />
                </View>
                <Text style={styles.uploadTitle}>Nhấn để tải ảnh lên</Text>
                <Text style={styles.uploadSubtitle}>Hỗ trợ JPG, PNG, WEBP (Tự động tải lên ImgBB)</Text>
              </Pressable>
            ) : null}
          </>
        )}

        {imageMode === 'url' && (
          <View style={styles.urlInputGroup}>
            <Text style={styles.inputLabel}>Đường dẫn ảnh trực tiếp (URL)</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="link" size={18} color="#94a3b8" style={styles.leadingIcon} />
              <TextInput
                value={imageUri}
                onChangeText={(val) => {
                  setImageUri(val);
                  setIsLocalImage(false);
                  setImageError(false);
                }}
                placeholder="https://example.com/anh-mo-hinh.jpg"
                placeholderTextColor="#94a3b8"
                autoCapitalize="none"
                style={styles.textInputInner}
              />
            </View>
            {imageError && (
              <Text style={styles.errorText}>
                Không thể tải ảnh từ URL này. Vui lòng kiểm tra lại đường dẫn.
              </Text>
            )}
          </View>
        )}
      </View>

      {/* 2. Product Information Section */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="cube-outline" size={20} color="#2563eb" />
          <Text style={styles.sectionTitle}>Thông tin chi tiết</Text>
        </View>

        {/* Product Name */}
        <View style={styles.fieldGroup}>
          <Text style={styles.inputLabel}>
            Tên mô hình <Text style={styles.requiredStar}>*</Text>
          </Text>
          <View style={styles.inputWithIcon}>
            <Ionicons name="pricetag-outline" size={18} color="#94a3b8" style={styles.leadingIcon} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="VD: Gundam RG 1/144 Hi-Nu RX-93-v2"
              placeholderTextColor="#94a3b8"
              style={styles.textInputInner}
            />
          </View>
        </View>

        {/* Product Price */}
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>
              Giá bán (₫) <Text style={styles.requiredStar}>*</Text>
            </Text>
            {Number.isFinite(parsedPrice) && parsedPrice > 0 && (
              <Text style={styles.pricePreview}>{formatCurrency(parsedPrice)}</Text>
            )}
          </View>
          <View style={styles.inputWithIcon}>
            <Ionicons name="cash-outline" size={18} color="#94a3b8" style={styles.leadingIcon} />
            <TextInput
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder="VD: 450000"
              placeholderTextColor="#94a3b8"
              style={styles.textInputInner}
            />
          </View>

          {/* Quick price chips */}
          <View style={styles.chipsRow}>
            <Pressable onPress={() => handleAddPrice(50000)} style={styles.chip}>
              <Text style={styles.chipText}>+50k</Text>
            </Pressable>
            <Pressable onPress={() => handleAddPrice(100000)} style={styles.chip}>
              <Text style={styles.chipText}>+100k</Text>
            </Pressable>
            <Pressable onPress={() => handleAddPrice(500000)} style={styles.chip}>
              <Text style={styles.chipText}>+500k</Text>
            </Pressable>
            <Pressable onPress={() => handleAddPrice(1000000)} style={styles.chip}>
              <Text style={styles.chipText}>+1 Triệu</Text>
            </Pressable>
          </View>
        </View>

        {/* Product quantity */}
        <View style={styles.fieldGroup}>
          <Text style={styles.inputLabel}>
            Số lượng tồn kho <Text style={styles.requiredStar}>*</Text>
          </Text>
          <View style={styles.stepperContainer}>
            <Pressable
              onPress={() => handleAdjustQty(-1)}
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperPressed]}>
              <Ionicons name="remove" size={20} color="#334155" />
            </Pressable>

            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor="#94a3b8"
              style={styles.stepperInput}
            />

            <Pressable
              onPress={() => handleAdjustQty(1)}
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.stepperPressed]}>
              <Ionicons name="add" size={20} color="#334155" />
            </Pressable>
          </View>
        </View>
      </View>

      {/* 3. Action Buttons */}
      <View style={styles.actionsContainer}>
        {onCancel && (
          <Pressable
            onPress={onCancel}
            disabled={submitting}
            style={({ pressed }) => [styles.cancelBtn, pressed && styles.btnPressed]}>
            <Text style={styles.cancelBtnText}>Hủy bỏ</Text>
          </Pressable>
        )}

        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          style={({ pressed }) => [
            styles.submitBtn,
            submitting && styles.submitBtnDisabled,
            pressed && styles.btnPressed,
          ]}>
          {submitting ? (
            <View style={styles.submitRow}>
              <ActivityIndicator color="#ffffff" size="small" />
              <Text style={styles.submitBtnText}>Đang xử lý...</Text>
            </View>
          ) : (
            <View style={styles.submitRow}>
              <Ionicons name="checkmark-circle-outline" size={20} color="#ffffff" />
              <Text style={styles.submitBtnText}>{submitLabel}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingBottom: 24,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  modeTabTextActive: {
    color: '#2563eb',
  },
  previewContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#f1f5f9',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewActions: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  changeImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  clearImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(220, 38, 38, 0.85)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  changeImageText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  uploadBox: {
    width: '100%',
    minHeight: 140,
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    padding: 16,
    gap: 6,
  },
  uploadIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  uploadSubtitle: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  urlInputGroup: {
    gap: 6,
    marginTop: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  requiredStar: {
    color: '#dc2626',
  },
  pricePreview: {
    fontSize: 14,
    fontWeight: '700',
    color: '#d97706',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 12,
    minHeight: 48,
  },
  leadingIcon: {
    marginRight: 8,
  },
  textInputInner: {
    flex: 1,
    minHeight: 48,
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    color: '#dc2626',
    marginTop: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  chip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    overflow: 'hidden',
    height: 48,
  },
  stepperBtn: {
    width: 48,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e2e8f0',
  },
  stepperPressed: {
    backgroundColor: '#cbd5e1',
  },
  stepperInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    height: '100%',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#cbd5e1',
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748b',
  },
  submitBtn: {
    flex: 2,
    minHeight: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  btnPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
});
