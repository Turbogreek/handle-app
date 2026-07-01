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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { theme } from '../../constants/theme';
import { supabase } from '../../lib/supabase';
import { t } from '../../lib/i18n';

const ADMIN_USERNAME = 'oliadmin';
const ADMIN_PASSWORD = 'test4711';
const ADMIN_AUTH_KEY = 'admin-authenticated';

const translateLoginError = (message: string) => {
  if (message.includes('Invalid login credentials')) {
    return t('auth.errors.invalidCredentials');
  }

  if (message.includes('Email not confirmed')) {
    return t('auth.errors.emailNotConfirmed');
  }

  return t('auth.errors.generic');
};

const sanitizeRedirect = (value: string | string[] | undefined) => {
  const redirect = Array.isArray(value) ? value[0] : value;

  if (!redirect || !redirect.startsWith('/')) {
    return '/';
  }

  if (redirect.startsWith('/login') || redirect.startsWith('/(auth)')) {
    return '/';
  }

  return redirect;
};

export default function LoginScreen() {
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const redirectPath = sanitizeRedirect(redirect);

  const continueAsLocalAdmin = async () => {
    setErrorMsg('');
    setIsLoading(true);

    try {
      await AsyncStorage.setItem(ADMIN_AUTH_KEY, 'true');
      router.replace(redirectPath);
    } catch (error) {
      setErrorMsg(t('auth.errors.generic'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (email.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        await AsyncStorage.setItem(ADMIN_AUTH_KEY, 'true');
        router.replace(redirectPath);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(translateLoginError(error.message));
        return;
      }

      router.replace(redirectPath);
    } catch (error) {
      setErrorMsg(t('auth.errors.generic'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>{t('auth.login.title')}</Text>
          <Text style={styles.subtitle}>{t('auth.login.subtitle')}</Text>
        </View>

        <View style={styles.modeCard}>
          <View style={styles.modePill}>
            <Text style={styles.modePillText}>{t('auth.login.devBadge')}</Text>
          </View>
          <Text style={styles.modeTitle}>{t('auth.login.devTitle')}</Text>
          <Text style={styles.modeBody}>{t('auth.login.devBody')}</Text>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={continueAsLocalAdmin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={theme.colors.secondary.dark} />
            ) : (
              <Text style={styles.secondaryButtonText}>
                {t('auth.login.devSubmit')}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>{t('auth.login.realAccountTitle')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('auth.login.email')}
            keyboardType="default"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            style={styles.input}
            placeholder={t('auth.login.password')}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <TouchableOpacity onPress={() => {}}>
            <Text style={styles.forgotText}>{t('auth.login.forgotPassword')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>{t('auth.login.submit')}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerTextContainer}>
            <Text style={styles.footerText}>{t('auth.login.noAccount')} </Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={styles.footerLink}>{t('auth.login.registerLink')}</Text>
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
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.neutral[900],
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[600],
    lineHeight: theme.typography.lineHeights.base,
  },
  modeCard: {
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: theme.colors.secondary[100],
    ...theme.shadows.md,
  },
  modePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary[100],
  },
  modePillText: {
    color: theme.colors.secondary.dark,
    fontSize: theme.typography.sizes.xs,
    fontWeight: '700',
  },
  modeTitle: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.neutral[900],
  },
  modeBody: {
    marginTop: theme.spacing.xs,
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.sm,
    lineHeight: theme.typography.lineHeights.base,
  },
  form: {
    width: '100%',
  },
  formTitle: {
    marginBottom: theme.spacing.md,
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.md,
    fontWeight: '700',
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
  secondaryButton: {
    minHeight: 48,
    marginTop: theme.spacing.lg,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.secondary[200],
    backgroundColor: theme.colors.secondary[50],
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: theme.typography.sizes.md,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: theme.colors.secondary.dark,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
  },
  forgotText: {
    color: theme.colors.primary.main,
    textAlign: 'right',
    marginBottom: theme.spacing.lg,
    fontSize: theme.typography.sizes.sm,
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
});
