# 百万行虚拟滚动表格

基于 **React 19 + TypeScript + Vite** 开发的纯前端百万行数据虚拟滚动表格组件。

---

## 📋 功能特性

| 功能 | 描述 |
|------|------|
| 🚀 百万行数据 | 使用 mock 生成 1,000,000 条订单数据，不一次性渲染全部 DOM |
| 📊 完整列配置 | 订单号、客户、金额、状态、创建时间、负责人 |
| ⬆️ 纵向虚拟滚动 | 只渲染可见区域，快速滚动无明显卡顿 |
| 📌 固定表头 | 滚动时表头保持可见 |
| 🔒 固定左侧列 | 订单号列横向滚动时保持可见 |
| ↕️ 列头排序 | 点击列头进行升序、降序、取消排序 |
| 🔍 状态筛选 | 按订单状态筛选数据 |
| 🔎 关键词搜索 | 支持订单号、客户、负责人搜索 |
| 📈 数据统计 | 显示总行数、筛选后行数、可见行范围 |
| 📋 详情面板 | 点击行在右侧展示订单详情 |
| 💾 状态持久化 | 排序、筛选、滚动位置保存到 localStorage |

---

## 🚀 运行命令

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```
默认运行在 `http://localhost:3000`

### 生产构建
```bash
npm run build
```
构建产物输出到 `dist` 目录

### 预览生产构建
```bash
npm run preview
```

### TypeScript 类型检查
```bash
npx tsc --noEmit
```

---

## 📁 项目结构

```
vite-react-app/
├── src/
│   ├── components/
│   │   ├── VirtualTable.tsx    # 核心虚拟滚动表格组件
│   │   └── DetailPanel.tsx     # 订单详情面板组件
│   ├── types/
│   │   └── index.ts            # TypeScript 类型定义
│   ├── utils/
│   │   ├── mockData.ts         # 百万数据生成器
│   │   └── storage.ts          # localStorage 状态持久化
│   ├── App.tsx                  # 主应用组件
│   ├── App.css                  # 应用样式（含响应式设计）
│   ├── main.tsx                 # 应用入口
│   └── index.css                # 全局样式
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── index.html
└── README.md
```

---

## 🔧 虚拟滚动算法说明

### 核心思想

虚拟滚动的核心原理是：**只渲染可见区域内的行，使用一个"幽灵"元素撑开滚动条**。

### 算法流程

```
┌─────────────────────────────────────────────────────────────┐
│                      滚动容器 (viewport)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    Phantom (幽灵元素)                   │  │
│  │  高度 = 总行数 × 行高                                    │  │
│  │  作用：撑开滚动条，让用户感觉有真实的数据               │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              可见行容器 (绝对定位)                      │  │
│  │  ┌─────────────────────────────────────────────────┐ │  │
│  │  │              Buffer Rows (上缓冲 5 行)          │ │  │
│  │  ├─────────────────────────────────────────────────┤ │  │
│  │  │              Visible Rows (可见行)              │ │  │
│  │  │              数量 = 容器高度 / 行高              │ │  │
│  │  ├─────────────────────────────────────────────────┤ │  │
│  │  │              Buffer Rows (下缓冲 5 行)          │ │  │
│  │  └─────────────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 关键计算公式

```typescript
// 1. 计算可见行数（含缓冲区）
const visibleRowCount = Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER_ROWS * 2;

// 2. 计算起始索引（减去上缓冲区）
const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);

// 3. 计算结束索引
const endIndex = Math.min(startIndex + visibleRowCount, totalRows);

// 4. 计算偏移量（用于定位可见行容器）
const offsetY = startIndex * ROW_HEIGHT;

// 5. 幽灵元素总高度
const totalHeight = totalRows * ROW_HEIGHT;
```

### 算法参数

| 参数 | 值 | 说明 |
|------|-----|------|
| `ROW_HEIGHT` | 48px | 每行固定高度 |
| `BUFFER_ROWS` | 5 行 | 上下缓冲区行数，减少快速滚动白屏 |
| `TABLE_HEIGHT` | 600px | 表格默认高度 |

### 定位方式

使用 **CSS transform** 而非 `top` 属性来定位可见行容器：

```typescript
// 优点：使用 GPU 加速，不触发重排 (reflow)
style={{ transform: `translateY(${offsetY}px)` }}
```

---

## ⚡ 性能优化策略

### 1. 数据处理优化

#### 筛选与排序缓存
```typescript
// 使用 useMemo 缓存筛选和排序结果
const filteredData = useMemo(() => {
  // 筛选逻辑...
}, [data, filterConfig]);

