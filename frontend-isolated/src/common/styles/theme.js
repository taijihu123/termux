// 主题配置
export const theme = {
  // 颜色
  colors: {
    // 主色调 - 柔和暖粉色
    primary: '#F8BBD0',
    primaryHover: '#F48FB1',
    primaryActive: '#F06292',
    primaryLight: '#FCE4EC',
    
    // 辅助色 - 薄荷绿/天蓝色
    secondary: '#B2DFDB',
    secondaryHover: '#80CBC4',
    secondaryLight: '#E0F2F1',
    
    // 背景色
    background: '#FAFAFA',
    backgroundSecondary: '#F5F5F5',
    backgroundTertiary: '#EEEEEE',
    
    // 文本色
    textPrimary: '#333333',
    textSecondary: '#666666',
    textTertiary: '#999999',
    
    // 边框色
    border: '#E0E0E0',
    borderLight: '#F0F0F0',
    
    // 功能色
    success: '#81C784',
    warning: '#FFD54F',
    error: '#E57373',
    info: '#64B5F6',
    
    // 特殊色
    favorite: '#F48FB1',
    favoriteHover: '#F06292',
    
    // 中性色
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent'
  },
  
  // 字体大小
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36
  },
  
  // 字重
  fontWeight: {
    thin: '100',
    extralight: '200',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900'
  },
  
  // 间距
  spacing: {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    9: 36,
    10: 40,
    12: 48,
    16: 64,
    20: 80,
    24: 96,
    32: 128
  },
  
  // 边框圆角
  borderRadius: {
    none: 0,
    sm: 4,
    base: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999
  },
  
  // 阴影
  shadow: {
    sm: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 1
      },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1
    },
    md: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2
      },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4
      },
      shadowOpacity: 0.12,
      shadowRadius: 12,
      elevation: 5
    }
  }
};