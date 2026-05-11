import { useState, useEffect, useMemo, useCallback } from 'react';
import { VirtualTable } from './components/VirtualTable';
import { DetailPanel } from './components/DetailPanel';
import { generateMockData } from './utils/mockData';
import { loadTableState, saveTableState } from './utils/storage';
import { SortConfig, FilterConfig, Order } from './types';
import './App.css';

const TOTAL_ROWS = 1000000;

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<Order[]>([]);
  
  const savedState = useMemo(() => loadTableState(), []);
  
  const [sortConfig, setSortConfig] = useState<SortConfig>(savedState.sortConfig);
  const [filterConfig, setFilterConfig] = useState<FilterConfig>(savedState.filterConfig);
  const [scrollTop, setScrollTop] = useState(savedState.scrollTop);
  const [scrollLeft, setScrollLeft] = useState(savedState.scrollLeft);
  const [selectedRow, setSelectedRow] = useState<Order | null>(savedState.selectedRow);

  useEffect(() => {
    const timer = setTimeout(() => {
      const mockData = generateMockData(TOTAL_ROWS);
      setData(mockData);
      setIsLoading(false);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    saveTableState({
      sortConfig,
      filterConfig,
      scrollTop,
      scrollLeft,
      selectedRow,
    });
  }, [sortConfig, filterConfig, scrollTop, scrollLeft, selectedRow]);

  const handleSortChange = useCallback((config: SortConfig) => {
    setSortConfig(config);
  }, []);

  const handleFilterChange = useCallback((config: FilterConfig) => {
    setFilterConfig(config);
  }, []);

  const handleScrollChange = useCallback((newScrollTop: number, newScrollLeft: number) => {
    setScrollTop(newScrollTop);
    setScrollLeft(newScrollLeft);
  }, []);

  const handleRowSelect = useCallback((row: Order | null) => {
    setSelectedRow(row);
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedRow(null);
  }, []);

  if (isLoading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>正在生成 {TOTAL_ROWS.toLocaleString()} 条数据...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>百万行虚拟滚动表格</h1>
        <p className="subtitle">基于 React 19 + TypeScript + Vite</p>
      </header>
      
      <main className="app-main">
        <div className="table-section">
          <VirtualTable
            data={data}
            sortConfig={sortConfig}
            filterConfig={filterConfig}
            initialScrollTop={scrollTop}
            initialScrollLeft={scrollLeft}
            onSortChange={handleSortChange}
            onFilterChange={handleFilterChange}
            onScrollChange={handleScrollChange}
            onRowSelect={handleRowSelect}
            selectedRow={selectedRow}
          />
        </div>
        
        <div className="detail-section">
          <DetailPanel
            order={selectedRow}
            onClose={handleClosePanel}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
