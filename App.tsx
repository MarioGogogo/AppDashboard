/**
 * 主应用入口 - 统一导航栈架构
 * - 只需 2 个动画值
 * - 支持任意页面跳转
 * - 自动处理入栈/出栈动画
 */

import React, { Suspense, useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Animated, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import ChunkErrorBoundary from './src/components/ChunkErrorBoundary';
import UpdateDialog from './src/components/UpdateDialog';
import { useAppStore } from './src/store/useAppStore';
import { setVersionCheckCallback, confirmBundleUpdate } from './index';
import { ScriptManager } from '@callstack/repack/client';
import RNRestart from 'react-native-restart';

// 重启后自动导航的 key
const PENDING_NAVIGATION_KEY = 'pending_navigation_screen';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 动画配置
const ANIMATION_DURATION = 350;

// 页面配置类型
type ScreenConfig = {
  component?: React.ComponentType<any>;
  chunk?: boolean;
  import?: () => Promise<any>;
  title: string;
};

const SCREEN_CONFIG: Record<string, ScreenConfig> = {
  login: { component: LoginScreen, title: '登录' },
  home: { component: HomeScreen, title: '首页' },
  feature: { chunk: true, import: () => import(/* webpackChunkName: "feature" */ './src/screens/FeatureScreen'), title: '功能页面' },
  settings: { chunk: true, import: () => import(/* webpackChunkName: "settings" */ './src/screens/SettingsScreen'), title: '设置' },
  profile: { chunk: true, import: () => import(/* webpackChunkName: "profile" */ './src/screens/ProfileScreen'), title: '个人中心' },
  shop: { chunk: true, import: () => import(/* webpackChunkName: "shop" */ './src/screens/ShopScreen'), title: '商城' },
  update: { chunk: true, import: () => import(/* webpackChunkName: "update" */ './src/screens/UpdateTestScreen'), title: '更新测试' },
};

function App(): React.JSX.Element {
  // ============ 导航栈状态 ============
  const [stack, setStack] = useState<string[]>(['login']);
  const [pendingStack, setPendingStack] = useState<string[] | null>(null);
  const [animating, setAnimating] = useState(false);

  // ============ 只需 2 个动画值 ============
  // 栈顶页面动画值（当前可见页面）
  const topProgress = useRef(new Animated.Value(1)).current;
  // 下方页面动画值（即将显示或被遮挡的页面）
  const bottomProgress = useRef(new Animated.Value(0)).current;

  const [retryKey, setRetryKey] = useState(0);

  const { setPendingUpdate, setCheckingUpdate } = useAppStore();

  // ============ 导航操作 ============

  // 入栈：跳转到新页面（当前页左出，新页右进）
  const navigate = useCallback((screen: string) => {
    if (animating) return;
    console.log('[App] navigate to:', screen, 'current stack:', stack);

    setAnimating(true);

    const newStack = [...stack, screen];
    console.log('[App] newStack:', newStack);
    setPendingStack(newStack);

    // 强制刷新后开始动画
    requestAnimationFrame(() => {
      console.log('[App] starting animation');
      Animated.parallel([
        Animated.timing(topProgress, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(bottomProgress, {
          toValue: 1,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]).start(() => {
        console.log('[App] animation finished');
        setStack(newStack);
        setPendingStack(null);
        topProgress.setValue(1);
        bottomProgress.setValue(0);
        setAnimating(false);
      });
    });
  }, [animating, stack, topProgress, bottomProgress]);

  // 出栈：返回上一页（当前页右出，下方页左进）
  const goBack = useCallback(() => {
    if (animating || stack.length <= 1) return;
    setAnimating(true);

    const newStack = stack.slice(0, -1);
    setPendingStack(newStack);

    Animated.parallel([
      Animated.timing(topProgress, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(bottomProgress, {
        toValue: 1,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStack(newStack);
      setPendingStack(null);
      topProgress.setValue(1);
      bottomProgress.setValue(0);
      setAnimating(false);
    });
  }, [animating, stack, topProgress, bottomProgress]);

  // 替换：清空栈并跳转到新页面（用于登录成功）
  const replace = useCallback((screen: string) => {
    if (animating) return;
    setAnimating(true);

    const newStack = [screen];
    setPendingStack(newStack);

    Animated.parallel([
      Animated.timing(topProgress, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(bottomProgress, {
        toValue: 1,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStack(newStack);
      setPendingStack(null);
      topProgress.setValue(1);
      bottomProgress.setValue(0);
      setAnimating(false);
    });
  }, [animating, topProgress, bottomProgress]);

  // 退出登录：清空栈并回到登录页
  const logout = useCallback(() => {
    if (animating) return;
    setAnimating(true);

    const newStack = ['login'];
    setPendingStack(newStack);

    Animated.parallel([
      Animated.timing(topProgress, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(bottomProgress, {
        toValue: 1,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStack(newStack);
      setPendingStack(null);
      topProgress.setValue(1);
      bottomProgress.setValue(0);
      setAnimating(false);
    });
  }, [animating, topProgress, bottomProgress]);

  // ============ 计算动画位移 ============

  // 栈顶页面位移：1→0 表示从屏幕中间向左移出
  const topTranslateX = topProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH, 0],
  });

  // 下方页面位移：0→1 表示从屏幕右侧滑入中间
  const bottomTranslateX = bottomProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [SCREEN_WIDTH, 0],
  });

  // ============ 缓存 navigation 对象 ============
  const navigation = useMemo(() => ({
    navigate,
    goBack,
    replace,
    logout,
  }), [navigate, goBack, replace, logout]);

  // ============ 其他逻辑 ============

  const handleVersionCheck = useCallback((updateInfo: { screen: string; currentVersion: string; latestVersion: string; isUpdateAvailable: boolean }) => {
    console.log('[App] Version check found update:', updateInfo);
    setPendingUpdate(updateInfo);
    setCheckingUpdate(false);
  }, [setPendingUpdate, setCheckingUpdate]);

  useEffect(() => {
    setVersionCheckCallback(handleVersionCheck);
  }, [handleVersionCheck]);

  // 启动时检查是否有待导航的页面
  useEffect(() => {
    const checkPendingNavigation = async () => {
      try {
        const pendingScreen = await AsyncStorage.getItem(PENDING_NAVIGATION_KEY);
        if (pendingScreen) {
          console.log(`[App] Found pending navigation to: ${pendingScreen}`);
          await AsyncStorage.removeItem(PENDING_NAVIGATION_KEY);
          setTimeout(() => {
            navigate(pendingScreen);
          }, 500);
        }
      } catch (error) {
        console.error('[App] Error checking pending navigation:', error);
      }
    };
    checkPendingNavigation();
  }, [navigate]);

  const handleUpdateConfirm = useCallback(async () => {
    console.log('[App] User confirmed update, clearing cache and restarting...');
    const pending = useAppStore.getState().pendingUpdate;
    if (!pending) return;

    try {
      await ScriptManager.shared.invalidateScripts([pending.screen]);
      confirmBundleUpdate(pending.screen, pending.latestVersion);
      await AsyncStorage.setItem(PENDING_NAVIGATION_KEY, pending.screen);
      setPendingUpdate(null);
      RNRestart.restart();
    } catch (error) {
      console.error('[App] Failed to update module:', error);
      setPendingUpdate(null);
    }
  }, [setPendingUpdate]);

  const handleUpdateCancel = useCallback(() => {
    console.log('[App] User cancelled update');
    setPendingUpdate(null);
  }, []);

  // ============ 页面渲染 ============

  // 获取当前用于渲染的栈（动画期间使用 pendingStack）
  const renderStack = pendingStack || stack;
  console.log('[App] render, stack:', stack, 'pendingStack:', pendingStack, 'renderStack:', renderStack, 'animating:', animating);

  return (
    <View style={styles.container}>
      {renderStack.map((screenName, index) => {
        const config = SCREEN_CONFIG[screenName];
        if (!config) return null;

        const isTop = index === renderStack.length - 1;
        const isBottom = index === renderStack.length - 2 && renderStack.length > 1;

        // 只渲染栈顶和栈顶下方的页面，其他页面不渲染
        if (!isTop && !isBottom) return null;

        // 计算该页面的位移
        const translateX = isTop ? topTranslateX : bottomTranslateX;
        console.log('[App] rendering', screenName, 'isTop:', isTop, 'isBottom:', isBottom, 'index:', index);

        const ScreenComponent = config.chunk
          ? React.lazy(config.import!)
          : config.component!;

        const content = (
          <Suspense fallback={<ActivityIndicator size="large" style={styles.loading} />}>
            <ScreenComponent navigation={navigation} />
          </Suspense>
        );

        return (
          <Animated.View
            key={`${screenName}-${index}-${animating}`}
            style={[
              styles.screen,
              { transform: [{ translateX }] },
            ]}
          >
            {config.chunk ? (
              <ChunkErrorBoundary
                key={`${screenName}-${retryKey}`}
                onGoBack={goBack}
                onRetry={() => setRetryKey(prev => prev + 1)}
              >
                {content}
              </ChunkErrorBoundary>
            ) : (
              content
            )}
          </Animated.View>
        );
      })}
      <UpdateDialog onUpdate={handleUpdateConfirm} onCancel={handleUpdateCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  screen: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#f5f5f5',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
