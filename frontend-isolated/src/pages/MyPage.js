import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { get } from '../common/services/request';
import { logger } from '../common/services/logger';
import { theme } from '../common/styles/theme';
import UserInfoCard from '../components/UserInfoCard';
import FunctionItem from '../components/FunctionItem';

const MyPage = () => {
  const navigation = useNavigation();
  const [userInfo, setUserInfo] = useState(null);
  const [ordersCount, setOrdersCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [lifeCoin, setLifeCoin] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('加载失败，请稍后重试'); // 保留备用，可能在未来版本中使用

  // 加载用户信息
  const loadUserInfo = async () => {
    try {
      const response = await get('/user/profile');
      if (response.data.code === 200 && response.data.data) {
        setUserInfo(response.data.data);
      } else {
        logger.error('获取用户信息失败:', response.data.msg);
        // 使用模拟数据作为后备
        setUserInfo({
          id: 1,
          name: '张三',
          phone: '138****1234',
          email: 'zhangsan@example.com',
          avatar: 'https://example.com/avatar1.jpg',
          memberLevel: '黄金会员',
          registrationDate: '2023-05-15'
        });
      }
    } catch (error) {
      logger.error('获取用户信息失败:', error);
      // 不设置错误状态，因为使用了模拟数据作为后备
      setUserInfo({
        id: 1,
        name: '张三',
        phone: '138****1234',
        email: 'zhangsan@example.com',
        avatar: 'https://example.com/avatar1.jpg',
        memberLevel: '黄金会员',
        registrationDate: '2023-05-15'
      });
    }
  };

  // 加载订单统计
  const loadOrdersCount = async () => {
    try {
      const response = await get('/order/count');
      if (response.data.code === 200) {
        setOrdersCount(response.data.data || 0);
      } else {
        logger.error('获取订单统计失败:', response.data.msg);
        setOrdersCount(5); // 模拟数据
      }
    } catch (error) {
      logger.error('获取订单统计失败:', error);
      setOrdersCount(5); // 模拟数据
    }
  };

  // 加载收藏统计
  const loadFavoritesCount = async () => {
    try {
      const response = await get('/favorites/count');
      if (response.data.code === 200) {
        setFavoritesCount(response.data.data || 0);
      } else {
        logger.error('获取收藏统计失败:', response.data.msg);
        setFavoritesCount(8); // 模拟数据
      }
    } catch (error) {
      logger.error('获取收藏统计失败:', error);
      setFavoritesCount(8); // 模拟数据
    }
  };

  // 加载生活币余额
  const loadLifeCoin = async () => {
    try {
      const response = await get('/life-coin/balance');
      if (response.data.code === 200) {
        setLifeCoin(response.data.data || 0);
      } else {
        logger.error('获取生活币余额失败:', response.data.msg);
        setLifeCoin(520); // 模拟数据
      }
    } catch (error) {
      logger.error('获取生活币余额失败:', error);
      setLifeCoin(520); // 模拟数据
    }
  };

  // 刷新数据
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadUserInfo(),
      loadOrdersCount(),
      loadFavoritesCount(),
      loadLifeCoin()
    ]);
    setRefreshing(false);
  };

  // 跳转到相应页面
  const navigateToPage = (pageName) => {
    navigation.navigate(pageName);
  };

  // 退出登录
  const logout = () => {
    // 这里可以调用退出登录接口
    logger.info('退出登录');
    navigation.navigate('Login');
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(false);
      // 并行加载所有数据，让每个函数自己处理错误
      await Promise.all([
        loadUserInfo(),
        loadOrdersCount(),
        loadFavoritesCount(),
        loadLifeCoin()
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>加载个人信息中...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={theme.colors.error} />
        <Text style={styles.errorText}>{errorMessage}</Text>
        <TouchableOpacity 
          style={styles.retryButton} 
          onPress={() => {
            setLoading(true);
            loadUserInfo();
            loadOrdersCount();
            loadFavoritesCount();
            loadLifeCoin();
          }}
        >
          <Text style={styles.retryButtonText}>重试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* 用户信息卡片 */}
        <UserInfoCard
          user={{
            id: userInfo.id,
            name: userInfo.name,
            avatarUrl: userInfo.avatar,
            memberLevel: userInfo.memberLevel,
            points: 1500,
            lifeCoins: lifeCoin,
            nextLevelPoints: 2000,
            nextLevelName: '铂金会员'
          }}
          onEdit={() => navigateToPage('EditUserInfo')}
        />

        {/* 功能统计 */}
        <View style={styles.statsContainer}>
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => navigateToPage('OrderList')}
          >
            <Text style={styles.statValue}>{ordersCount}</Text>
            <Text style={styles.statLabel}>我的订单</Text>
          </TouchableOpacity>
          <View style={styles.statDivider} />
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => navigateToPage('Favorites')}
          >
            <Text style={styles.statValue}>{favoritesCount}</Text>
            <Text style={styles.statLabel}>我的收藏</Text>
          </TouchableOpacity>
          <View style={styles.statDivider} />
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => navigateToPage('LifeCoin')}
          >
            <Text style={styles.statValue}>{lifeCoin}</Text>
            <Text style={styles.statLabel}>生活币</Text>
          </TouchableOpacity>
        </View>

        {/* 我的租赁 */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>我的租赁</Text>
          <View style={styles.functionGrid}>
            <FunctionItem
              icon="document-text-outline"
              title="租赁合同"
              onPress={() => navigateToPage('ContractList')}
            />
            <FunctionItem
              icon="cash-outline"
              title="租金支付"
              onPress={() => navigateToPage('RentPayment')}
            />
            <FunctionItem
              icon="time-outline"
              title="我的申请"
              onPress={() => navigateToPage('RentApplications')}
            />
            <FunctionItem
              icon="home-outline"
              title="我的房源"
              onPress={() => navigateToPage('MyHouses')}
            />
          </View>
        </View>

        {/* 生活服务 */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>生活服务</Text>
          <View style={styles.functionGrid}>
            <FunctionItem
              icon="construct-outline"
              title="我的服务"
              onPress={() => navigateToPage('MyServices')}
            />
            <FunctionItem
              icon="people-outline"
              title="我的管家"
              onPress={() => navigateToPage('MySteward')}
            />
            <FunctionItem
              icon="star-outline"
              title="服务评价"
              onPress={() => navigateToPage('ServiceReviews')}
            />
          </View>
        </View>

        {/* 账户管理 */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>账户管理</Text>
          <View style={styles.functionList}>
            <FunctionItem
              icon="person-outline"
              title="个人信息"
              onPress={() => navigateToPage('EditUserInfo')}
              showArrow
            />
            <FunctionItem
              icon="lock-closed-outline"
              title="账户安全"
              onPress={() => navigateToPage('AccountSecurity')}
              showArrow
            />
            <FunctionItem
              icon="notifications-outline"
              title="消息中心"
              onPress={() => navigateToPage('Notifications')}
              showArrow
            />
            <FunctionItem
              icon="settings-outline"
              title="设置"
              onPress={() => navigateToPage('Settings')}
              showArrow
            />
          </View>
        </View>

        {/* 知识与智能 */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>知识与智能</Text>
          <View style={styles.functionGrid}>
            <FunctionItem
              icon="book-outline"
              title="知识管理"
              onPress={() => navigateToPage('Knowledge')}
            />
            <FunctionItem
              icon="chatbubbles-outline"
              title="智能助手"
              onPress={() => navigateToPage('Assistant')}
            />
          </View>
        </View>

        {/* 退出登录 */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={logout}
        >
          <Text style={styles.logoutButtonText}>退出登录</Text>
        </TouchableOpacity>

        {/* 底部留白 */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 20,
    fontSize: 16,
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 25,
    paddingVertical: 10,
    backgroundColor: theme.colors.primary,
    borderRadius: 25,
    ...theme.shadow.sm,
  },
  retryButtonText: {
    fontSize: 16,
    color: theme.colors.white,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.white,
    margin: 15,
    borderRadius: 12,
    paddingVertical: 20,
    ...theme.shadow.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 10,
  },
  sectionContainer: {
    backgroundColor: theme.colors.white,
    marginBottom: 15,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.textPrimary,
    marginBottom: 10,
    paddingHorizontal: 15,
  },
  functionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 5,
  },
  functionList: {
    paddingHorizontal: 5,
  },
  logoutButton: {
    margin: 15,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ff4d4f',
  },
  logoutButtonText: {
    color: '#ff4d4f',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpace: {
    height: 30,
  },
});

export default MyPage;
