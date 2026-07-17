import { useState } from 'react'
import './IconPalette.css'
import BCBIcon from '../assets/bcb-icon.png'
import BEBIcon from '../assets/beb-icon.png'
import FAProxyIcon from '../assets/fa-proxy-icon.png'
import FAClientIcon from '../assets/fa-client-icon.png'

const COMPONENT_TYPES = [
  { type: 'Backbone Switch (BCB)', label: 'Backbone Switch', icon: BCBIcon },
  { type: 'Distribute Switch (BEB)', label: 'Distribute Switch', icon: BEBIcon },
  { type: 'Edge (FA Proxy)', label: 'Edge Switch', icon: FAProxyIcon },
  { type: 'FA Client', label: 'FA Client', icon: FAClientIcon },
]

function IconPalette({ onAddComponent }) {
  const [draggedType, setDraggedType] = useState(null)

  const handleDragStart = (e, type) => {
    setDraggedType(type)
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('componentType', type)
  }

  const handleDragEnd = () => {
    setDraggedType(null)
  }

  return (
    <div className="icon-palette">
      <h3>Fabric Switches</h3>
      <p className="palette-hint">좌측 캔버스로 드래그해서 놓아 주세요!</p>
      <div className="icon-grid">
        {COMPONENT_TYPES.map(item => (
          <div
            key={item.type}
            className={`icon-item ${draggedType === item.type ? 'dragging' : ''}`}
            draggable
            onDragStart={(e) => handleDragStart(e, item.type)}
            onDragEnd={handleDragEnd}
            title={item.label}
          >
            <div className="icon-box">
              {item.icon ? (
                <img
                  src={item.icon}
                  alt={item.type}
                  className="icon-image"
                  style={{
                    width: item.type === 'Distribute Switch (BEB)' ? '53px' :
                           item.type === 'FA Client' ? '50px' : '72px',
                    height: item.type === 'Distribute Switch (BEB)' ? '53px' :
                            item.type === 'FA Client' ? '50px' : '72px'
                  }}
                />
              ) : (
                <div className="icon-symbol">{item.type.substring(0, 2)}</div>
              )}
            </div>
            <div className="icon-label">{item.type}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default IconPalette
