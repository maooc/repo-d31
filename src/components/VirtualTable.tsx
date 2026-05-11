import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Order, SortConfig, FilterConfig } from '../types';
import { STATUS_LABELS, STATUS_COLORS } from '../utils/mockData';

interface VirtualTableProps {
  data: Order[];
  sortConfig: SortConfig;
  filterConfig: FilterConfig;
  initialScrollTop: number;
  initialScrollLeft: number;
  onSortChange: (config: SortConfig) => void;
  onFilterChange: (config: FilterConfig) => void;
  onScrollChange: (scrollTop: number, scrollLeft: number) => void;
  onRowSelect: (row: Order | null) => void;
  selectedRow: Order | null;
}

const ROW_HEIGHT = 48;
const BUFFER_ROWS = 5;
const TABLE_HEIGHT = 600;

const COLUMNS = [
  { key: 'orderNo' as const, title: '订单号', width: 220, fixed: true },
  { key: 'customer' as const, title: '客户', width: 200, fixed: false },
  { key: 'amount' as const, title: '金额', width: 150, fixed: false },
  { key: 'status' as const, title: '状态', width: 120, fixed: false },
  { key: 'createdAt' as const, title: '创建时间', width: 200, fixed: false },
  { key: 'responsible' as const, title: '负责人', width: 120, fixed: false },
];

const TABLE_WIDTH = COLUMNS.reduce((sum, col) => sum + col.width, 0);
const FIXED_COL_WIDTH = COLUMNS.find(c => c.fixed)?.width || 0;

