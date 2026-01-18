import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, TextInput, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getCommunityPosts, publishCommunityPost, togglePostLike, commentOnPost } from '../common/services/communityApi';
import { logger } from '../common/services/logger';
import { theme } from '../common/styles/theme';
import PostInput from '../components/PostInput';

const CommunityPage = () => {
  const navigation = useNavigation();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('加载失败，请稍后重试');

  // 加载社区帖子
  const loadPosts = async () => {
    try {
      setLoading(true);
      setError(false);
      const response = await getCommunityPosts();
      if (response.code === 200) {
        const postsData = Array.isArray(response.data) ? response.data : [];
        setPosts(postsData);
      } else {
        logger.error('获取社区帖子失败:', response.msg);
        setPosts([]);
      }
    } catch (error) {
      logger.error('获取社区帖子失败:', error);
      setError(true);
      setErrorMessage(error.message || '加载失败，请稍后重试');
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 刷新数据
  const onRefresh = () => {
    setRefreshing(true);
    loadPosts();
  };

  // 发布新帖子
  const publishPost = async (content) => {
    try {
      const response = await publishCommunityPost({ content });
      if (response.code === 200) {
        // 重新加载帖子列表
        loadPosts();
        return true;
      } else {
        logger.error('发布帖子失败:', response.msg);
        return false;
      }
    } catch (error) {
      logger.error('发布帖子失败:', error);
      return false;
    }
  };

  // 点赞/取消点赞
  const toggleLike = async (postId) => {
    try {
      const post = Array.isArray(posts) && posts.find(p => p.id === postId);
      if (post) {
        const response = await togglePostLike(postId);
        if (response.code === 200) {
          // 更新本地状态
          setPosts(prev => {
            const prevPosts = Array.isArray(prev) ? prev : [];
            return prevPosts.map(p => 
              p.id === postId ? {
                ...p,
                likes: post.isLiked ? (p.likes || 0) - 1 : (p.likes || 0) + 1,
                isLiked: !post.isLiked
              } : p
            );
          });
        } else {
          logger.error('点赞操作失败:', response.msg);
        }
      }
    } catch (error) {
      logger.error('点赞操作失败:', error);
    }
  };

  // 提交评论
  const submitComment = async (postId, content) => {
    try {
      const response = await commentOnPost(postId, { content });
      if (response.code === 200) {
        // 重新加载帖子列表
        loadPosts();
        setCommentInput('');
        setReplyingTo(null);
        return true;
      } else {
        logger.error('提交评论失败:', response.msg);
        return false;
      }
    } catch (error) {
      logger.error('提交评论失败:', error);
      return false;
    }
  };

  // 渲染帖子项
  const renderPost = ({ item }) => (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.userName.charAt(0)}</Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.postTime}>{item.createdAt}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <Ionicons name="ellipsis-horizontal-outline" size={20} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.postContent}>{item.content}</Text>
      
      <View style={styles.postActions}>
        <TouchableOpacity 
          style={[styles.actionButton, item.isLiked && styles.actionButtonActive]}
          onPress={() => toggleLike(item.id)}
        >
          <Ionicons 
            name={item.isLiked ? 'heart' : 'heart-outline'} 
            size={20} 
            color={item.isLiked ? '#ff4d4f' : theme.colors.textSecondary} 
          />
          <Text style={[styles.actionText, item.isLiked && styles.actionTextActive]}>{item.likes}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => setReplyingTo(replyingTo === item.id ? null : item.id)}
        >
          <Ionicons name="chatbubble-outline" size={20} color={theme.colors.textSecondary} />
          <Text style={styles.actionText}>{item.comments.length}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share-outline" size={20} color={theme.colors.textSecondary} />
          <Text style={styles.actionText}>分享</Text>
        </TouchableOpacity>
      </View>
      
      {/* 评论列表 */}
      {Array.isArray(item.comments) && item.comments.length > 0 && (
        <View style={styles.commentsContainer}>
          {item.comments.map(comment => (
            <View key={comment.id} style={styles.comment}>
              <View style={styles.commentAvatar}>
                <Text style={styles.avatarText}>{comment.userName.charAt(0)}</Text>
              </View>
              <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                  <Text style={styles.commentUser}>{comment.userName}</Text>
                  <Text style={styles.commentTime}>{comment.createdAt}</Text>
                </View>
                <Text style={styles.commentText}>{comment.content}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
      
      {/* 评论输入框 */}
      {replyingTo === item.id && (
        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder="写下你的评论..."
            value={commentInput}
            onChangeText={setCommentInput}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendButton, !commentInput.trim() && styles.sendButtonDisabled]}
            onPress={() => commentInput.trim() && submitComment(item.id, commentInput)}
            disabled={!commentInput.trim()}
          >
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  useEffect(() => {
    loadPosts();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>加载社区数据中...</Text>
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
            loadPosts();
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
        <Text style={styles.headerTitle}>社区交流</Text>
        <Text style={styles.headerSubtitle}>邻里互助，共同生活</Text>
      </View>

      {/* 发布帖子输入框 */}
      <PostInput
        placeholder="分享你的想法..."
        onPublish={publishPost}
      />

      {/* 帖子列表 */}
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.postsList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubble-outline" size={64} color={theme.colors.textSecondary} />
            <Text style={styles.emptyText}>暂无帖子，快来发布第一条吧！</Text>
          </View>
        }
      />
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
  postsList: {
    padding: 18,
  },
  postContainer: {
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 18,
    ...theme.shadow.md,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: theme.colors.white,
    fontSize: 20,
    fontWeight: '600',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  postTime: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  moreButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: theme.colors.backgroundSecondary,
  },
  postContent: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    lineHeight: 24,
    marginBottom: 18,
  },
  postActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    paddingTop: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: theme.colors.backgroundSecondary,
  },
  actionButtonActive: {
    backgroundColor: theme.colors.primaryLight,
  },
  actionText: {
    marginLeft: 8,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  actionTextActive: {
    color: theme.colors.favorite,
  },
  commentsContainer: {
    marginTop: 18,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  comment: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 5,
  },
  commentContent: {
    flex: 1,
    backgroundColor: theme.colors.backgroundSecondary,
    borderRadius: 12,
    padding: 14,
    ...theme.shadow.sm,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  commentUser: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  commentTime: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  commentText: {
    fontSize: 14,
    color: theme.colors.textPrimary,
    lineHeight: 20,
  },
  commentInputContainer: {
    flexDirection: 'row',
    marginTop: 18,
    alignItems: 'flex-end',
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    borderRadius: 24,
    padding: 12,
    paddingRight: 50,
    backgroundColor: theme.colors.white,
    maxHeight: 120,
    fontSize: 14,
    ...theme.shadow.sm,
  },
  sendButton: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.sm,
  },
  sendButtonDisabled: {
    backgroundColor: theme.colors.textSecondary,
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

export default CommunityPage;