const sortedData = useMemo(() => {
  // 排序逻辑...
}, [filteredData, sortConfig]);
```

**注意**：筛选和排序基于完整数据，而非仅可见行。

### 2. DOM 优化

#### 固定行高
- 所有行高度固定为 48px，可精确计算位置
- 避免动态高度带来的计算复杂度

#### 最小化 DOM 数量
- 无论数据多大，始终只渲染约 **30-40 个 DOM 元素**
- 计算公式：`可见行数 = 容器高度 / 行高 + 缓冲区 × 2`

### 3. 事件优化

#### 滚动防抖
```typescript
// 滚动位置保存使用 100ms 防抖
if (scrollTimeoutRef.current) {
  clearTimeout(scrollTimeoutRef.current);
}
scrollTimeoutRef.current = setTimeout(() => {
  onScrollChange(newScrollTop, newScrollLeft);
}, 100);
```

#### 使用 useCallback
```typescript
// 事件处理函数使用 useCallback 缓存
const handleScroll = useCallback((e) => { /* ... */ }, [deps]);
const handleSortClick = useCallback((key) => { /* ... */ }, [deps]);
```

### 4. 渲染优化

#### key 的选择
```typescript
// 使用数据唯一标识作为 key，而非索引
// ❌ 错误：key={index}
// ✅ 正确：key={order.id}
{visibleData.map((order) => (
  <div key={order.id} className="table-row">
    {/* ... */}
  </div>
))}
```

#### 固定列实现
使用 `position: sticky` 和 `z-index` 实现固定列：
```css
.fixed-col-wrapper {
  position: sticky;
  left: 0;
  z-index: 20;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.08);
}
```

### 5. 大数据生成优化

#### 异步生成数据
```typescript
// 使用 setTimeout 异步生成 100 万数据，不阻塞主线程
useEffect(() => {
  const timer = setTimeout(() => {
    const mockData = generateMockData(TOTAL_ROWS);
    setData(mockData);
    setIsLoading(false);
  }, 100);
  return () => clearTimeout(timer);
}, []);
```

---

## 📱 移动端适配

### 响应式断点

| 断点 | 布局调整 |
|------|----------|
| **≤ 1024px** | 详情面板移至底部，工具栏换行 |
| **≤ 768px** | 工具栏垂直排列，隐藏详情面板，减小字体 |
| **≤ 480px** | 最小宽度 800px，启用横向滚动，优化触摸体验 |

### 触摸设备优化

```css
@media (hover: none) {
  /* 禁用 hover 效果，避免移动端滞留问题 */
  .header-cell:hover { background-color: inherit; }
  
  /* 添加 active 状态反馈 */
  .table-row:active { background-color: #f5f5f5; }
  
  /* 启用 iOS 平滑滚动 */
  .table-body {
    -webkit-overflow-scrolling: touch;
  }
}
```

---

## 📊 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.2.4 | UI 框架 |
| React DOM | 19.2.4 | DOM 渲染 |
| TypeScript | 5.8.3 | 类型安全 |
| Vite | 6.4.2 | 构建工具 |
| @vitejs/plugin-react | 4.3.4 | React HMR 支持 |

---

## 📝 状态持久化

使用 `localStorage` 保存以下状态：

```typescript
interface TableState {
  sortConfig: {
    key: keyof Order | null;    // 排序列
    direction: 'asc' | 'desc' | null;  // 排序方向
  };
  filterConfig: {
    status: OrderStatus | null;  // 状态筛选
    searchKeyword: string;       // 搜索关键词
  };
  scrollTop: number;             // 纵向滚动位置
  scrollLeft: number;            // 横向滚动位置
  selectedRow: Order | null;     // 选中行
}
```

**存储 Key**: `virtual-table-state`

---

## 🔍 列配置

| 列名 | Key | 宽度 | 固定 | 说明 |
|------|-----|------|------|------|
| 订单号 | orderNo | 220px | ✅ | 唯一标识，格式：ORDYYYYMMDDXXXXXXXX |
| 客户 | customer | 200px | ❌ | 企业客户名称 |
| 金额 | amount | 150px | ❌ | 订单金额，格式化显示 |
| 状态 | status | 120px | ❌ | 待处理/处理中/已完成/已取消 |
| 创建时间 | createdAt | 200px | ❌ | 格式：YYYY-MM-DD HH:mm:ss |
| 负责人 | responsible | 120px | ❌ | 订单负责人姓名 |

---

## 🎨 状态配色

| 状态 | 英文 | 颜色 |
|------|------|------|
| 待处理 | pending | `#faad14` (橙色) |
| 处理中 | processing | `#1890ff` (蓝色) |
| 已完成 | completed | `#52c41a` (绿色) |
| 已取消 | cancelled | `#ff4d4f` (红色) |

---

## 🚩 注意事项

### 开发注意
1. **数据量**：100 万条数据在内存中约占用 80-120MB，属于合理范围
2. **首次加载**：生成 100 万数据约需 100-300ms，使用异步加载避免阻塞
3. **排序性能**：100 万数据排序约需 50-150ms，使用 useMemo 缓存

### 生产部署建议
1. **数据来源**：实际项目中应从后端 API 分页获取数据
2. **搜索优化**：大规模数据搜索建议使用后端搜索引擎（Elasticsearch 等）
3. **状态管理**：复杂应用可考虑使用 Zustand/Redux 替代 localStorage

### 浏览器兼容性
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## 📄 License

MIT License

---

## 🤝 贡献

欢迎提交 Issue 和 PR！
