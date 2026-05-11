import { Order, OrderStatus } from '../types';

const STATUS_OPTIONS: OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled'];

const CUSTOMER_NAMES = [
  '阿里巴巴集团', '腾讯科技', '百度在线', '京东集团', '美团点评',
  '字节跳动', '小米科技', '华为技术', '网易公司', '滴滴出行',
  '拼多多', '快手科技', '哔哩哔哩', '携程旅行', '58同城',
  '新浪集团', '搜狐公司', '360科技', '唯品会', '京东商城'
];

const RESPONSIBLE_NAMES = [
  '张伟', '王芳', '李娜', '刘洋', '陈明',
  '杨丽', '赵强', '黄敏', '周杰', '吴磊',
  '徐静', '孙涛', '马超', '朱婷', '胡歌'
];

function generateOrderNo(id: number): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const sequence = String(id).padStart(8, '0');
  return `ORD${year}${month}${day}${sequence}`;
}

function generateRandomDate(): string {
  const start = new Date(2023, 0, 1);
  const end = new Date();
  const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  const year = randomDate.getFullYear();
  const month = String(randomDate.getMonth() + 1).padStart(2, '0');
  const day = String(randomDate.getDate()).padStart(2, '0');
  const hours = String(randomDate.getHours()).padStart(2, '0');
  const minutes = String(randomDate.getMinutes()).padStart(2, '0');
  const seconds = String(randomDate.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export function generateMockData(count: number): Order[] {
  const orders: Order[] = [];
  
  for (let i = 0; i < count; i++) {
    const order: Order = {
      id: i,
      orderNo: generateOrderNo(i),
      customer: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
      amount: Math.floor(Math.random() * 1000000) / 100,
      status: STATUS_OPTIONS[Math.floor(Math.random() * STATUS_OPTIONS.length)],
      createdAt: generateRandomDate(),
      responsible: RESPONSIBLE_NAMES[Math.floor(Math.random() * RESPONSIBLE_NAMES.length)]
    };
    orders.push(order);
  }
  
  return orders;
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  completed: '已完成',
  cancelled: '已取消'
};

export const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: '#faad14',
  processing: '#1890ff',
  completed: '#52c41a',
  cancelled: '#ff4d4f'
};
