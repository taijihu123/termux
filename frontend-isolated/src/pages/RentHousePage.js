import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { get } from '../common/services/request';
import { logger } from '../common/services/logger';
import { theme } from '../common/styles/theme';
import HouseCard from '../components/HouseCard';
import SearchBar from '../components/SearchBar';
import TagFilter from '../components/TagFilter';

const RentHousePage = () => {
  const navigation = useNavigation();
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState([]);
  const [filteredHouses, setFilteredHouses] = useState([]);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('加载失败，请稍后重试');

  // 加载房源数据
  const loadHouses = async () => {
    try {
      setLoading(true);
      setError(false);
      const response = await get('/rent/houses');
      if (response.data.code === 200) {
        const housesData = Array.isArray(response.data.data) ? response.data.data : [];
        // 将后端返回的数据转换为HouseCard组件期望的格式
        const formattedHouses = housesData.map(house => ({
          ...house,
          title: house.name, // 后端是name，前端期望title
          price: house.rent, // 后端是rent，前端期望price
          imgUrl: house.imageUrl, // 后端是imageUrl，前端期望imgUrl
          // 将tags从JSON字符串转换为数组
          tags: Array.isArray(house.tags) ? house.tags : 
                typeof house.tags === 'string' ? JSON.parse(house.tags) : []
        }));
        console.log('获取到的房源数据:', formattedHouses);
        setHouses(formattedHouses);
        setFilteredHouses(formattedHouses);
      } else {
        logger.error('获取房源失败:', response.data.msg);
      }
    } catch (error) {
      logger.error('获取房源失败:', error);
      // 设置错误状态
      setError(true);
      setErrorMessage(error.message || '加载失败，请稍后重试');
      
      // 使用模拟数据作为后备
      const mockHouses = [
        {
          id: 1,
          title: '精装修两居室',
          area: '85㎡',
          price: 3500,
          address: '北京市朝阳区建国路88号',
          description: '南北通透，采光好，家具齐全，交通便利',
          tags: ['地铁附近', '拎包入住', '近商场'],
          images: ['/static/images/house1.jpg']
        },
        {
          id: 2,
          title: '温馨一居室',
          area: '55㎡',
          price: 2800,
          address: '上海市浦东新区陆家嘴环路168号',
          description: '高层景观房，视野开阔，周边配套完善',
          tags: ['高层', '景观房', '配套完善'],
          images: ['/static/images/house2.jpg']
        }
      ];
      setHouses(mockHouses);
      setFilteredHouses(mockHouses);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 刷新数据
  const onRefresh = () => {
    setRefreshing(true);
    loadHouses();
  };

  // 搜索和筛选房源
  const applyFilters = () => {
    let result = houses || [];

    // 应用搜索查询
    if (searchQuery.trim() && result.length > 0) {
      const query = searchQuery.toLowerCase();
      result = result.filter(house => 
        house && house.title && house.title.toLowerCase().includes(query) ||
        house && house.address && house.address.toLowerCase().includes(query) ||
        house && house.description && house.description.toLowerCase().includes(query)
      );
    }

    // 应用标签筛选
    if (filters.length > 0 && result.length > 0) {
      result = result.filter(house => 
        house && house.tags && Array.isArray(house.tags) &&
        filters.every(filter => house.tags.includes(filter))
      );
    }

    setFilteredHouses(result);
  };

  // 处理搜索查询变化
  const handleSearchChange = (query) => {
    setSearchQuery(query);
  };

  // 处理搜索提交
  const handleSearchSubmit = () => {
    applyFilters();
  };

  // 处理标签选择
  const handleTagSelect = (tag) => {
    setFilters(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      } else {
        return [...prev, tag];
      }
    });
  };

  // 清除所有筛选
  const clearFilters = () => {
    setSearchQuery('');
    setFilters([]);
    setFilteredHouses(houses);
  };

  // 渲染房源项
  const renderHouse = ({ item }) => (
    <HouseCard
      house={item}
      onPress={() => navigation.navigate('HouseDetail', { houseId: item.id })}
    />
  );

  // 获取所有可用标签
  const getAllTags = () => {
    const tags = new Set();
    if (houses && houses.length > 0) {
      houses.forEach(house => {
        if (house.tags && Array.isArray(house.tags)) {
          house.tags.forEach(tag => tags.add(tag));
        }
      });
    }
    return Array.from(tags);
  };

  useEffect(() => {
    loadHouses();
  }, []);

  // 当筛选条件变化时重新筛选
  useEffect(() => {
    applyFilters();
  }, [filters]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>加载房源数据中...</Text>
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
            loadHouses();
          }}
        >
          <Text style={styles.retryButtonText}>重试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>找房子</Text>
        <Text style={styles.headerSubtitle}>找到您理想的家</Text>
      </View>

      <SearchBar
        placeholder="搜索房源..."
        value={searchQuery}
        onChangeText={handleSearchChange}
        onSubmitEditing={handleSearchSubmit}
      />

      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>筛选条件</Text>
        <TagFilter
          tags={getAllTags()}
          selectedTags={filters}
          onTagPress={handleTagSelect}
        />
        {filters.length > 0 && (
          <TouchableOpacity style={styles.clearFilterButton} onPress={clearFilters}>
            <Text style={styles.clearFilterText}>清除筛选</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.houseList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {filteredHouses.length > 0 ? (
          filteredHouses.map(item => (
            <View key={item.id.toString()}>
              <HouseCard
                house={item}
                onPress={() => navigation.navigate('HouseDetail', { houseId: item.id })}
              />
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="home-outline" size={64} color={theme.colors.textSecondary} />
            <Text style={styles.emptyText}>暂无符合条件的房源</Text>
          </View>
        )}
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
  header: {
    padding: 24,
    backgroundColor: theme.colors.white,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  filterSection: {
    padding: 18,
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  clearFilterButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  clearFilterText: {
    color: theme.colors.primaryActive,
    fontSize: 14,
    fontWeight: '500',
  },
  houseList: {
    padding: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 120,
  },
  emptyText: {
    marginTop: 24,
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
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
});

export default RentHousePage;