export function VirtualTable({
  data,
  sortConfig,
  filterConfig,
  initialScrollTop,
  initialScrollLeft,
  onSortChange,
  onFilterChange,
  onScrollChange,
  onRowSelect,
  selectedRow,
}: VirtualTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const headerFixedRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(initialScrollTop);
  const [scrollLeft, setScrollLeft] = useState(initialScrollLeft);
  const [containerHeight, setContainerHeight] = useState(TABLE_HEIGHT);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filteredData = useMemo(() => {
    let result = data;

    if (filterConfig.status) {
      result = result.filter(item => item.status === filterConfig.status);
    }

    if (filterConfig.searchKeyword) {
      const keyword = filterConfig.searchKeyword.toLowerCase();
      result = result.filter(item =>
        item.orderNo.toLowerCase().includes(keyword) ||
        item.customer.toLowerCase().includes(keyword) ||
        item.responsible.toLowerCase().includes(keyword)
      );
    }

    return result;
  }, [data, filterConfig]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) {
      return filteredData;
    }

    const sorted = [...filteredData].sort((a, b) => {
      const aVal = a[sortConfig.key!];
      const bVal = b[sortConfig.key!];

      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }

      const aStr = String(aVal);
      const bStr = String(bVal);
      return sortConfig.direction === 'asc' 
        ? aStr.localeCompare(bStr, 'zh-CN')
        : bStr.localeCompare(aStr, 'zh-CN');
    });

    return sorted;
  }, [filteredData, sortConfig]);

  const { visibleStartIndex, visibleEndIndex, visibleData, offsetY } = useMemo(() => {
    const visibleRowCount = Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER_ROWS * 2;
    const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);
    const endIndex = Math.min(startIndex + visibleRowCount, sortedData.length);
    const visibleData = sortedData.slice(startIndex, endIndex);
    const offsetY = startIndex * ROW_HEIGHT;

    return {
      visibleStartIndex: startIndex,
      visibleEndIndex: endIndex,
      visibleData,
      offsetY,
    };
  }, [sortedData, scrollTop, containerHeight]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = initialScrollTop;
      containerRef.current.scrollLeft = initialScrollLeft;
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        setContainerHeight(entry.contentRect.height);
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const newScrollTop = target.scrollTop;
    const newScrollLeft = target.scrollLeft;

    setScrollTop(newScrollTop);
    setScrollLeft(newScrollLeft);

    if (headerRef.current) {
      headerRef.current.scrollLeft = newScrollLeft;
    }

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      onScrollChange(newScrollTop, newScrollLeft);
    }, 100);
  }, [onScrollChange]);

  const handleSortClick = useCallback((key: keyof Order) => {
    let newDirection: 'asc' | 'desc' | null;
    
    if (sortConfig.key !== key) {
      newDirection = 'asc';
    } else if (sortConfig.direction === 'asc') {
      newDirection = 'desc';
    } else if (sortConfig.direction === 'desc') {
      newDirection = null;
    } else {
      newDirection = 'asc';
    }

    onSortChange({
      key: newDirection ? key : null,
      direction: newDirection,
    });
  }, [sortConfig, onSortChange]);

  const renderSortIcon = (key: keyof Order) => {
    if (sortConfig.key !== key) {
      return <span className="sort-icon">⇅</span>;
    }
    if (sortConfig.direction === 'asc') {
      return <span className="sort-icon active">↑</span>;
    }
    if (sortConfig.direction === 'desc') {
      return <span className="sort-icon active">↓</span>;
    }
    return <span className="sort-icon">⇅</span>;
  };

  const renderCell = (order: Order, key: keyof Order) => {
    switch (key) {
      case 'amount':
        return `¥${order.amount.toFixed(2)}`;
      case 'status':
        return (
          <span 
            className="status-badge"
            style={{ 
              backgroundColor: `${STATUS_COLORS[order.status]}20`,
              color: STATUS_COLORS[order.status]
            }}
          >
            {STATUS_LABELS[order.status]}
          </span>
        );
      default:
        return order[key];
    }
  };

  const totalHeight = sortedData.length * ROW_HEIGHT;

  return (
    <div className="virtual-table-wrapper">
      <div className="table-toolbar">
        <div className="filter-section">
          <label>状态筛选：</label>
          <select
            value={filterConfig.status || ''}
            onChange={(e) => onFilterChange({
              ...filterConfig,
              status: (e.target.value as Order['status']) || null
            })}
            className="filter-select"
          >
            <option value="">全部</option>
            <option value="pending">待处理</option>
            <option value="processing">处理中</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
        </div>
        <div className="search-section">
          <label>关键词搜索：</label>
          <input
            type="text"
            placeholder="订单号/客户/负责人"
            value={filterConfig.searchKeyword}
            onChange={(e) => onFilterChange({
              ...filterConfig,
              searchKeyword: e.target.value
            })}
            className="search-input"
          />
        </div>
      </div>

      <div className="table-info">
        <span>总行数：{data.length.toLocaleString()}</span>
        <span>筛选后：{sortedData.length.toLocaleString()}</span>
        <span>可见行：{visibleStartIndex + 1} - {Math.min(visibleEndIndex, sortedData.length)}</span>
      </div>

      <div className="table-container">
        <div className="header-fixed-wrapper" ref={headerFixedRef}>
          <div className="table-header table-header-fixed">
            {COLUMNS.filter(c => c.fixed).map(col => (
              <div
                key={col.key}
                className={`header-cell ${sortConfig.key === col.key ? 'sorted' : ''}`}
                style={{ width: col.width }}
                onClick={() => handleSortClick(col.key)}
              >
                <span className="header-title">{col.title}</span>
                {renderSortIcon(col.key)}
              </div>
            ))}
          </div>
        </div>

        <div className="header-scrollable-wrapper">
          <div 
            className="table-header" 
            ref={headerRef}
            style={{ transform: `translateX(${-scrollLeft}px)` }}
          >
            {COLUMNS.map(col => (
              <div
                key={col.key}
                className={`header-cell ${col.fixed ? 'fixed-col' : ''} ${sortConfig.key === col.key ? 'sorted' : ''}`}
                style={{ width: col.width }}
                onClick={() => handleSortClick(col.key)}
              >
                <span className="header-title">{col.title}</span>
                {renderSortIcon(col.key)}
              </div>
            ))}
          </div>
        </div>

        <div
          className="table-body"
          ref={containerRef}
          onScroll={handleScroll}
          style={{ height: TABLE_HEIGHT }}
        >
          <div
            className="phantom"
            style={{ height: totalHeight, width: TABLE_WIDTH }}
          />

          <div
            className="fixed-col-wrapper"
            style={{ 
              width: FIXED_COL_WIDTH,
              transform: `translateY(${offsetY}px)`
            }}
          >
            {visibleData.map((order) => {
              const isSelected = selectedRow?.id === order.id;
              return (
                <div
                  key={order.id}
                  className={`table-row fixed-row ${isSelected ? 'selected' : ''}`}
                  style={{ height: ROW_HEIGHT }}
                  onClick={() => onRowSelect(order)}
                >
                  {COLUMNS.filter(c => c.fixed).map(col => (
                    <div
                      key={col.key}
                      className="table-cell fixed-col-cell"
                      style={{ width: col.width }}
                    >
                      {renderCell(order, col.key)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <div
            className="row-container"
            style={{
              transform: `translateY(${offsetY}px)`,
              marginLeft: FIXED_COL_WIDTH,
            }}
          >
            {visibleData.map((order) => {
              const isSelected = selectedRow?.id === order.id;
              return (
                <div
                  key={order.id}
                  className={`table-row ${isSelected ? 'selected' : ''}`}
                  style={{ height: ROW_HEIGHT, transform: `translateX(${-scrollLeft}px)` }}
                  onClick={() => onRowSelect(order)}
                >
                  {COLUMNS.map(col => (
                    <div
                      key={col.key}
                      className={`table-cell ${col.fixed ? 'fixed-col-cell' : ''}`}
                      style={{ width: col.width }}
                    >
                      {renderCell(order, col.key)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
