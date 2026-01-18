// 环境区分（调试用）
export const isDev = process.env.NODE_ENV === 'development';

// 不同环境的接口地址
export const API_CONFIG = {
  dev: 'http://127.0.0.1:8888/api', // 使用127.0.0.1代替localhost，解决模拟器无法访问问题
  prod: 'https://api.qiju.example.com/api'
};

// 当前环境的接口地址
export const BASE_API = isDev ? API_CONFIG.dev : API_CONFIG.prod;
