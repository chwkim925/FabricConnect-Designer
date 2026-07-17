import { useState, useEffect } from 'react'
import './ConfigPanel.css'

function ConfigPanel({
  component,
  onUpdateComponent,
  onDeleteComponent,
  connection,
  onUpdateConnection,
  onDeleteConnection,
}) {
  const selected = component || connection
  const [formData, setFormData] = useState({
    label: '',
    inInterface: '',
    outInterface: '',
  })

  useEffect(() => {
    if (component) {
      setFormData({
        label: component.label || '',
        inInterface: component.interfaces?.in || '',
        outInterface: component.interfaces?.out || '',
      })
    } else if (connection) {
      setFormData({
        label: connection.label || '',
        inInterface: '',
        outInterface: '',
      })
    } else {
      setFormData({
        label: '',
        inInterface: '',
        outInterface: '',
      })
    }
  }, [component, connection])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSave = () => {
    if (component) {
      onUpdateComponent(component.id, {
        label: formData.label,
        interfaces: {
          in: formData.inInterface,
          out: formData.outInterface,
        },
      })
    } else if (connection) {
      onUpdateConnection(connection.id, {
        label: formData.label,
      })
    }
  }

  const handleDelete = () => {
    if (component) {
      onDeleteComponent(component.id)
    } else if (connection) {
      onDeleteConnection(connection.id)
    }
  }

  if (!selected) {
    return (
      <div className="config-panel empty">
        <p>컴포넌트를 선택하세요</p>
        <div className="info-box">
          <h4>사용법:</h4>
          <ul>
            <li>좌측에서 아이콘을 드래그해서 캔버스에 배치</li>
            <li>Shift + 드래그로 컴포넌트 연결</li>
            <li>마우스 휠로 확대/축소</li>
            <li>Delete 키로 선택 항목 삭제</li>
          </ul>
        </div>
      </div>
    )
  }

  return (
    <div className="config-panel">
      {component && (
        <>
          <h3>컴포넌트 속성</h3>
          <div className="form-group">
            <label>타입</label>
            <div className="input-display">{component.type}</div>
          </div>

          <div className="form-group">
            <label>이름</label>
            <input
              type="text"
              name="label"
              value={formData.label}
              onChange={handleInputChange}
              placeholder="예: BCB-01"
            />
          </div>

          <div className="form-group">
            <label>입력 포트</label>
            <input
              type="text"
              name="inInterface"
              value={formData.inInterface}
              onChange={handleInputChange}
              placeholder="예: eth0"
            />
          </div>

          <div className="form-group">
            <label>출력 포트</label>
            <input
              type="text"
              name="outInterface"
              value={formData.outInterface}
              onChange={handleInputChange}
              placeholder="예: eth1"
            />
          </div>

          <div className="position-info">
            <small>위치: ({Math.round(component.x)}, {Math.round(component.y)})</small>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" onClick={handleSave}>저장</button>
            <button className="btn btn-danger" onClick={handleDelete}>삭제</button>
          </div>
        </>
      )}

      {connection && (
        <>
          <h3>연결 속성</h3>
          <div className="form-group">
            <label>출발점</label>
            <div className="input-display">
              {component && component.type}
            </div>
          </div>

          <div className="form-group">
            <label>도착점</label>
            <div className="input-display">
              {component && component.type}
            </div>
          </div>

          <div className="form-group">
            <label>연결 설명</label>
            <input
              type="text"
              name="label"
              value={formData.label}
              onChange={handleInputChange}
              placeholder="예: VLAN 100"
            />
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" onClick={handleSave}>저장</button>
            <button className="btn btn-danger" onClick={handleDelete}>삭제</button>
          </div>
        </>
      )}
    </div>
  )
}

export default ConfigPanel
