import { Order } from '../types';
import { STATUS_LABELS, STATUS_COLORS } from '../utils/mockData';

interface DetailPanelProps {
  order: Order | null;
  onClose: () => void;
}

export function DetailPanel({ order, onClose }: DetailPanelProps) {
  if (!order) {
    return (
      <div className="detail-panel empty">
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>请点击表格中的行查看详情</p>
        </div>
      </div>
    );
  }

  const detailItems = [
    { label: '订单号', value: order.orderNo },
    { label: '客户', value: order.customer },
    { label: '负责人', value: order.responsible },
    { label: '创建时间', value: order.createdAt },
    { 
      label: '状态', 
      value: STATUS_LABELS[order.status],
      isStatus: true,
      status: order.status
    },
    { 
      label: '金额', 
      value: `¥${order.amount.toFixed(2)}`,
      isHighlight: true
    },
  ];

  return (
    <div className="detail-panel">
      <div className="panel-header">
        <h3>订单详情</h3>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>
      
      <div className="panel-content">
        <div className="order-summary">
          <div className="summary-icon">📄</div>
          <div className="summary-info">
            <h4>{order.orderNo}</h4>
            <span 
              className="status-tag"
              style={{ 
                backgroundColor: `${STATUS_COLORS[order.status]}20`,
                color: STATUS_COLORS[order.status]
              }}
            >
              {STATUS_LABELS[order.status]}
            </span>
          </div>
        </div>

        <div className="detail-list">
          {detailItems.map((item, index) => (
            <div key={index} className="detail-item">
              <span className="detail-label">{item.label}</span>
              <span className={`detail-value ${item.isHighlight ? 'highlight' : ''}`}>
                {item.isStatus ? (
                  <span 
                    className="status-badge"
                    style={{ 
                      backgroundColor: `${STATUS_COLORS[item.status!]}20`,
                      color: STATUS_COLORS[item.status!]
                    }}
                  >
                    {item.value}
                  </span>
                ) : (
                  item.value
                )}
              </span>
            </div>
          ))}
        </div>

        <div className="panel-actions">
          <button className="action-btn primary">查看详情</button>
          <button className="action-btn secondary">编辑订单</button>
        </div>
      </div>
    </div>
  );
}
