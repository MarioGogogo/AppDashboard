/**
 * 登录页面
 * 根据模板 login.html 设计实现
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAppStore } from '../store/useAppStore';

interface LoginScreenProps {
  navigation: {
    navigate: (screen: string) => void;
    replace: (screen: string) => void;
  };
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { darkMode, login } = useAppStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    // 直接登录，不验证
    login('mock-token-123', {
      name: username || '用户',
      level: 1,
      points: 100,
    });
    // 登录成功后跳转到首页
    navigation.replace('home');
  };

  return (
    <View style={[styles.container, darkMode && styles.darkContainer]}>
      <StatusBar
        barStyle={darkMode ? 'light-content' : 'dark-content'}
        backgroundColor={darkMode ? '#0f172a' : '#f8fafc'}
      />

      {/* 渐变光斑 - 左上角 */}
      <View style={[styles.gradientSpot, styles.gradientSpotTopLeft, darkMode && styles.darkGradientSpot]} />
      {/* 渐变光斑 - 右上角 */}
      <View style={[styles.gradientSpot, styles.gradientSpotTopRight, darkMode && styles.darkGradientSpot]} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.content}>
          {/* 欢迎区域 */}
          <View style={styles.welcomeSection}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>⚡</Text>
            </View>
            <Text style={[styles.title, darkMode && styles.darkText]}>登录</Text>
            <Text style={[styles.subtitle, darkMode && styles.darkSubtitle]}>
              欢迎回来，开启您的灵感之旅。
            </Text>
          </View>

          {/* 表单区域 */}
          <View style={styles.formSection}>
            {/* 用户名/邮箱输入框 */}
            <View style={styles.inputContainer}>
              <View style={styles.inputIconWrapper}>
                <Text style={styles.inputIcon}>@</Text>
              </View>
              <TextInput
                style={[styles.input, darkMode && styles.darkInput]}
                placeholder="用户名/邮箱"
                placeholderTextColor={darkMode ? '#94a3b8' : '#94a3b8'}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* 密码输入框 */}
            <View style={styles.inputContainer}>
              <View style={styles.inputIconWrapper}>
                <Text style={styles.inputIcon}>🔒</Text>
              </View>
              <TextInput
                style={[styles.input, styles.passwordInput, darkMode && styles.darkInput]}
                placeholder="密码"
                placeholderTextColor={darkMode ? '#94a3b8' : '#94a3b8'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.visibilityButton}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Text style={styles.visibilityIcon}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
              </TouchableOpacity>
            </View>

            {/* 忘记密码链接 */}
            <View style={styles.forgotPasswordRow}>
              <Text style={[styles.forgotPasswordText, darkMode && styles.darkForgotPasswordText]}>忘记密码？</Text>
            </View>

            {/* 登录按钮 */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>进入</Text>
            </TouchableOpacity>
          </View>

          {/* 注册链接 */}
          <View style={styles.registerSection}>
            <Text style={[styles.registerText, darkMode && styles.darkSubtitle]}>
              还没有账户？{' '}
              <Text style={styles.registerLink}>立即注册</Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    overflow: 'hidden',
  },
  darkContainer: {
    backgroundColor: '#0f172a',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  welcomeSection: {
    marginBottom: 48,
  },
  iconContainer: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 36,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },
  formSection: {
    gap: 20,
  },
  inputContainer: {
    position: 'relative',
  },
  inputIconWrapper: {
    position: 'absolute',
    left: 20,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    zIndex: 1,
  },
  inputIcon: {
    fontSize: 22,
    color: '#94a3b8',
  },
  input: {
    width: '100%',
    paddingVertical: 20,
    paddingLeft: 56,
    paddingRight: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 28,
    fontSize: 17,
    color: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },
  passwordInput: {
    paddingRight: 56,
  },
  darkInput: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderColor: '#334155',
    color: '#ffffff',
  },
  visibilityButton: {
    position: 'absolute',
    right: 20,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  visibilityIcon: {
    fontSize: 22,
  },
  forgotPasswordRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  forgotPasswordText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6366f1',
  },
  darkForgotPasswordText: {
    color: '#818cf8',
  },
  loginButton: {
    width: '100%',
    backgroundColor: '#6366f1',
    paddingVertical: 20,
    borderRadius: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  loginButtonIcon: {
    color: '#ffffff',
    fontSize: 20,
  },
  registerSection: {
    marginTop: 'auto',
    paddingBottom: 48,
    alignItems: 'center',
  },
  registerText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#64748b',
  },
  registerLink: {
    color: '#6366f1',
    fontWeight: '700',
  },
  darkText: {
    color: '#ffffff',
  },
  darkSubtitle: {
    color: '#94a3b8',
  },
  // 渐变光斑
  gradientSpot: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
  },
  gradientSpotTopLeft: {
    top: -50,
    left: -150,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
  },
  gradientSpotTopRight: {
    bottom: -100,
    right: -100,
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
  },
  darkGradientSpot: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
  },
});
