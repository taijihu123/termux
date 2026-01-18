import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../../contexts/UserContext';
import { theme } from '../../common/styles/theme';

// 导入现有组件
import Header from '../../common/components/Header';

// 导入页面组件
import RentHousePage from '../../pages/RentHousePage';
import HouseDetailScreen from '../../features/housing/components/HouseDetailScreen';
import CommunityPage from '../../pages/CommunityPage';
import ServicePage from '../../pages/ServicePage';
import MyPage from '../../pages/MyPage';
import KnowledgePage from '../../pages/KnowledgePage';
import SmartAgentPage from '../../pages/SmartAgentPage';
import LoginScreen from '../../features/auth/components/LoginScreen';
import RegisterScreen from '../../features/auth/components/RegisterScreen';
import ForgotPasswordScreen from '../../features/auth/components/ForgotPasswordScreen';
import EditUserInfoScreen from '../../features/auth/components/EditUserInfoScreen';
import StewardListScreen from '../../features/steward/components/StewardListScreen';
import StewardDetailScreen from '../../features/steward/components/StewardDetailScreen';
import OrderListScreen from '../../features/order/components/OrderListScreen';
import OrderDetailScreen from '../../features/order/components/OrderDetailScreen';
import LifeCoinScreen from '../../features/life-coin/components/LifeCoinScreen';
import AssistantScreen from '../../features/assistant/components/AssistantScreen';

// 导入预留模块的占位组件
const LandlordHomeScreen = () => <Header title="房东中心" />;
const ProfileScreen = () => <Header title="个人中心" />;
const ContractsScreen = () => <Header title="合同管理" />;

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// 租客端标签导航
const TenantTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="租房"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          // 根据路由匹配图标
          if (route.name === '租房') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === '服务') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === '社区') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === '知识') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === '我的') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primaryActive, // 选中颜色
        tabBarInactiveTintColor: theme.colors.textTertiary, // 未选中颜色
        tabBarShowLabel: true, // 显示文字
        tabBarStyle: {
          height: 60, // 导航栏高度
          paddingBottom: 10, // 底部内边距
          paddingTop: 5, // 顶部内边距
          backgroundColor: theme.colors.white,
          borderTopWidth: 1,
          borderTopColor: theme.colors.borderLight,
          ...theme.shadow.sm,
        },
        tabBarItemStyle: {
          flexDirection: 'column', // 强制每个导航项内的图标+文字垂直排列
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%', // 占满导航栏高度
        },
        headerStyle: {
          backgroundColor: theme.colors.white,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.borderLight,
        },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
      })}
    >
      <Tab.Screen 
        name="租房" 
        component={RentHousePage} 
        options={{ 
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="服务" 
        component={ServicePage} 
        options={{ 
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="社区" 
        component={CommunityPage} 
        options={{ 
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="知识" 
        component={KnowledgePage} 
        options={{ 
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="我的" 
        component={MyPage} 
        options={{ 
          headerShown: false
        }} 
      />
    </Tab.Navigator>
  );
};

// 房东端标签导航
const LandlordTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'LandlordHome') {
            iconName = focused ? 'business' : 'business-outline';
          } else if (route.name === 'Contracts') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.colors.background,
          borderTopColor: theme.colors.border,
        },
      })}
    >
      <Tab.Screen 
        name="LandlordHome" 
        component={LandlordHomeScreen} 
        options={{ 
          title: '房东中心',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="Contracts" 
        component={ContractsScreen} 
        options={{ 
          title: '合同管理',
          headerShown: false
        }} 
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          title: '我的',
          headerShown: false
        }} 
      />
    </Tab.Navigator>
  );
};

// 主导航器，初始显示租客端标签导航
const MainNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="TenantTabs"
    >
      {/* 登录相关屏幕 */}
      <Stack.Screen name="Login" component={LoginScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ gestureEnabled: false }} />
      
      {/* 登录成功后显示租客端的标签导航 */}
      <Stack.Screen name="TenantTabs" component={TenantTabNavigator} />
      <Stack.Screen name="HouseDetail" component={HouseDetailScreen} />
      <Stack.Screen name="StewardList" component={StewardListScreen} />
      <Stack.Screen name="StewardDetail" component={StewardDetailScreen} />
      <Stack.Screen name="OrderList" component={OrderListScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="EditUserInfo" component={EditUserInfoScreen} />
      <Stack.Screen name="LifeCoin" component={LifeCoinScreen} />
      <Stack.Screen name="Assistant" component={AssistantScreen} />
      <Stack.Screen name="SmartAgent" component={SmartAgentPage} />
      <Stack.Screen name="Knowledge" component={KnowledgePage} />
      <Stack.Screen name="ServiceDetail" component={ServicePage} />
      <Stack.Screen name="ContractList" component={ContractsScreen} />
      <Stack.Screen name="RentPayment" component={ContractsScreen} />
      <Stack.Screen name="RentApplications" component={ContractsScreen} />
      <Stack.Screen name="MyHouses" component={LandlordHomeScreen} />
      <Stack.Screen name="MyServices" component={ServicePage} />
      <Stack.Screen name="MySteward" component={StewardDetailScreen} />
      <Stack.Screen name="ServiceReviews" component={ServicePage} />
      <Stack.Screen name="AccountSecurity" component={EditUserInfoScreen} />
      <Stack.Screen name="Notifications" component={MyPage} />
      <Stack.Screen name="Settings" component={MyPage} />
      <Stack.Screen name="Favorites" component={MyPage} />
    </Stack.Navigator>
  );
};

export default MainNavigator;