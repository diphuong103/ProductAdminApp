import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

type NoticeAction = {
  label: string;
  onPress?: () => void;
  tone?: 'primary' | 'danger' | 'quiet';
};

type NoticeState = {
  title: string;
  message: string;
  icon: 'information-circle' | 'checkmark-circle' | 'alert-circle' | 'help-circle';
  actions: NoticeAction[];
};

type NoticeContextValue = {
  notify: (title: string, message: string, onClose?: () => void) => void;
  confirm: (title: string, message: string, onConfirm: () => void, confirmLabel?: string, destructive?: boolean) => void;
};

const NoticeContext = createContext<NoticeContextValue | null>(null);

export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const notify = useCallback((title: string, message: string, onClose?: () => void) => {
    setNotice({
      title,
      message,
      icon: /thành công|hoàn tất/i.test(title) ? 'checkmark-circle' : /lỗi|không thể|không tìm thấy/i.test(title) ? 'alert-circle' : 'information-circle',
      actions: [{ label: 'Đóng', tone: 'primary', onPress: onClose }],
    });
  }, []);

  const confirm = useCallback((title: string, message: string, onConfirm: () => void, confirmLabel = 'Xác nhận', destructive = false) => {
    setNotice({
      title,
      message,
      icon: 'help-circle',
      actions: [
        { label: 'Hủy', tone: 'quiet' },
        { label: confirmLabel, tone: destructive ? 'danger' : 'primary', onPress: onConfirm },
      ],
    });
  }, []);

  const contextValue = useMemo(() => ({ notify, confirm }), [confirm, notify]);

  function handleAction(action: NoticeAction) {
    setNotice(null);
    action.onPress?.();
  }

  return (
    <NoticeContext.Provider value={contextValue}>
      {children}
      <Modal visible={notice !== null} transparent animationType="fade" onRequestClose={() => setNotice(null)}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setNotice(null)} accessibilityLabel="Đóng hộp thoại" />
          {notice ? (
            <View accessibilityRole="alert" accessibilityViewIsModal style={styles.dialog}>
              <View style={styles.iconCircle}>
                <Ionicons name={notice.icon} size={26} color={notice.icon === 'alert-circle' ? '#dc2626' : '#2563eb'} />
              </View>
              <Text style={styles.title}>{notice.title}</Text>
              <Text style={styles.message}>{notice.message}</Text>
              <View style={styles.actions}>
                {notice.actions.map((action) => (
                  <Pressable
                    key={action.label}
                    onPress={() => handleAction(action)}
                    style={({ pressed }) => [
                      styles.button,
                      action.tone === 'primary' && styles.primaryButton,
                      action.tone === 'danger' && styles.dangerButton,
                      action.tone === 'quiet' && styles.quietButton,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[
                      styles.buttonText,
                      (action.tone === 'primary' || action.tone === 'danger') && styles.lightButtonText,
                      action.tone === 'danger' && styles.dangerButtonText,
                      action.tone === 'quiet' && styles.quietButtonText,
                    ]}>{action.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </NoticeContext.Provider>
  );
}

export function useNotice() {
  const context = useContext(NoticeContext);
  if (!context) throw new Error('useNotice must be used inside NoticeProvider');
  return context;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: 'rgba(15, 23, 42, 0.48)' },
  dialog: { width: '100%', maxWidth: 420, padding: 24, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', shadowColor: '#0f172a', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.2, shadowRadius: 28, elevation: 12 },
  iconCircle: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { color: '#0f172a', fontSize: 19, lineHeight: 26, fontWeight: '800', textAlign: 'center' },
  message: { color: '#64748b', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8 },
  actions: { width: '100%', flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 24 },
  button: { minWidth: 100, minHeight: 44, paddingHorizontal: 18, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  primaryButton: { backgroundColor: '#2563eb' },
  dangerButton: { backgroundColor: '#dc2626' },
  quietButton: { backgroundColor: '#f1f5f9' },
  buttonText: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  lightButtonText: { color: '#fff' },
  dangerButtonText: { color: '#fff' },
  quietButtonText: { color: '#475569' },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
