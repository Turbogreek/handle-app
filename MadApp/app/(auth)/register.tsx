import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { theme } from '../../constants/theme';
import { supabase } from '../../lib/supabase';
import { t } from '../../lib/i18n';

const isValidEmail = (value: string) => /\S+@\S+\.\S+/.test(value);

const translateRegisterError = (message: string) => {
  if (message.includes('Invalid email')) {
    return t('auth.errors.invalidEmail');
  }

  if (message.includes('Password should be at least 6 characters')) {
    return t('auth.errors.passwordTooShort');
  }

  return t('auth.errors.generic');
};

export default function RegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!fullName.trim()) {
      setErrorMsg(t('auth.register.nameRequired'));
      return;
    }

    if (!isValidEmail(email)) {
      setErrorMsg(t('auth.errors.invalidEmail'));
      return;
    }

    if (password.length < 8) {
      setErrorMsg(t('auth.errors.passwordTooShort'));
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg(t('auth.errors.passwordMismatch'));
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        setErrorMsg(translateRegisterError(error.message));
        return;
      }

      if (data.user) {
        setSuccessMsg(t('auth.register.successMessage'));
      }
    } catch (error) {
      setErrorMsg(t('auth.errors.generic'));
    } finally {
      setIsLoading(false);
    }
  };

  const isDisabled = !!successMsg;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>{t('auth.register.title')}</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder={t('auth.register.name')}
            value={fullName}
            onChangeText={setFullName}
            editable={!isDisabled}
          />
          <TextInput
            style={styles.input}
            placeholder={t('auth.register.email')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            editable={!isDisabled}
          />
          <TextInput
            style={styles.input}
            placeholder={t('auth.register.password')}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            editable={!isDisabled}
          />
          <TextInput
            style={styles.input}
            placeholder={t('auth.register.confirmPassword')}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            editable={!isDisabled}
          />

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
          {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}

          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={isLoading || isDisabled}>
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>{t('auth.register.submit')}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerTextContainer}>
            <Text style={styles.footerText}>{t('auth.register.hasAccount')} </Text>
            <TouchableOpacity onPress={() => router.push('/login')}>
              <Text style={styles.footerLink}>{t('auth.register.loginLink')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    padding: theme.spacing.xl,
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: {
    marginBottom: theme.spacing['2xl'],
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.neutral[900],
    marginBottom: theme.spacing.sm,
  },
  form: {
    width: '100%',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: theme.colors.neutral[300],
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[900],
    backgroundColor: '#FFFFFF',
  },
  button: {
    height: 52,
    backgroundColor: theme.colors.primary.main,
    borderRadius: theme.borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: theme.typography.sizes.md,
    fontWeight: '600',
  },
  footerTextContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: theme.spacing.lg,
  },
  footerText: {
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.sm,
  },
  footerLink: {
    color: theme.colors.primary.main,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '500',
  },
  errorText: {
    color: theme.colors.semantic.error.main,
    marginBottom: theme.spacing.md,
    fontSize: theme.typography.sizes.sm,
  },
  successText: {
    color: theme.colors.semantic.success.main,
    marginBottom: theme.spacing.md,
    fontSize: theme.typography.sizes.sm,
  },
});
