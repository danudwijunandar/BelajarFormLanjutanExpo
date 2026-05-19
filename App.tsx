import React from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, Text, HelperText, Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod'; // Zod murni
import axios from 'axios';

// =====================================================================
// 1. SKEMA ZOD MURNI
// =====================================================================
const feedbackSchema = z.object({
  title: z.string().min(1, 'Judul wajib diisi').min(5, 'Minimal 5 karakter'),
  email: z.string().min(1, 'Email wajib diisi').email('Format email salah'),
  description: z.string().min(1, 'Deskripsi wajib diisi').min(10, 'Minimal 10 karakter'),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

// =====================================================================
// 2. PRO MODE: CUSTOM RESOLVER (BYPASS LIBRARY YANG RUSAK)
// Kita buat jembatan validasi sendiri secara manual.
// =====================================================================
const customZodResolver = async (data: any) => {
  // Cek data menggunakan skema Zod secara aman (tidak akan crash)
  const result = feedbackSchema.safeParse(data);
  
  if (result.success) {
    // Jika valid, kembalikan value-nya, kosongkan error
    return { values: result.data, errors: {} };
  } else {
    // Jika gagal, susun ulang format error-nya agar dimengerti oleh React Hook Form
    const formattedErrors: any = {};
    result.error.errors.forEach((err) => {
      const fieldName = err.path[0];
      if (fieldName) {
        formattedErrors[fieldName] = { type: 'manual', message: err.message };
      }
    });
    return { values: {}, errors: formattedErrors };
  }
};

// =====================================================================
// 3. KOMPONEN UTAMA
// =====================================================================
export default function App() {
  // Masukkan custom resolver kita ke dalam useForm
  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FeedbackFormData>({
    resolver: customZodResolver, // MENGGUNAKAN CUSTOM RESOLVER
    mode: 'onChange',
    defaultValues: { title: '', email: '', description: '' },
  });

  const onSubmit = async (data: FeedbackFormData) => {
    try {
      const response = await axios.post('https://jsonplaceholder.typicode.com/posts', {
        ...data,
        userId: 1,
      });

      if (response.status === 201) {
        Alert.alert('Sukses', `Laporan terkirim! ID: ${response.data.id}`, [{ text: 'OK', onPress: () => reset() }]);
      }
    } catch (error: any) {
      Alert.alert('Gagal', error.message);
    }
  };

  return (
    <PaperProvider theme={MD3LightTheme}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
          <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
            
            <Text style={styles.appTitle}>Helpdesk Center</Text>

            {/* FIELD JUDUL */}
            <View style={styles.inputWrapper}>
              <Controller
                control={control}
                name="title"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput label="Judul Laporan" mode="outlined" onBlur={onBlur} onChangeText={onChange} value={value} error={!!errors.title} />
                )}
              />
              <HelperText type="error" visible={!!errors.title}>{errors.title?.message}</HelperText>
            </View>

            {/* FIELD EMAIL */}
            <View style={styles.inputWrapper}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput label="Email Anda" mode="outlined" keyboardType="email-address" autoCapitalize="none" onBlur={onBlur} onChangeText={onChange} value={value} error={!!errors.email} />
                )}
              />
              <HelperText type="error" visible={!!errors.email}>{errors.email?.message}</HelperText>
            </View>

            {/* FIELD DESKRIPSI */}
            <View style={styles.inputWrapper}>
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput label="Detail Masalah" mode="outlined" multiline numberOfLines={4} onBlur={onBlur} onChangeText={onChange} value={value} error={!!errors.description} />
                )}
              />
              <HelperText type="error" visible={!!errors.description}>{errors.description?.message}</HelperText>
            </View>

            {/* TOMBOL */}
            <Button mode="contained" onPress={handleSubmit(onSubmit)} loading={isSubmitting} disabled={isSubmitting} style={styles.submitButton}>
              Kirim Laporan
            </Button>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F6F8FA' },
  keyboardView: { flex: 1 },
  scrollContainer: { padding: 24, justifyContent: 'center' },
  appTitle: { fontSize: 26, fontWeight: '800', color: '#1A1C1E', textAlign: 'center', marginBottom: 24 },
  inputWrapper: { marginBottom: 4 },
  submitButton: { marginTop: 16, borderRadius: 8, paddingVertical: 6 },
});