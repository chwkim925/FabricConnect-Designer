import { useEffect, useRef, forwardRef, useState, useCallback } from 'react'
import './Canvas.css'

const Canvas = forwardRef(({
  components,
  connections,
  selectedComponent,
  onSelectComponent,
  selectedComponents,
  onSelectComponents,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
  onBulkDeleteComponents,
  onAddConnection,
  onDeleteConnection,
  onDeleteMLTConnection,
  onBulkDeleteConnections,
  onUpdateConnection,
  onApplyMLT,
  configFields,
  showConfigScheme,
  showLoadDesign,
}, ref) => {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [draggedComponentIds, setDraggedComponentIds] = useState([])
  const [dragOffsets, setDragOffsets] = useState({})
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)
  const [dragFromComponent, setDragFromComponent] = useState(null)
  const [showPortDialog, setShowPortDialog] = useState(false)
  const [selectedConnection, setSelectedConnection] = useState(null)
  const [selectedConnectionEnd, setSelectedConnectionEnd] = useState(null) // 'from' 또는 'to'
  const [portNumber, setPortNumber] = useState('')
  const [dragTargetComponent, setDragTargetComponent] = useState(null)
  const [lastMouseX, setLastMouseX] = useState(0)
  const [lastMouseY, setLastMouseY] = useState(0)
  const [selectionBox, setSelectionBox] = useState(null)  // {startX, startY, endX, endY}
  const [newConnection, setNewConnection] = useState(null)  // 새로운 연결 임시 저장
  const [portInputs, setPortInputs] = useState({ from: '', to: '' })  // 양쪽 포트 입력
  const [isPanning, setIsPanning] = useState(false)  // 캔버스 팬 중인지 여부
  const [panStartX, setPanStartX] = useState(0)
  const [panStartY, setPanStartY] = useState(0)
  const [showComponentConfigDialog, setShowComponentConfigDialog] = useState(false)
  const [configComponent, setConfigComponent] = useState(null)
  const [componentConfig, setComponentConfig] = useState({})
  const [isZoomInputActive, setIsZoomInputActive] = useState(false)
  const [zoomInputValue, setZoomInputValue] = useState('')
  const [showMltDialog, setShowMltDialog] = useState(false)
  const [mltNumber, setMltNumber] = useState('')
  const [mltConnection, setMltConnection] = useState(null)  // { from, to }
  const imagesRef = useRef({})

  // 이미지 미리 로드
  useEffect(() => {
    components.forEach(comp => {
      if (comp.iconPath && !imagesRef.current[comp.iconPath]) {
        const img = new Image()
        img.src = comp.iconPath
        imagesRef.current[comp.iconPath] = img
      }
    })
  }, [components])

  // 캔버스 렌더링
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const ctx = canvas.getContext('2d')

    // 배경
    ctx.fillStyle = '#f8f9fa'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // 줌/팬 적용
    ctx.save()
    ctx.translate(panX, panY)
    ctx.scale(zoom, zoom)

    // 그리드
    ctx.strokeStyle = '#e0e0e0'
    ctx.lineWidth = 1 * zoom
    const gridSize = 50
    const startX = Math.floor(-panX / zoom / gridSize) * gridSize
    const startY = Math.floor(-panY / zoom / gridSize) * gridSize
    const endX = startX + canvas.width / zoom
    const endY = startY + canvas.height / zoom

    for (let i = startX; i < endX; i += gridSize) {
      ctx.beginPath()
      ctx.moveTo(i, startY)
      ctx.lineTo(i, endY)
      ctx.stroke()
    }
    for (let i = startY; i < endY; i += gridSize) {
      ctx.beginPath()
      ctx.moveTo(startX, i)
      ctx.lineTo(endX, i)
      ctx.stroke()
    }

    // 드래그 중인 가상 선 표시
    if (dragFromComponent) {
      const fromComp = components.find(c => c.id === dragFromComponent)
      if (fromComp) {
        const fromX = fromComp.x + fromComp.width / 2
        const fromY = fromComp.y + fromComp.height / 2

        // dragTargetComponent가 있으면 그 컴포넌트로, 없으면 현재 마우스 위치로
        let toX = dragTargetComponent ?
          components.find(c => c.id === dragTargetComponent)?.x + components.find(c => c.id === dragTargetComponent)?.width / 2 :
          ((lastMouseX - panX) / zoom)
        let toY = dragTargetComponent ?
          components.find(c => c.id === dragTargetComponent)?.y + components.find(c => c.id === dragTargetComponent)?.height / 2 :
          ((lastMouseY - panY) / zoom)

        ctx.strokeStyle = '#ff9800'  // 주황색
        ctx.lineWidth = 2 * zoom
        ctx.setLineDash([5, 5])  // 점선
        ctx.beginPath()
        ctx.moveTo(fromX, fromY)
        ctx.lineTo(toX, toY)
        ctx.stroke()
        ctx.setLineDash([])
      }
    }

    // 연결선 그리기 및 포트 정보 저장
    connections.forEach((conn, idx) => {
      const fromComp = components.find(c => c.id === conn.from)
      const toComp = components.find(c => c.id === conn.to)

      if (fromComp && toComp) {
        // 같은 from/to 쌍의 연결들을 찾음 (위아래 오프셋 적용)
        const sameRouteConnections = connections.filter(c =>
          (c.from === conn.from && c.to === conn.to) ||
          (c.from === conn.to && c.to === conn.from)
        )

        // 현재 연결의 인덱스
        const connIndex = sameRouteConnections.findIndex(c => c.id === conn.id)
        const connCount = sameRouteConnections.length

        // 오프셋 계산 (위아래로 번갈아 배치)
        const offsetStep = 15 / zoom
        const yOffset = connCount > 1 ? (connIndex - (connCount - 1) / 2) * offsetStep : 0

        // 컴포넌트 중앙에서 출발
        let fromX = fromComp.x + fromComp.width / 2
        let fromY = fromComp.y + fromComp.height / 2 + yOffset
        let toX = toComp.x + toComp.width / 2
        let toY = toComp.y + toComp.height / 2 + yOffset

        // MLT 연결은 빨간색, 일반 연결은 보라색
        if (conn.mlt) {
          ctx.strokeStyle = conn.id === selectedComponent ? '#ff0000' : '#ff6b6b'  // 빨간색
        } else {
          ctx.strokeStyle = conn.id === selectedComponent ? '#ff6b6b' : '#b399ff'  // 보라색
        }
        ctx.lineWidth = (conn.id === selectedComponent ? 3 : 2) / zoom
        ctx.setLineDash([])

        // 직선으로 연결
        ctx.beginPath()
        ctx.moveTo(fromX, fromY)
        ctx.lineTo(toX, toY)
        ctx.stroke()

        // 화살표 표시
        const angle = Math.atan2(toY - fromY, toX - fromX)
        const arrowSize = 15 / zoom
        ctx.fillStyle = conn.id === selectedComponent ? '#ff6b6b' : '#4a90e2'
        ctx.beginPath()
        ctx.moveTo(toX, toY)
        ctx.lineTo(toX - arrowSize * Math.cos(angle - Math.PI / 6), toY - arrowSize * Math.sin(angle - Math.PI / 6))
        ctx.lineTo(toX - arrowSize * Math.cos(angle + Math.PI / 6), toY - arrowSize * Math.sin(angle + Math.PI / 6))
        ctx.closePath()
        ctx.fill()

        // 포트 정보 저장 (나중에 그리기)
        // 각 링크의 fromPort와 toPort 사용
        const fromPort = conn.fromPort || ''
        const toPort = conn.toPort || ''

        if (conn.mlt) {
          console.log('MLT 연결 렌더링:', { id: conn.id, mlt: conn.mlt, fromPort, toPort })
        }

        conn.portInfo = {
          fromX, fromY, toX, toY,
          fromPort, toPort
        }
      }
    })

    // 컴포넌트 그리기
    components.forEach(comp => {
      const isSelected = comp.id === selectedComponent
      const isDraggingThis = draggedComponentIds.includes(comp.id)
      const isConnectionSource = comp.id === dragFromComponent
      const isConnectionTarget = comp.id === dragTargetComponent && dragFromComponent
      const isMultiSelected = selectedComponents.some(s => s.id === comp.id && s.type === 'component')

      // 이미지 그리기
      if (comp.iconPath && imagesRef.current[comp.iconPath]) {
        const img = imagesRef.current[comp.iconPath]
        if (img.complete) {
          ctx.drawImage(img, comp.x, comp.y, comp.width, comp.height)
        }
      }

      // 선택 상태 표시 (테두리)
      let borderColor = 'transparent'
      let borderWidth = 0

      if (isConnectionSource) {
        // Shift 드래그 시작: 주황색
        borderColor = '#ff9800'
        borderWidth = 3
      } else if (isConnectionTarget) {
        // 드롭 대상: 주황색
        borderColor = '#ff9800'
        borderWidth = 3
      } else if (isDraggingThis) {
        // 일반 드래그: 파란색
        borderColor = '#1976d2'
        borderWidth = 3
      } else if (isMultiSelected) {
        // 다중 선택: 파란색
        borderColor = '#1976d2'
        borderWidth = 2
      } else if (isSelected) {
        // 선택 상태: 파란색
        borderColor = '#1976d2'
        borderWidth = 2
      }

      if (borderWidth > 0) {
        ctx.strokeStyle = borderColor
        ctx.lineWidth = borderWidth * zoom
        ctx.strokeRect(comp.x, comp.y, comp.width, comp.height)
      }

      // 컴포넌트 위에 정보 표시
      if (comp.config) {
        const fontSize = 13 * zoom  // 포트 번호(12)보다 한 단계 큼
        const isEdgeSwitch = comp.type === 'Edge (FA Proxy)'
        let textX, textY, textAlign
        const lineSpacing = 16 * zoom

        if (isEdgeSwitch) {
          // Edge 스위치: 세로는 중앙, 가로는 컴포넌트 왼쪽
          textX = comp.x - 10 * zoom
          textY = comp.y + comp.height / 2
          textAlign = 'right'
        } else {
          // Backbone/Distribute: 가로는 중앙, 세로는 위쪽
          textX = comp.x + comp.width / 2
          textY = comp.y - 11.34 * zoom
          textAlign = 'center'
        }

        ctx.font = `${fontSize}px Arial`
        ctx.textAlign = textAlign
        ctx.textBaseline = 'middle'

        // Hostname (파란색) - 진하게
        if (comp.config.hostname) {
          ctx.fillStyle = '#1976d2'
          ctx.font = `bold ${fontSize}px Arial`
          ctx.fillText(comp.config.hostname, textX, isEdgeSwitch ? textY : textY - lineSpacing)
        }

        // OOB Mgmt IP (빨간색) - 서브넷 마스크 제거
        if (comp.config.oobMgmtIp) {
          const ipOnly = comp.config.oobMgmtIp.split('/')[0]  // /24 등 서브넷 마스크 제거
          ctx.fillStyle = '#d32f2f'
          ctx.font = `${fontSize}px Arial`
          ctx.fillText(ipOnly, textX, isEdgeSwitch ? textY + lineSpacing : textY)
        }
      }
    })

    // 선택 박스 렌더링 (드래그 중)
    if (selectionBox) {
      const { startX, startY, endX, endY } = selectionBox
      const minX = Math.min(startX, endX)
      const minY = Math.min(startY, endY)
      const width = Math.abs(endX - startX)
      const height = Math.abs(endY - startY)

      // 반투명 파란색 박스
      ctx.fillStyle = 'rgba(25, 118, 210, 0.15)'
      ctx.fillRect(minX, minY, width, height)

      // 파란색 테두리
      ctx.strokeStyle = '#1976d2'
      ctx.lineWidth = 2 * zoom
      ctx.strokeRect(minX, minY, width, height)
    }

    // 다중 선택 연결선 표시
    selectedComponents.forEach(item => {
      if (item.type === 'connection') {
        const conn = connections.find(c => c.id === item.id)
        if (conn) {
          const fromComp = components.find(c => c.id === conn.from)
          const toComp = components.find(c => c.id === conn.to)
          if (fromComp && toComp) {
            const fromX = fromComp.x + fromComp.width / 2
            const fromY = fromComp.y + fromComp.height / 2
            const toX = toComp.x + toComp.width / 2
            const toY = toComp.y + toComp.height / 2

            // 파란색 강조
            ctx.strokeStyle = '#1976d2'
            ctx.lineWidth = 3 * zoom
            ctx.setLineDash([])
            ctx.beginPath()
            ctx.moveTo(fromX, fromY)
            ctx.lineTo(toX, toY)
            ctx.stroke()
          }
        }
      }
    })

    // 포트 번호 표시 (선 위에)
    connections.forEach(conn => {
      if (conn.portInfo) {
        const { fromX, fromY, toX, toY, fromPort, toPort } = conn.portInfo

        // 선의 가운데 부분 방향으로 포트 표시
        const midX1 = fromX + (toX - fromX) * 0.35
        const midY1 = fromY + (toY - fromY) * 0.35

        // 선의 가운데 부분 방향으로 오른쪽(to) 포트 표시
        const midX2 = fromX + (toX - fromX) * 0.65
        const midY2 = fromY + (toY - fromY) * 0.65

        // 선의 중앙에 MLT 번호 표시 (있을 경우)
        const midXCenter = fromX + (toX - fromX) * 0.5
        const midYCenter = fromY + (toY - fromY) * 0.5

        // 박스 크기: 50 × 18 (더 크고 우아함)
        const boxWidth = 50 / zoom
        const boxHeight = 18 / zoom
        const boxLeft = 25 / zoom
        const boxTop = 9 / zoom

        // 그림자 설정 (고급스러운 그림자)
        ctx.shadowColor = 'rgba(0, 0, 0, 0.2)'
        ctx.shadowBlur = 3 / zoom
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 1 / zoom

        // 배경 박스 (흰색, 테두리 없음)
        ctx.fillStyle = 'white'
        ctx.fillRect(midX1 - boxLeft, midY1 - boxTop, boxWidth, boxHeight)
        ctx.fillRect(midX2 - boxLeft, midY2 - boxTop, boxWidth, boxHeight)

        // 그림자 제거
        ctx.shadowColor = 'transparent'

        // 포트 번호 텍스트 (보라색, 굵은 폰트, 가운데 정렬)
        ctx.fillStyle = '#5500AA'  // 보라색
        const portFontSize = 12 * zoom
        ctx.font = `bold ${portFontSize}px Arial`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        // MLT가 있으면 "MLT [번호]" 표시, 없으면 포트 번호 표시
        if (conn.mlt) {
          const mltDisplay = `MLT ${conn.mlt}`
          ctx.fillText(mltDisplay, midX1, midY1)   // 왼쪽: MLT
          ctx.fillText(mltDisplay, midX2, midY2)   // 오른쪽: MLT
        } else {
          ctx.fillText(fromPort, midX1, midY1)   // 왼쪽: from 포트
          ctx.fillText(toPort, midX2, midY2)     // 오른쪽: to 포트
        }
      }
    })

    ctx.restore()
  }, [components, connections, selectedComponent, selectedComponents, zoom, panX, panY, draggedComponentIds, dragFromComponent, dragTargetComponent, selectionBox])

  const getComponentAtPoint = useCallback((canvasX, canvasY) => {
    const x = (canvasX - panX) / zoom
    const y = (canvasY - panY) / zoom

    for (let i = components.length - 1; i >= 0; i--) {
      const comp = components[i]
      if (x >= comp.x && x <= comp.x + comp.width &&
          y >= comp.y && y <= comp.y + comp.height) {
        return comp
      }
    }
    return null
  }, [components, panX, panY, zoom])

  const getConnectionAtPoint = useCallback((canvasX, canvasY) => {
    const x = (canvasX - panX) / zoom
    const y = (canvasY - panY) / zoom
    const threshold = 10 / zoom // 클릭 감지 반경

    for (let i = connections.length - 1; i >= 0; i--) {
      const conn = connections[i]
      const fromComp = components.find(c => c.id === conn.from)
      const toComp = components.find(c => c.id === conn.to)

      if (!fromComp || !toComp) continue

      const fromX = fromComp.x + fromComp.width / 2
      const fromY = fromComp.y + fromComp.height / 2
      const toX = toComp.x + toComp.width / 2
      const toY = toComp.y + toComp.height / 2

      // 점과 선분 사이의 거리 계산
      const dx = toX - fromX
      const dy = toY - fromY
      const lengthSquared = dx * dx + dy * dy

      if (lengthSquared === 0) {
        const dist = Math.sqrt((x - fromX) ** 2 + (y - fromY) ** 2)
        if (dist < threshold) return conn
        continue
      }

      let t = ((x - fromX) * dx + (y - fromY) * dy) / lengthSquared
      t = Math.max(0, Math.min(1, t))

      const closestX = fromX + t * dx
      const closestY = fromY + t * dy
      const dist = Math.sqrt((x - closestX) ** 2 + (y - closestY) ** 2)

      if (dist < threshold) return conn
    }
    return null
  }, [connections, components, panX, panY, zoom])

  const handleMouseDown = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const isMultiSelectKey = e.ctrlKey  // Ctrl만 다중 선택

    const clickedComponent = getComponentAtPoint(x, y)
    const clickedConnection = getConnectionAtPoint(x, y)

    if (clickedComponent) {
      if (isMultiSelectKey) {
        // Ctrl + 컴포넌트 클릭: 다중 선택 토글
        const exists = selectedComponents.some(s => s.id === clickedComponent.id && s.type === 'component')
        const newSelectedComponents = exists
          ? selectedComponents.filter(s => !(s.id === clickedComponent.id && s.type === 'component'))
          : [...selectedComponents, { id: clickedComponent.id, type: 'component' }]
        onSelectComponents(newSelectedComponents)
      } else if (e.shiftKey) {
        // Shift + 컴포넌트 클릭: 연결 모드
        onSelectComponent(clickedComponent.id)
        onSelectComponents([])
        setDragFromComponent(clickedComponent.id)
      } else {
        // 일반 클릭: 단일 선택 및 드래그
        onSelectComponent(clickedComponent.id)

        // 선택된 컴포넌트가 있고, 클릭한 컴포넌트가 선택되어 있으면 모두 드래그
        const isClickedSelected = selectedComponents.some(s => s.id === clickedComponent.id && s.type === 'component')
        let componentsToMove = []
        let offsets = {}

        if (selectedComponents.length > 0 && isClickedSelected) {
          // 여러 컴포넌트 드래그
          componentsToMove = selectedComponents.filter(s => s.type === 'component').map(s => s.id)
          componentsToMove.forEach(compId => {
            const comp = components.find(c => c.id === compId)
            if (comp) {
              offsets[compId] = {
                x: x - (comp.x * zoom + panX),
                y: y - (comp.y * zoom + panY),
              }
            }
          })
        } else {
          // 단일 컴포넌트 드래그
          onSelectComponents([])
          componentsToMove = [clickedComponent.id]
          offsets[clickedComponent.id] = {
            x: x - (clickedComponent.x * zoom + panX),
            y: y - (clickedComponent.y * zoom + panY),
          }
        }

        setIsDragging(true)
        setDraggedComponentIds(componentsToMove)
        setDragOffsets(offsets)
      }
    } else if (clickedConnection) {
      if (isMultiSelectKey) {
        // Ctrl + 연결선 클릭: 다중 선택 토글
        const exists = selectedComponents.some(s => s.id === clickedConnection.id && s.type === 'connection')
        const newSelectedComponents = exists
          ? selectedComponents.filter(s => !(s.id === clickedConnection.id && s.type === 'connection'))
          : [...selectedComponents, { id: clickedConnection.id, type: 'connection' }]
        onSelectComponents(newSelectedComponents)
      } else {
        // 일반 클릭: 단일 선택
        onSelectComponent(clickedConnection.id)
        onSelectComponents([])
      }
    } else {
      // 빈 공간 클릭/드래그
      if (isMultiSelectKey) {
        // Ctrl + 드래그: 박스 선택 모드
        setSelectionBox({ startX: (x - panX) / zoom, startY: (y - panY) / zoom, endX: (x - panX) / zoom, endY: (y - panY) / zoom })
      } else {
        // 일반 드래그: 캔버스 팬 모드
        onSelectComponent(null)
        onSelectComponents([])
        setIsPanning(true)
        setPanStartX(x)
        setPanStartY(y)
      }
    }
  }, [onSelectComponent, onSelectComponents, selectedComponents, zoom, panX, panY, components, connections, getConnectionAtPoint])

  const handleMouseMove = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // 마우스 위치 저장 (드래그 중 가상 선을 위해)
    setLastMouseX(x)
    setLastMouseY(y)

    // 캔버스 팬 중인 경우
    if (isPanning) {
      const deltaX = x - panStartX
      const deltaY = y - panStartY
      setPanX(prev => prev + deltaX)
      setPanY(prev => prev + deltaY)
      setPanStartX(x)
      setPanStartY(y)
      return
    }

    // 드래그 박스 확장
    if (selectionBox && draggedComponentIds.length === 0 && !dragFromComponent) {
      setSelectionBox(prev => ({
        ...prev,
        endX: (x - panX) / zoom,
        endY: (y - panY) / zoom,
      }))
      return
    }

    // Shift 드래그 중인 경우 드롭 대상 감지
    if (dragFromComponent) {
      const targetComp = getComponentAtPoint(x, y)
      setDragTargetComponent(targetComp?.id || null)
    }

    // 일반 드래그 (컴포넌트 이동)
    if (!isDragging || draggedComponentIds.length === 0) return

    // 모든 드래그 대상 컴포넌트 이동
    draggedComponentIds.forEach(compId => {
      const offset = dragOffsets[compId]
      if (offset) {
        const newX = (x - offset.x - panX) / zoom
        const newY = (y - offset.y - panY) / zoom
        // 드래그 중에는 히스토리를 저장하지 않음 (세 번째 파라미터: false)
        onUpdateComponent(compId, { x: newX, y: newY }, false)
      }
    })
  }, [isDragging, draggedComponentIds, dragOffsets, zoom, panX, panY, onUpdateComponent, dragFromComponent, getComponentAtPoint, selectionBox, isPanning, panStartX, panStartY])

  const handleMouseUp = useCallback((e) => {
    // 팬 모드 종료
    if (isPanning) {
      setIsPanning(false)
    }

    // 일반 드래그 종료 - 드래그 중 변경사항을 히스토리에 저장
    if (isDragging && draggedComponentIds.length > 0) {
      const rect = canvasRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // 모든 드래그 대상 컴포넌트의 최종 위치 저장
      draggedComponentIds.forEach(compId => {
        const offset = dragOffsets[compId]
        if (offset) {
          const newX = (x - offset.x - panX) / zoom
          const newY = (y - offset.y - panY) / zoom
          // 드래그 완료 후 최종 위치로 한 번만 히스토리 저장 (세 번째 파라미터: true)
          onUpdateComponent(compId, { x: newX, y: newY }, true)
        }
      })

      setIsDragging(false)
      setDraggedComponentIds([])
      setDragOffsets({})
      return
    }

    // 연결 모드였으면
    if (dragFromComponent) {
      const rect = canvasRef.current.getBoundingClientRect()
      const dropComponent = getComponentAtPoint(e.clientX - rect.left, e.clientY - rect.top)

      if (dropComponent && dropComponent.id !== dragFromComponent) {
        // 포트 입력 팝업 표시 (아직 연결을 생성하지 않음)
        setNewConnection({ from: dragFromComponent, to: dropComponent.id })
        setPortInputs({ from: '', to: '' })
        setShowPortDialog(true)
      }

      setDragFromComponent(null)
      setDragTargetComponent(null)
    }

    // 드래그 박스 선택 완료 (완전히 포함된 항목만)
    if (selectionBox) {
      const { startX, startY, endX, endY } = selectionBox
      const minX = Math.min(startX, endX)
      const minY = Math.min(startY, endY)
      const maxX = Math.max(startX, endX)
      const maxY = Math.max(startY, endY)

      const selected = []

      // 선택 박스 내에 완전히 포함된 컴포넌트 찾기
      components.forEach(comp => {
        const compLeft = comp.x
        const compRight = comp.x + comp.width
        const compTop = comp.y
        const compBottom = comp.y + comp.height

        // 컴포넌트가 완전히 선택 박스 내에 있는지 확인
        if (compLeft >= minX && compRight <= maxX &&
            compTop >= minY && compBottom <= maxY) {
          selected.push({ id: comp.id, type: 'component' })
        }
      })

      // 선택 박스 내에 완전히 포함된 연결선 찾기
      connections.forEach(conn => {
        const fromComp = components.find(c => c.id === conn.from)
        const toComp = components.find(c => c.id === conn.to)
        if (fromComp && toComp) {
          const fromX = fromComp.x + fromComp.width / 2
          const fromY = fromComp.y + fromComp.height / 2
          const toX = toComp.x + toComp.width / 2
          const toY = toComp.y + toComp.height / 2

          // 연결선의 양 끝점이 모두 선택 박스 내에 있어야 함
          if (fromX >= minX && fromX <= maxX && fromY >= minY && fromY <= maxY &&
              toX >= minX && toX <= maxX && toY >= minY && toY <= maxY) {
            selected.push({ id: conn.id, type: 'connection' })
          }
        }
      })

      const existingKeys = new Set(selectedComponents.map(s => `${s.type}:${s.id}`))
      const newItems = selected.filter(s => !existingKeys.has(`${s.type}:${s.id}`))
      onSelectComponents([...selectedComponents, ...newItems])
      setSelectionBox(null)
    }

    // 일반 드래그 종료
    setIsDragging(false)
    setDraggedComponentIds([])
    setDragOffsets({})
  }, [dragFromComponent, onAddConnection, onUpdateComponent, selectionBox, components, connections, isPanning, isDragging, draggedComponentIds, dragOffsets, panX, panY, zoom, getComponentAtPoint])

  const handleWheel = useCallback((e) => {
    // Ctrl 키가 눌려있을 때만 줌 작동
    if (!e.ctrlKey && !e.metaKey) return

    e.preventDefault()
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1
    const newZoom = Math.max(0.5, Math.min(3, zoom * zoomFactor))

    const rect = canvasRef.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    setPanX(mouseX - (mouseX - panX) * (newZoom / zoom))
    setPanY(mouseY - (mouseY - panY) * (newZoom / zoom))
    setZoom(newZoom)
  }, [zoom, panX, panY])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
    console.log('handleDragOver called')
    window.debugDragOver = { time: new Date().toLocaleTimeString() }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const type = e.dataTransfer.getData('componentType')
    console.log('handleDrop called. type:', type)
    window.debugDrop = { type, time: new Date().toLocaleTimeString() }
    if (type) {
      const rect = canvasRef.current.getBoundingClientRect()
      const x = ((e.clientX - rect.left - panX) / zoom) - 50
      const y = ((e.clientY - rect.top - panY) / zoom) - 30
      console.log('Adding component:', { type, x, y })
      onAddComponent(type, x, y)
    }
  }, [onAddComponent, zoom, panX, panY])

  const handleDoubleClick = useCallback((e) => {
    try {
      window.lastDoubleClickEvent = new Date().toLocaleTimeString()

      e.preventDefault()
      e.stopPropagation()

      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      const clickedComponent = getComponentAtPoint(x, y)
      const clickedConnection = getConnectionAtPoint(x, y)

      if (clickedComponent) {
        setConfigComponent(clickedComponent)
        const config = clickedComponent.config || {}
        // 프로토콜 서비스 기본값 설정
        if (!('telnetdEnabled' in config)) config.telnetdEnabled = false
        if (!('ftpdEnabled' in config)) config.ftpdEnabled = false
        if (!('sshdEnabled' in config)) config.sshdEnabled = true
        if (!('webServerEnabled' in config)) config.webServerEnabled = false
        setComponentConfig(config)
        setShowComponentConfigDialog(true)
      } else if (clickedConnection) {
        setNewConnection({ from: clickedConnection.from, to: clickedConnection.to, id: clickedConnection.id })
        setPortInputs({ from: clickedConnection.fromPort || '', to: clickedConnection.toPort || '' })
        setShowPortDialog(true)
      }
    } catch (err) {
      console.error('Error in handleDoubleClick:', err)
      window.doubleClickError = err.message
    }
  }, [getComponentAtPoint, getConnectionAtPoint])


  const handleKeyDown = useCallback((e) => {
    // 다이얼로그가 열려있으면 Delete/Backspace 처리 안 함
    if (showPortDialog || showComponentConfigDialog || showConfigScheme || showLoadDesign) {
      return
    }

    if (e.key === 'Delete' || e.key === 'Backspace') {
      // 다중 선택된 항목들 삭제
      if (selectedComponents.length > 0) {
        const componentIds = selectedComponents.filter(s => s.type === 'component').map(s => s.id)
        const connectionIds = selectedComponents.filter(s => s.type === 'connection').map(s => s.id)

        if (componentIds.length > 0) {
          onBulkDeleteComponents(componentIds)
        }
        if (connectionIds.length > 0) {
          onBulkDeleteConnections(connectionIds)
        }
        onSelectComponents([])
      }
      // 단일 선택된 항목 삭제
      else if (selectedComponent) {
        const isConnection = connections.some(c => c.id === selectedComponent)
        if (isConnection) {
          const conn = connections.find(c => c.id === selectedComponent)
          // MLT 연결이면 mltConfig도 함께 정리
          if (conn?.mlt) {
            onDeleteMLTConnection(selectedComponent, conn.mlt, conn.from, conn.to)
          } else {
            onDeleteConnection(selectedComponent)
          }
        } else {
          onDeleteComponent(selectedComponent)
        }
      }
    }
  }, [selectedComponent, selectedComponents, connections, onDeleteConnection, onDeleteComponent, onBulkDeleteComponents, onBulkDeleteConnections, showPortDialog, showComponentConfigDialog, showConfigScheme, showLoadDesign])

  const handleSaveConnection = () => {
    // 새로운 연결 또는 기존 연결 수정 (양쪽 포트 동시 입력)
    if (newConnection) {
      if (newConnection.id) {
        // 기존 연결 수정 (더블클릭으로 열람)
        onUpdateConnection(newConnection.id, {
          fromPort: portInputs.from.trim() || '',
          toPort: portInputs.to.trim() || '',
        })
      } else {
        // 새로운 연결 생성 (Shift+드래그)
        // 같은 from/to 쌍의 연결 개수 확인 (최대 4개)
        const sameRouteConnections = connections.filter(c =>
          (c.from === newConnection.from && c.to === newConnection.to) ||
          (c.from === newConnection.to && c.to === newConnection.from)
        )

        if (sameRouteConnections.length >= 4) {
          // 최대 4개 제한
          alert('최대 4개까지만 연결할 수 있습니다.')
        } else {
          onAddConnection(newConnection.from, newConnection.to, {
            fromPort: portInputs.from.trim() || '',
            toPort: portInputs.to.trim() || '',
          })

          // 2개 이상의 연결이 있으면 MLT 다이얼로그 표시
          if (sameRouteConnections.length >= 1) {  // 새 연결 1개 + 기존 1개 이상 = 2개 이상
            setMltConnection({ from: newConnection.from, to: newConnection.to })
            setMltNumber('')
            setShowMltDialog(true)
          }
        }
      }
      setNewConnection(null)
      setPortInputs({ from: '', to: '' })
    }
    // 기존 연결 (한쪽만 입력 - 포트 박스 클릭)
    else if (selectedConnection && selectedConnectionEnd) {
      if (selectedConnectionEnd === 'from') {
        onUpdateConnection(selectedConnection, { fromPort: portNumber.trim() || '' })
      } else if (selectedConnectionEnd === 'to') {
        onUpdateConnection(selectedConnection, { toPort: portNumber.trim() || '' })
      }
    }
    setShowPortDialog(false)
    setSelectedConnection(null)
    setSelectedConnectionEnd(null)
    setPortNumber('')
  }

  useEffect(() => {
    const canvas = canvasRef.current
    canvas?.addEventListener('mousedown', handleMouseDown)
    canvas?.addEventListener('mousemove', handleMouseMove)
    canvas?.addEventListener('mouseup', handleMouseUp)
    canvas?.addEventListener('wheel', handleWheel, { passive: false })
    canvas?.addEventListener('dragover', handleDragOver)
    canvas?.addEventListener('drop', handleDrop)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      canvas?.removeEventListener('mousedown', handleMouseDown)
      canvas?.removeEventListener('mousemove', handleMouseMove)
      canvas?.removeEventListener('mouseup', handleMouseUp)
      canvas?.removeEventListener('wheel', handleWheel)
      canvas?.removeEventListener('dragover', handleDragOver)
      canvas?.removeEventListener('drop', handleDrop)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleMouseDown, handleMouseMove, handleMouseUp, handleWheel, handleDragOver, handleDrop, handleKeyDown])

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(3, prev * 1.2))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(0.5, prev / 1.2))
  }, [])

  return (
    <div
      ref={containerRef}
      className="canvas-wrapper"
      title="드래그: 이동 | Shift+드래그: 연결 | Ctrl+휠: 확대/축소"
      style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}
    >
      <canvas
        ref={canvasRef}
        className="canvas"
        onDoubleClick={handleDoubleClick}
      />

      {/* 포트 번호 박스 (클릭 가능한 오버레이) - 선의 1/4, 3/4 지점 */}
      {connections.flatMap(conn => {
        const fromComp = components.find(c => c.id === conn.from)
        const toComp = components.find(c => c.id === conn.to)

        if (!fromComp || !toComp) return []

        // 컴포넌트 중심 좌표
        const fromX = fromComp.x + fromComp.width / 2
        const fromY = fromComp.y + fromComp.height / 2
        const toX = toComp.x + toComp.width / 2
        const toY = toComp.y + toComp.height / 2

        // 선의 가운데 부분 (from 포트) - 텍스트와 동일한 위치
        const midX1 = fromX + (toX - fromX) * 0.35
        const midY1 = fromY + (toY - fromY) * 0.35

        // 선의 가운데 부분 (to 포트) - 텍스트와 동일한 위치
        const midX2 = fromX + (toX - fromX) * 0.65
        const midY2 = fromY + (toY - fromY) * 0.65

        // 스크린 좌표 변환
        const screenMidX1 = panX + midX1 * zoom
        const screenMidY1 = panY + midY1 * zoom
        const screenMidX2 = panX + midX2 * zoom
        const screenMidY2 = panY + midY2 * zoom

        // 박스 크기: canvas에서 50 × 18, 중심 기준 ±25, ±9
        const boxWidth = 50
        const boxHeight = 18

        return [
          <div
            key={`port-box-${conn.id}-from`}
            className="port-input-box-clickable"
            style={{
              left: `${screenMidX1 - boxWidth / 2}px`,
              top: `${screenMidY1 - boxHeight / 2}px`,
              width: `${boxWidth}px`,
              height: `${boxHeight}px`,
            }}
            onClick={() => {
              setSelectedConnection(conn.id)
              setSelectedConnectionEnd('from')
              setPortNumber(conn.fromPort || '')
              setShowPortDialog(true)
            }}
            title="포트 번호 입력"
          />,
          <div
            key={`port-box-${conn.id}-to`}
            className="port-input-box-clickable"
            style={{
              left: `${screenMidX2 - boxWidth / 2}px`,
              top: `${screenMidY2 - boxHeight / 2}px`,
              width: `${boxWidth}px`,
              height: `${boxHeight}px`,
            }}
            onClick={() => {
              setSelectedConnection(conn.id)
              setSelectedConnectionEnd('to')
              setPortNumber(conn.toPort || '')
              setShowPortDialog(true)
            }}
            title="포트 번호 입력"
          />,
        ]
      })}

      <div className="zoom-controls">
        <button className="zoom-btn" onClick={handleZoomOut} title="줄이기">−</button>
        {isZoomInputActive ? (
          <input
            type="number"
            value={zoomInputValue}
            onChange={(e) => setZoomInputValue(e.target.value)}
            onBlur={() => {
              const value = parseInt(zoomInputValue)
              if (!isNaN(value) && value >= 50 && value <= 300) {
                setZoom(value / 100)
              }
              setIsZoomInputActive(false)
              setZoomInputValue('')
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                const value = parseInt(zoomInputValue)
                if (!isNaN(value) && value >= 50 && value <= 300) {
                  setZoom(value / 100)
                }
                setIsZoomInputActive(false)
                setZoomInputValue('')
              }
            }}
            autoFocus
            style={{
              width: '50px',
              padding: '4px 6px',
              border: '1px solid rgba(255, 255, 255, 0.5)',
              borderRadius: '3px',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              color: 'white',
              textAlign: 'center',
              fontSize: '12px',
              fontWeight: '500',
            }}
            placeholder="50-300"
          />
        ) : (
          <span
            className="zoom-display"
            onClick={() => {
              setIsZoomInputActive(true)
              setZoomInputValue((zoom * 100).toFixed(0))
            }}
            style={{ cursor: 'pointer', userSelect: 'none' }}
            title="클릭해서 줌 값 입력"
          >
            Zoom: {(zoom * 100).toFixed(0)}%
          </span>
        )}
        <button className="zoom-btn" onClick={handleZoomIn} title="늘리기">+</button>
      </div>

      {/* 포트 입력 다이얼로그 */}
      {showPortDialog && (
        <div className="port-dialog-overlay">
          <div className="port-dialog">
            <h3>{newConnection?.id ? '포트 번호 수정' : '포트 번호 입력'}</h3>
            <div className="dialog-content">
              {/* 새로운 연결: 양쪽 포트 동시 입력 */}
              {newConnection && (
                <>
                  <div className="dialog-group">
                    <label>출발점 포트</label>
                    <input
                      type="text"
                      placeholder="예: 1/23"
                      value={portInputs.from}
                      onChange={(e) => setPortInputs({ ...portInputs, from: e.target.value })}
                      autoFocus
                    />
                  </div>
                  <div className="dialog-group">
                    <label>도착점 포트</label>
                    <input
                      type="text"
                      placeholder="예: 1/24"
                      value={portInputs.to}
                      onChange={(e) => setPortInputs({ ...portInputs, to: e.target.value })}
                    />
                  </div>
                </>
              )}
              {/* 기존 연결: 한쪽 포트만 입력 */}
              {selectedConnection && selectedConnectionEnd && (
                <div className="dialog-group">
                  <label>{selectedConnectionEnd === 'from' ? '출발점' : '도착점'} 포트</label>
                  <input
                    type="text"
                    placeholder="예: 1/23"
                    value={portNumber}
                    onChange={(e) => setPortNumber(e.target.value)}
                    autoFocus
                  />
                </div>
              )}
            </div>
            <div className="dialog-actions">
              <button className="btn-confirm" onClick={handleSaveConnection}>저장</button>
              <button className="btn-cancel" onClick={() => {
                setShowPortDialog(false)
                setSelectedConnection(null)
                setSelectedConnectionEnd(null)
                setPortNumber('')
                setNewConnection(null)
                setPortInputs({ from: '', to: '' })
              }}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* MLT 설정 다이얼로그 */}
      {showMltDialog && (
        <div className="port-dialog-overlay">
          <div className="port-dialog">
            <h3>MLT 구성</h3>
            <div className="dialog-content">
              <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#666', lineHeight: '1.5' }}>
                2개 이상의 링크가 연결되었습니다.<br />
                MLT로 구성하시겠습니까?
              </p>
              <div className="dialog-group">
                <label>MLT 번호</label>
                <input
                  type="text"
                  placeholder="예: 1"
                  value={mltNumber}
                  onChange={(e) => setMltNumber(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && mltNumber.trim()) {
                      // 같은 from/to 쌍의 모든 연결에 MLT 설정
                      connections.forEach(c => {
                        if ((c.from === mltConnection.from && c.to === mltConnection.to) ||
                            (c.from === mltConnection.to && c.to === mltConnection.from)) {
                          onUpdateConnection(c.id, { mlt: mltNumber.trim() })
                        }
                      })
                      setShowMltDialog(false)
                      setMltNumber('')
                      setMltConnection(null)
                    }
                  }}
                  autoFocus
                />
              </div>
            </div>
            <div className="dialog-actions">
              <button
                className="btn-confirm"
                onClick={() => {
                  if (mltNumber.trim()) {
                    let firstConnectionId = null
                    const connectionsToDelete = []
                    const mltPortsFrom = []  // from 쪽 포트
                    const mltPortsTo = []    // to 쪽 포트

                    // 같은 from/to 쌍의 연결 처리
                    connections.forEach((c, index) => {
                      if ((c.from === mltConnection.from && c.to === mltConnection.to) ||
                          (c.from === mltConnection.to && c.to === mltConnection.from)) {
                        if (index === 0 || !firstConnectionId) {
                          // 첫 번째 연결 기록
                          firstConnectionId = c.id
                          mltPortsFrom.push(c.fromPort)
                          mltPortsTo.push(c.toPort)
                        } else {
                          // 나머지 연결: 포트 정보 수집 후 삭제
                          mltPortsFrom.push(c.fromPort)
                          mltPortsTo.push(c.toPort)
                          connectionsToDelete.push(c.id)
                        }
                      }
                    })

                    // MLT 포트 설정 - 형식: "21:1/21-1/22|22:1/23-1/24"
                    if (firstConnectionId && mltPortsFrom.length > 0) {
                      const newMltEntry = `${mltNumber.trim()}:${mltPortsFrom.join('-')}`
                      const newMltEntryTo = `${mltNumber.trim()}:${mltPortsTo.join('-')}`

                      onApplyMLT(
                        firstConnectionId,
                        mltNumber.trim(),
                        connectionsToDelete,
                        newMltEntry,
                        newMltEntryTo,
                        mltConnection.from,
                        mltConnection.to
                      )
                    }

                    setShowMltDialog(false)
                    setMltNumber('')
                    setMltConnection(null)
                  }
                }}
              >
                적용
              </button>
              <button
                className="btn-cancel"
                onClick={() => {
                  setShowMltDialog(false)
                  setMltNumber('')
                  setMltConnection(null)
                }}
              >
                구성 안함
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 컴포넌트 설정 다이얼로그 */}
      {showComponentConfigDialog && configComponent && (
        <div className="port-dialog-overlay">
          <div className="port-dialog" style={{ width: '500px', maxHeight: '80vh' }}>
            <h3>장비 설정 - {configComponent.type}</h3>
            <div className="dialog-content" style={{ maxHeight: 'calc(80vh - 120px)', overflowY: 'auto', padding: '0 15px' }}>
              {Object.entries(configFields[configComponent.type]?.sections || {}).map(([sectionKey, section]) => (
                <div key={sectionKey} style={{ marginBottom: '20px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: '600', color: '#666', marginBottom: '10px', borderBottom: '1px solid #ddd', paddingBottom: '5px' }}>
                    {section.title}
                  </h4>
                  {section.fields.map(field => {
                    const fieldValue = componentConfig[field.key] || ''
                    const isDefault = fieldValue === '' || fieldValue === field.defaultValue

                    // MLT 구성 필드는 편집 가능한 테이블로 렌더링
                    if (field.key === 'mltConfig') {
                      // mltConfig 형식: "21:1/21-1/22|22:1/23-1/24"
                      const parseMltConfig = (configStr) => {
                        if (!configStr) return []
                        return configStr.split('|')
                          .map(item => {
                            const [mltNumber, ports] = item.split(':')
                            return { mltNumber: mltNumber?.trim() || '', ports: ports?.trim() || '' }
                          })
                          .filter(item => item.mltNumber && item.ports) // MLT번호와 포트 둘 다 있어야 함
                      }

                      const mltList = parseMltConfig(fieldValue)
                      const emptyRows = Math.max(5 - mltList.length, 0)

                      return (
                        <div key={field.key} className="dialog-group" style={{ marginBottom: '10px' }}>
                          <label style={{ fontSize: '12px', display: 'block', marginBottom: '8px', color: '#333', fontWeight: '500' }}>
                            {field.label}
                          </label>
                          <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontSize: '12px',
                            border: '1px solid #ddd'
                          }}>
                            <thead>
                              <tr style={{ backgroundColor: '#f5f5f5' }}>
                                <th style={{ padding: '8px', textAlign: 'left', borderRight: '1px solid #ddd', fontWeight: '600', width: '30%' }}>MLT번호</th>
                                <th style={{ padding: '8px', textAlign: 'left', borderRight: '1px solid #ddd', fontWeight: '600', width: '50%' }}>구성 포트</th>
                                <th style={{ padding: '8px', textAlign: 'center', fontWeight: '600', width: '20%' }}>삭제</th>
                              </tr>
                            </thead>
                            <tbody>
                              {mltList.map((mlt, idx) => (
                                <tr key={idx} style={{ borderTop: '1px solid #ddd', backgroundColor: idx % 2 === 0 ? '#fafafa' : 'white' }}>
                                  <td style={{ padding: '6px', borderRight: '1px solid #ddd' }}>
                                    <input
                                      type="text"
                                      value={mlt.mltNumber}
                                      placeholder="번호"
                                      style={{
                                        width: '100%',
                                        padding: '6px',
                                        border: '1px solid #ddd',
                                        borderRadius: '3px',
                                        fontSize: '12px',
                                        boxSizing: 'border-box'
                                      }}
                                      onChange={(e) => {
                                        const newList = [...mltList]
                                        newList[idx].mltNumber = e.target.value
                                        const newConfigStr = newList.map(m => `${m.mltNumber}:${m.ports}`).join('|')
                                        setComponentConfig({...componentConfig, [field.key]: newConfigStr})
                                      }}
                                    />
                                  </td>
                                  <td style={{ padding: '6px', borderRight: '1px solid #ddd' }}>
                                    <input
                                      type="text"
                                      value={mlt.ports}
                                      placeholder="예: 1/21-1/22"
                                      style={{
                                        width: '100%',
                                        padding: '6px',
                                        border: '1px solid #ddd',
                                        borderRadius: '3px',
                                        fontSize: '12px',
                                        boxSizing: 'border-box'
                                      }}
                                      onChange={(e) => {
                                        const newList = [...mltList]
                                        newList[idx].ports = e.target.value
                                        const newConfigStr = newList.map(m => `${m.mltNumber}:${m.ports}`).join('|')
                                        setComponentConfig({...componentConfig, [field.key]: newConfigStr})
                                      }}
                                    />
                                  </td>
                                  <td style={{ padding: '6px', textAlign: 'center' }}>
                                    <button
                                      onClick={() => {
                                        const newList = mltList.filter((_, i) => i !== idx)
                                        const newConfigStr = newList.map(m => `${m.mltNumber}:${m.ports}`).join('|')
                                        setComponentConfig({...componentConfig, [field.key]: newConfigStr})
                                      }}
                                      style={{
                                        padding: '4px 8px',
                                        fontSize: '11px',
                                        backgroundColor: '#ff6b6b',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '3px',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      삭제
                                    </button>
                                  </td>
                                </tr>
                              ))}
                              {Array.from({ length: emptyRows }).map((_, idx) => (
                                <tr key={`empty-${idx}`} style={{ borderTop: '1px solid #ddd', backgroundColor: (mltList.length + idx) % 2 === 0 ? '#fafafa' : 'white' }}>
                                  <td style={{ padding: '6px', borderRight: '1px solid #ddd' }}>
                                    <input
                                      type="text"
                                      placeholder="번호"
                                      style={{
                                        width: '100%',
                                        padding: '6px',
                                        border: '1px solid #ddd',
                                        borderRadius: '3px',
                                        fontSize: '12px',
                                        boxSizing: 'border-box',
                                        color: '#bbb'
                                      }}
                                      onChange={(e) => {
                                        if (e.target.value) {
                                          const newList = [...mltList, { mltNumber: e.target.value, ports: '' }]
                                          const newConfigStr = newList.map(m => `${m.mltNumber}:${m.ports}`).join('|')
                                          setComponentConfig({...componentConfig, [field.key]: newConfigStr})
                                        }
                                      }}
                                    />
                                  </td>
                                  <td style={{ padding: '6px', borderRight: '1px solid #ddd' }}>
                                    <input
                                      type="text"
                                      placeholder="예: 1/21-1/22"
                                      style={{
                                        width: '100%',
                                        padding: '6px',
                                        border: '1px solid #ddd',
                                        borderRadius: '3px',
                                        fontSize: '12px',
                                        boxSizing: 'border-box',
                                        color: '#bbb'
                                      }}
                                    />
                                  </td>
                                  <td style={{ padding: '6px', textAlign: 'center' }}>
                                    <button disabled style={{
                                      padding: '4px 8px',
                                      fontSize: '11px',
                                      backgroundColor: '#ddd',
                                      color: '#999',
                                      border: 'none',
                                      borderRadius: '3px',
                                      cursor: 'not-allowed'
                                    }}>
                                      삭제
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )
                    }

                    return (
                      <div key={field.key} className="dialog-group" style={{ marginBottom: '10px' }}>
                        <label style={{ fontSize: '12px', display: 'block', marginBottom: '4px', color: '#333', fontWeight: '500' }}>
                          {field.label}
                          {field.required && <span style={{ color: '#d32f2f' }}>*</span>}
                        </label>
                        <input
                          type="text"
                          placeholder={field.label}
                          value={fieldValue}
                          style={{
                            color: isDefault ? '#bbb' : '#333',
                            width: '100%',
                            padding: '8px',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            fontSize: '12px',
                            boxSizing: 'border-box'
                          }}
                          onChange={(e) => setComponentConfig({...componentConfig, [field.key]: e.target.value})}
                        />
                      </div>
                    )
                  })}
                </div>
              ))}

              {/* 서비스 Enable/Disable */}
              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '600', color: '#666', marginBottom: '10px', borderBottom: '1px solid #ddd', paddingBottom: '5px' }}>
                  프로토콜 서비스
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="telnetd"
                      checked={componentConfig.telnetdEnabled || false}
                      onChange={(e) => setComponentConfig({...componentConfig, telnetdEnabled: e.target.checked})}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="telnetd" style={{ fontSize: '12px', cursor: 'pointer', marginBottom: 0 }}>Telnet</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="ftpd"
                      checked={componentConfig.ftpdEnabled || false}
                      onChange={(e) => setComponentConfig({...componentConfig, ftpdEnabled: e.target.checked})}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="ftpd" style={{ fontSize: '12px', cursor: 'pointer', marginBottom: 0 }}>FTP</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="sshd"
                      checked={componentConfig.sshdEnabled !== false}
                      onChange={(e) => setComponentConfig({...componentConfig, sshdEnabled: e.target.checked})}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="sshd" style={{ fontSize: '12px', cursor: 'pointer', marginBottom: 0 }}>SSH</label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="webserver"
                      checked={componentConfig.webServerEnabled || false}
                      onChange={(e) => setComponentConfig({...componentConfig, webServerEnabled: e.target.checked})}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <label htmlFor="webserver" style={{ fontSize: '12px', cursor: 'pointer', marginBottom: 0 }}>Web Server</label>
                  </div>
                </div>
              </div>
            </div>
            <div className="dialog-actions">
              <button className="btn-confirm" onClick={() => {
                onUpdateComponent(configComponent.id, { config: componentConfig })
                setShowComponentConfigDialog(false)
                setConfigComponent(null)
                setComponentConfig({})
              }}>저장</button>
              <button className="btn-cancel" onClick={() => {
                setShowComponentConfigDialog(false)
                setConfigComponent(null)
                setComponentConfig({})
              }}>취소</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
})

Canvas.displayName = 'Canvas'

export default Canvas
