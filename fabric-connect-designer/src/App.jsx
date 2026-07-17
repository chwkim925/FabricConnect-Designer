import { useState, useRef, useCallback, useEffect } from 'react'
import './App.css'
import Canvas from './components/Canvas'
import IconPalette from './components/IconPalette'
import ConfigPanel from './components/ConfigPanel'
import ConfigGenerator from './components/ConfigGenerator'
import bcbIcon from './assets/bcb-icon.png'
import bebIcon from './assets/beb-icon.png'
import faProxyIcon from './assets/fa-proxy-icon.png'
import faClientIcon from './assets/fa-client-icon.png'

const COMPONENT_ICONS = {
  'Backbone Switch (BCB)': bcbIcon,
  'Distribute Switch (BEB)': bebIcon,
  'Edge (FA Proxy)': faProxyIcon,
  'FA Client': faClientIcon,
}

// 각 컴포넌트의 원본 이미지 비율
const COMPONENT_ASPECT_RATIOS = {
  'Backbone Switch (BCB)': 120 / 160,    // 0.75 (세로로 긺)
  'Distribute Switch (BEB)': 1,            // 정사각형
  'Edge (FA Proxy)': 140 / 40, // 약 3.5 (매우 가로로 김)
  'FA Client': 1,      // 정사각형
}

// 컴포넌트 타입별 설정 필드
const COMPONENT_CONFIG_FIELDS = {
  'Backbone Switch (BCB)': {
    type: 'VOSS',
    sections: {
      basic: {
        title: '기본 설정',
        fields: [
          { key: 'hostname', label: 'Hostname (Router Name)', required: true },
          { key: 'oobMgmtIp', label: 'OOB Mgmt IP (IP/Mask)', required: true },
          { key: 'defaultRouteNextHop', label: 'Default Route Next-Hop', required: true },
        ]
      },
      loopback: {
        title: 'Loopback & CLIP',
        fields: [
          { key: 'clipIp', label: 'MGMT CLIP IP (/32)', required: true },
          { key: 'loopbackIp', label: 'Loopback Interface IP (/32)', required: true },
        ]
      },
      spbm: {
        title: 'SPBM/ISIS 설정',
        fields: [
          { key: 'systemId', label: 'System-ID (XX.XXXX.XXXX)', required: true },
          { key: 'nickName', label: 'Nick-Name (X.XX.XX)', required: true },
          { key: 'area', label: 'ISIS Area (예: 49.0000)', required: true },
          { key: 'bVlanPrimary', label: 'B-VLAN Primary', required: true },
          { key: 'bVlanRange', label: 'B-VLAN Range (예: 4051-4052)', required: true },
        ]
      },
      interfaces: {
        title: 'Interface 설정',
        fields: [
          { key: 'interface1Port', label: 'Uplink Port (예: 1/17)', required: true },
          { key: 'mltConfig', label: 'MLT 구성 - 포트 (예: 1/23-1/24)', required: false },
        ]
      },
      dhcp: {
        title: 'DHCP Relay',
        fields: [
          { key: 'dhcpServer1', label: 'DHCP Server 1 IP', required: true },
          { key: 'dhcpServer2', label: 'DHCP Server 2 IP', required: true },
        ]
      },
      smlt: {
        title: 'SMLT/VIST 설정',
        fields: [
          { key: 'smltVirtualMac', label: 'SMLT Virtual MAC', required: false },
          { key: 'smltPeerSystemId', label: 'SMLT Peer System-ID', required: false },
          { key: 'vistVlanId', label: 'VIST VLAN ID', required: false },
          { key: 'vistIp', label: 'VIST IP (예: 30.1.1.1/30)', required: false },
        ]
      },
      lacp: {
        title: 'LACP 설정',
        fields: [
          { key: 'lacpKey11', label: 'LACP Key 11 (Backbone)', required: true },
          { key: 'lacpAggregation', label: 'LACP Aggregation', required: true },
          { key: 'lacpTimeout', label: 'LACP Timeout (short/long)', required: true },
        ]
      },
      snmp: {
        title: 'SNMP 설정',
        fields: [
          { key: 'snmpServerIp', label: 'SNMP Server IP', required: true },
          { key: 'snmpUsername', label: 'SNMP Username', required: true },
        ]
      },
      account: {
        title: 'Account 설정',
        fields: [
          { key: 'accountId', label: 'Account ID (Username)', required: true },
          { key: 'accountPassword', label: 'Account Password', required: true },
        ]
      }
    }
  },
  'Distribute Switch (BEB)': {
    type: 'VOSS',
    sections: {
      basic: {
        title: '기본 설정',
        fields: [
          { key: 'hostname', label: 'Hostname (Router Name)', required: true },
          { key: 'oobMgmtIp', label: 'OOB Mgmt IP (IP/Mask)', required: true },
          { key: 'defaultRouteNextHop', label: 'Default Route Next-Hop', required: true },
        ]
      },
      loopback: {
        title: 'Loopback & CLIP',
        fields: [
          { key: 'clipIp', label: 'MGMT CLIP IP (/32)', required: true },
          { key: 'loopbackIp', label: 'Loopback Interface IP (/32)', required: true },
        ]
      },
      spbm: {
        title: 'SPBM/ISIS 설정',
        fields: [
          { key: 'systemId', label: 'System-ID (XX.XXXX.XXXX)', required: true },
          { key: 'nickName', label: 'Nick-Name (X.XX.XX)', required: true },
          { key: 'area', label: 'ISIS Area (예: 49.0000)', required: true },
          { key: 'bVlanPrimary', label: 'B-VLAN Primary', required: true },
          { key: 'bVlanRange', label: 'B-VLAN Range (예: 4051-4052)', required: true },
        ]
      },
      interfaces: {
        title: 'Interface 설정',
        fields: [
          { key: 'mltConfig', label: 'MLT 구성 - 포트 (예: 1/23-1/24)', required: false },
        ]
      },
      lacp: {
        title: 'LACP 설정',
        fields: [
          { key: 'lacpKey11', label: 'LACP Key 11 (Backbone)', required: true },
          { key: 'lacpAggregation', label: 'LACP Aggregation', required: true },
          { key: 'lacpTimeout', label: 'LACP Timeout (short/long)', required: true },
        ]
      },
      snmp: {
        title: 'SNMP 설정',
        fields: [
          { key: 'snmpServerIp', label: 'SNMP Server IP', required: true },
          { key: 'snmpUsername', label: 'SNMP Username', required: true },
        ]
      },
      account: {
        title: 'Account 설정',
        fields: [
          { key: 'accountId', label: 'Account ID (Username)', required: true },
          { key: 'accountPassword', label: 'Account Password', required: true },
        ]
      }
    }
  },
  'Edge (FA Proxy)': {
    type: 'EXOS',
    sections: {
      basic: {
        title: '기본 설정',
        fields: [
          { key: 'hostname', label: 'Hostname', required: true },
          { key: 'oobMgmtIp', label: 'OOB Mgmt IP (IP/Mask)', required: true },
          { key: 'defaultRouteGateway', label: 'Default Gateway', required: true },
        ]
      },
      interfaces: {
        title: 'Interface 설정',
        fields: [
          { key: 'mgmtPorts', label: 'Management Ports (예: 47-48)', required: true },
          { key: 'port1Vlan', label: 'Port 1 VLAN ID (예: 100)', required: true },
          { key: 'port1Ip', label: 'Port 1 IP (예: 192.168.100.10/24)', required: true },
          { key: 'port2Vlan', label: 'Port 2 VLAN ID (예: 200)', required: true },
          { key: 'port2Ip', label: 'Port 2 IP (예: 192.168.200.10/24)', required: true },
          { key: 'mltConfig', label: 'MLT 구성 - 포트 (예: 1-48)', required: false },
        ]
      },
      vlan: {
        title: 'VLAN 설정',
        fields: [
          { key: 'vlan100Name', label: 'VLAN 100 이름', required: true },
          { key: 'vlan100Isid', label: 'VLAN 100 I-SID', required: true },
          { key: 'vlan200Name', label: 'VLAN 200 이름', required: true },
          { key: 'vlan200Isid', label: 'VLAN 200 I-SID', required: true },
        ]
      },
      radius: {
        title: 'RADIUS/NetLogin 설정',
        fields: [
          { key: 'radiusServerIp', label: 'RADIUS Server IP', required: true },
          { key: 'radiusPort', label: 'RADIUS Port (예: 1812)', required: true },
          { key: 'radiusSharedSecret', label: 'RADIUS Shared Secret', required: true },
          { key: 'netloginPorts', label: 'NetLogin Ports (예: 1-14)', required: true },
        ]
      },
      snmp: {
        title: 'SNMP 설정',
        fields: [
          { key: 'snmpUsername', label: 'SNMP Username', required: true },
          { key: 'snmpAuthPassword', label: 'SNMP Auth Password', required: true },
          { key: 'snmpPrivPassword', label: 'SNMP Privacy Password', required: true },
        ]
      },
      account: {
        title: 'Account 설정',
        fields: [
          { key: 'accountId', label: 'Account ID (Username)', required: true },
          { key: 'accountPassword', label: 'Account Password', required: true },
        ]
      }
    }
  },
  'FA Client': {
    type: 'Client',
    sections: {}
  }
}

function App() {
  const [components, setComponents] = useState([])
  const [connections, setConnections] = useState([])
  const [selectedComponent, setSelectedComponent] = useState(null)
  const [selectedComponents, setSelectedComponents] = useState([])
  const [rightPanelWidth, setRightPanelWidth] = useState(280)
  const [isResizing, setIsResizing] = useState(false)
  const canvasRef = useRef(null)

  // CONFIG SCHEME 상태 (ISIS Area와 B-VLAN만 사용자가 수정 가능)
  const [showConfigScheme, setShowConfigScheme] = useState(false)
  const [showServiceNetwork, setShowServiceNetwork] = useState(false)
  const [showLoadDesign, setShowLoadDesign] = useState(false)
  const [showNewDesignConfirm, setShowNewDesignConfirm] = useState(false)
  const [showSaveDesignDialog, setShowSaveDesignDialog] = useState(false)
  const [designName, setDesignName] = useState('')
  const [savedDesigns, setSavedDesigns] = useState([])
  const [applyResult, setApplyResult] = useState(null) // APPLY CONFIG 결과 표시용
  const [applyProgress, setApplyProgress] = useState(null) // 진행 상황 표시용
  const [logWindowPos, setLogWindowPos] = useState({ x: undefined, y: undefined }) // 로그 팝업 위치
  const [isDraggingLog, setIsDraggingLog] = useState(false) // 로그 팝업 드래그 중
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 }) // 드래그 오프셋
  const [serviceNetwork, setServiceNetwork] = useState({
    divisions: [
      {
        name: 'GRT',
        l3vsn: 'GRT',
        isDefault: true,
        networks: []
      }
    ]
  })
  const [configScheme, setConfigScheme] = useState({
    hostnameBackbone: 'EX-SDN-BBx',
    hostnameDistribute: 'EX-SDN-DISTx',
    hostnameEdge: 'EX-SDN-L2-x',
    oobMgmtIpBase: '10.120.41.x',
    oobMgmtIpStart: '10.120.41.16',
    clipIpBase: '1.1.1.x',
    loopbackIpBase: '1.1.1.x',
    loopbackIpOffset: '100',
    systemIdBase: '00bb.0000.0xxx',
    nickNameFormat: '0.xx.xx',
    isisArea: '49.0000',
    bVlanPrimary: '4051',
    bVlanRange: '4051-4052',
  })

  // 템플릿에서 x/xx/xxx 치환 함수
  const replacePlaceholders = (template, index) => {
    if (!template) return template
    // xxx 패턴 (16진수 3자리)
    if (template.includes('xxx')) {
      return template.replace(/xxx/g, index.toString(16).padStart(3, '0'))
    }
    // xx 패턴 (16진수 2자리)
    if (template.includes('xx')) {
      return template.replace(/xx/g, index.toString(16).padStart(2, '0'))
    }
    // x 패턴 (10진수)
    if (template.includes('x')) {
      return template.replace(/x/g, index)
    }
    return template
  }

  // IP 주소 동적 생성 (Start IP 기반)
  const generateIpFromStart = (startIp, index) => {
    if (!startIp || !startIp.includes('.')) return startIp
    const parts = startIp.split('.')
    if (parts.length !== 4) return startIp
    const lastOctet = parseInt(parts[3])
    if (isNaN(lastOctet)) return startIp
    // index-1을 더함 (index 1 → +0, index 2 → +1, 등등)
    return `${parts[0]}.${parts[1]}.${parts[2]}.${lastOctet + (index - 1)}`
  }

  // 컴포넌트 기본 설정 생성
  const generateDefaultConfig = (type, index, compsForMgmtIp = null, bbCountHint = null, globalNicknameIndex = null) => {
    let defaultConfig = {}
    if (type === 'Backbone Switch (BCB)') {
      const mgmtIp = configScheme.oobMgmtIpStart
        ? generateIpFromStart(configScheme.oobMgmtIpStart, index)
        : replacePlaceholders(configScheme.oobMgmtIpBase, index)
      const clipIp = replacePlaceholders(configScheme.clipIpBase, index)
      const loopbackIpOffset = isNaN(parseInt(configScheme.loopbackIpOffset)) ? 100 : parseInt(configScheme.loopbackIpOffset)
      const loopbackInterfaceIp = replacePlaceholders(configScheme.loopbackIpBase, loopbackIpOffset + index)
      const hostname = replacePlaceholders(configScheme.hostnameBackbone, index)
      const systemId = replacePlaceholders(configScheme.systemIdBase, globalNicknameIndex || index)
      const nickName = replacePlaceholders(configScheme.nickNameFormat, globalNicknameIndex || index)
      defaultConfig = {
        hostname: hostname,
        oobMgmtIp: `${mgmtIp}/24`,
        defaultRouteNextHop: `10.120.41.254`,
        clipIp: `${clipIp}/32`,
        loopbackIp: `${loopbackInterfaceIp}/32`,
        systemId: systemId,
        nickName: nickName,
        area: configScheme.isisArea,
        bVlanPrimary: configScheme.bVlanPrimary,
        bVlanRange: configScheme.bVlanRange,
        interface1Port: '1/1',
        mltConfig: '',
        dhcpServer1: '192.168.255.53',
        dhcpServer2: '192.168.255.49',
        smltVirtualMac: '00:bb:00:00:01:ff',
        smltPeerSystemId: index === 1 ? '00bb.0000.0200' : '00bb.0000.0100',
        vistVlanId: '4000',
        vistIp: index === 1 ? '30.1.1.1/30' : '30.1.1.2/30',
        lacpKey11: '11',
        lacpAggregation: 'enable',
        lacpTimeout: 'short',
        snmpServerIp: '192.168.255.48',
        snmpUsername: 'extreme',
        accountId: 'admin',
        accountPassword: 'password'
      }
    } else if (type === 'Distribute Switch (BEB)') {
      // DIST: Hostname은 DIST 인덱스로, OOB Mgmt IP/CLIP IP/Loopback IP는 BB+DIST 전체 개수로
      const hostname = replacePlaceholders(configScheme.hostnameDistribute, index)

      // OOB Mgmt IP, CLIP IP, Loopback IP: BB + DIST 전체 개수
      let mgmtIpIndex = index
      let clipIpIndex = index
      if (compsForMgmtIp) {
        const bbCount = bbCountHint !== null ? bbCountHint : compsForMgmtIp.filter(c => c.type === 'Backbone Switch (BCB)').length
        mgmtIpIndex = bbCount + index  // BB 개수 + DIST 인덱스
        clipIpIndex = bbCount + index  // BB 개수 + DIST 인덱스
      }
      const mgmtIp = configScheme.oobMgmtIpStart
        ? generateIpFromStart(configScheme.oobMgmtIpStart, mgmtIpIndex)
        : replacePlaceholders(configScheme.oobMgmtIpBase, mgmtIpIndex)

      const clipIp = replacePlaceholders(configScheme.clipIpBase, clipIpIndex)
      const loopbackIpOffset = isNaN(parseInt(configScheme.loopbackIpOffset)) ? 100 : parseInt(configScheme.loopbackIpOffset)
      const loopbackInterfaceIp = replacePlaceholders(configScheme.loopbackIpBase, loopbackIpOffset + clipIpIndex)
      const systemId = replacePlaceholders(configScheme.systemIdBase, globalNicknameIndex || index)
      const nickName = replacePlaceholders(configScheme.nickNameFormat, globalNicknameIndex || index)
      defaultConfig = {
        hostname: hostname,
        oobMgmtIp: `${mgmtIp}/24`,
        defaultRouteNextHop: `10.120.41.254`,
        clipIp: `${clipIp}/32`,
        loopbackIp: `${loopbackInterfaceIp}/32`,
        systemId: systemId,
        nickName: nickName,
        area: configScheme.isisArea,
        bVlanPrimary: configScheme.bVlanPrimary,
        bVlanRange: configScheme.bVlanRange,
        interface1Port: '1/1',
        interface2Port: '1/2',
        faPort1: '1/23',
        faPort2: '1/24',
        mltConfig: '',
        lacpKey11: '11',
        lacpAggregation: 'enable',
        lacpTimeout: 'short',
        snmpServerIp: '192.168.255.48',
        snmpUsername: 'extreme',
        accountId: 'admin',
        accountPassword: 'password'
      }
    } else if (type === 'Edge (FA Proxy)') {
      // Edge: OOB Mgmt IP는 BB + DIST + Edge 전체 개수로 계산
      let mgmtIpIndex = index
      if (compsForMgmtIp) {
        const bbCount = bbCountHint !== null ? bbCountHint : compsForMgmtIp.filter(c => c.type === 'Backbone Switch (BCB)').length
        const distCount = compsForMgmtIp.filter(c => c.type === 'Distribute Switch (BEB)').length
        mgmtIpIndex = bbCount + distCount + index  // BB + DIST + Edge 인덱스
      }
      const mgmtIp = configScheme.oobMgmtIpStart
        ? generateIpFromStart(configScheme.oobMgmtIpStart, mgmtIpIndex)
        : replacePlaceholders(configScheme.oobMgmtIpBase, mgmtIpIndex)
      const hostname = replacePlaceholders(configScheme.hostnameEdge, index)
      defaultConfig = {
        hostname: hostname,
        oobMgmtIp: `${mgmtIp}/24`,
        defaultRouteGateway: `192.168.2.1`,
        mgmtPorts: '47-48',
        port1Vlan: '100',
        port1Ip: `192.168.100.${10 + index - 1}/24`,
        port2Vlan: '200',
        port2Ip: `192.168.200.${10 + index - 1}/24`,
        mltConfig: '',
        vlan100Name: 'A-NET-Wire',
        vlan100Isid: '20100',
        vlan200Name: 'B-NET-Wire',
        vlan200Isid: '20200',
        radiusServerIp: '192.168.255.49',
        radiusPort: '1812',
        radiusSharedSecret: 'ETS_TAG_SHARED_SECRET',
        netloginPorts: '1-14',
        snmpUsername: 'extreme',
        snmpAuthPassword: 'password',
        snmpPrivPassword: 'password',
        accountId: 'admin',
        accountPassword: 'password'
      }
    }
    return defaultConfig
  }

  // CHANGE SCHEME 적용
  const applyScheme = () => {
    // BB와 DIST를 분리해서 처리 (mgmtIpIndex 계산 정확도 확보)
    const bbComponents = components.filter(c => c.type === 'Backbone Switch (BCB)')
    const distComponents = components.filter(c => c.type === 'Distribute Switch (BEB)')
    const otherComponents = components.filter(c => c.type !== 'Backbone Switch (BCB)' && c.type !== 'Distribute Switch (BEB)')

    // 전역 nickname index (1부터 시작하는 순차 번호)
    let globalNicknameIndex = 0

    const updatedBBComponents = bbComponents.map((component, i) => {
      globalNicknameIndex++
      const localIndex = i + 1
      const newConfig = generateDefaultConfig(component.type, localIndex, components, null, globalNicknameIndex)
      // 기존 mltConfig 보존 (사용자 설정 유지)
      return { ...component, config: { ...newConfig, mltConfig: component.config?.mltConfig || '' } }
    })

    const updatedDistComponents = distComponents.map((component, i) => {
      globalNicknameIndex++
      const localIndex = i + 1
      const newConfig = generateDefaultConfig(component.type, localIndex, components, bbComponents.length, globalNicknameIndex)
      // 기존 mltConfig 보존 (사용자 설정 유지)
      return { ...component, config: { ...newConfig, mltConfig: component.config?.mltConfig || '' } }
    })

    // Edge 등 기타 장비도 설정 생성
    const updatedOtherComponents = otherComponents.map((component, i) => {
      globalNicknameIndex++
      const localIndex = i + 1
      const newConfig = generateDefaultConfig(component.type, localIndex, components, bbComponents.length, globalNicknameIndex)
      return { ...component, config: { ...newConfig, mltConfig: component.config?.mltConfig || '' } }
    })

    const updatedComponents = [...updatedBBComponents, ...updatedDistComponents, ...updatedOtherComponents]

    setComponents(updatedComponents)
    saveToHistory(updatedComponents, connections)
    setShowConfigScheme(false)
  }

  // Undo 히스토리
  const historyRef = useRef([])
  const historyIndexRef = useRef(-1)

  // 현재 상태를 히스토리에 저장
  const saveToHistory = useCallback((comps, conns) => {
    // 현재 인덱스 이후의 히스토리 제거 (새로운 액션 시 redo 불가)
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1)

    // 새로운 상태 추가
    historyRef.current.push({
      components: JSON.parse(JSON.stringify(comps)),
      connections: JSON.parse(JSON.stringify(conns)),
    })
    historyIndexRef.current = historyRef.current.length - 1
  }, [])

  // Ctrl+Z 처리
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        if (historyIndexRef.current > 0) {
          historyIndexRef.current--
          const state = historyRef.current[historyIndexRef.current]
          setComponents(JSON.parse(JSON.stringify(state.components)))
          setConnections(JSON.parse(JSON.stringify(state.connections)))
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // ESC 키로 다이얼로그 닫기
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        // 열려있는 팝업 순서대로 닫기 (가장 최상위부터 우선)
        if (showNewDesignConfirm) setShowNewDesignConfirm(false)
        else if (applyProgress) setApplyProgress(null)
        else if (showServiceNetwork) setShowServiceNetwork(false)
        else if (showConfigScheme) setShowConfigScheme(false)
        else if (showSaveDesignDialog) setShowSaveDesignDialog(false)
        else if (showLoadDesign) setShowLoadDesign(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showConfigScheme, showSaveDesignDialog, showLoadDesign, showServiceNetwork, showNewDesignConfirm, applyProgress])

  // 로그 팝업 드래그 이벤트 처리
  useEffect(() => {
    if (!isDraggingLog) return

    const handleMouseMove = (e) => {
      setLogWindowPos({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      })
    }

    const handleMouseUp = () => {
      setIsDraggingLog(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDraggingLog, dragOffset])

  // 리사이저 이벤트 처리
  useEffect(() => {
    const handleMouseDown = () => setIsResizing(true)
    const handleMouseUp = () => setIsResizing(false)
    const handleMouseMove = (e) => {
      if (!isResizing) return

      const appLayout = document.querySelector('.app-layout')
      if (!appLayout) return

      const rect = appLayout.getBoundingClientRect()
      const newWidth = rect.right - e.clientX

      if (newWidth > 200 && newWidth < 600) {
        setRightPanelWidth(newWidth)
      }
    }

    const resizer = document.querySelector('.resizer')
    if (resizer) {
      resizer.addEventListener('mousedown', handleMouseDown)
    }
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      if (resizer) {
        resizer.removeEventListener('mousedown', handleMouseDown)
      }
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [isResizing])

  const addComponent = useCallback((type, x, y) => {
    // 컴포넌트별 기본 너비 설정
    // BCB: 84px, BEB: 84px (비율 유지하되, 시각적으로 BCB와 비슷한 크기)
    let baseWidth
    if (type === 'Distribute Switch (BEB)') {
      baseWidth = 84  // BCB의 가로 크기와 동일
    } else {
      baseWidth = 84
    }
    const aspectRatio = COMPONENT_ASPECT_RATIOS[type] || 1
    const height = Math.round(baseWidth / aspectRatio)

    // 인덱스 생성: Backbone과 Distribute는 함께 카운트, Edge는 독립적으로
    let index
    // 각 타입별로 독립적으로 카운트
    const sameTypeCount = components.filter(c => c.type === type).length
    index = sameTypeCount + 1

    // 기본 설정값 (컴포넌트마다 고유하게 증가)
    const defaultConfig = generateDefaultConfig(type, index, components)

    const newComponent = {
      id: `${type}-${Date.now()}`,
      type,
      x,
      y,
      width: baseWidth,
      height: height,
      label: type,
      interfaces: { in: '', out: '' },
      iconPath: COMPONENT_ICONS[type],
      config: defaultConfig, // 설정 정보 저장
    }
    const newComponents = [...components, newComponent]
    setComponents(newComponents)
    saveToHistory(newComponents, connections)
    return newComponent.id
  }, [components, connections, configScheme, saveToHistory])

  const updateComponent = useCallback((id, updates, saveHistory = true) => {
    const newComponents = components.map(c => c.id === id ? { ...c, ...updates } : c)
    setComponents(newComponents)
    if (saveHistory) {
      saveToHistory(newComponents, connections)
    }
  }, [components, connections, saveToHistory])

  const deleteComponent = useCallback((id) => {
    const newComponents = components.filter(c => c.id !== id)
    const newConnections = connections.filter(conn => conn.from !== id && conn.to !== id)
    setComponents(newComponents)
    setConnections(newConnections)
    setSelectedComponent(null)
    setSelectedComponents([])
    saveToHistory(newComponents, newConnections)
  }, [components, connections, saveToHistory])

  // 다중 컴포넌트 삭제
  const bulkDeleteComponents = useCallback((ids) => {
    let newComponents = components.filter(c => !ids.includes(c.id))
    let newConnections = connections.filter(conn => !ids.includes(conn.from) && !ids.includes(conn.to))
    setComponents(newComponents)
    setConnections(newConnections)
    setSelectedComponent(null)
    setSelectedComponents([])
    saveToHistory(newComponents, newConnections)
  }, [components, connections, saveToHistory])

  // 다중 연결선 삭제 - MLT 연결이 포함되면 mltConfig도 함께 정리
  const bulkDeleteConnections = useCallback((ids) => {
    const deletingConnections = connections.filter(c => ids.includes(c.id))
    const newConnections = connections.filter(c => !ids.includes(c.id))

    // 삭제되는 MLT 연결에 대해 mltConfig 정리
    let newComponents = components
    deletingConnections.forEach(conn => {
      if (conn.mlt) {
        newComponents = newComponents.map(c => {
          if ((c.id === conn.from || c.id === conn.to) && c.config?.mltConfig) {
            const mltList = c.config.mltConfig.split('|')
              .map(item => {
                const [mlt] = item.split(':')
                return mlt !== conn.mlt ? item : null
              })
              .filter(Boolean)

            const newMltConfig = mltList.join('|')
            return { ...c, config: { ...c.config, mltConfig: newMltConfig } }
          }
          return c
        })
      }
    })

    setConnections(newConnections)
    setComponents(newComponents)
    setSelectedComponents([])
    saveToHistory(newComponents, newConnections)
  }, [connections, components, saveToHistory])

  const addConnection = useCallback((fromId, toId, portInfo = {}) => {
    if (fromId !== toId) {
      const newConnection = {
        id: `conn-${Date.now()}`,
        from: fromId,
        to: toId,
        label: '',
        fromPort: portInfo.fromPort || '',  // 이 링크의 출발점 포트
        toPort: portInfo.toPort || '',      // 이 링크의 도착점 포트
      }
      const newConnections = [...connections, newConnection]
      setConnections(newConnections)
      saveToHistory(components, newConnections)
      return newConnection.id
    }
  }, [connections, components, saveToHistory])

  const updateConnection = useCallback((id, updates) => {
    const newConnections = connections.map(c => c.id === id ? { ...c, ...updates } : c)
    setConnections(newConnections)
    saveToHistory(components, newConnections)
  }, [connections, components, saveToHistory])

  const deleteConnection = useCallback((id) => {
    const newConnections = connections.filter(c => c.id !== id)
    setConnections(newConnections)
    saveToHistory(components, newConnections)
  }, [connections, components, saveToHistory])

  // MLT 연결 삭제 - 컴포넌트의 mltConfig에서도 해당 MLT 항목 제거
  const deleteMLTConnection = useCallback((connectionId, mltNumber, fromCompId, toCompId) => {
    // 연결 삭제
    const newConnections = connections.filter(c => c.id !== connectionId)
    setConnections(newConnections)

    // mltConfig에서 해당 MLT 항목 제거
    const newComponents = components.map(c => {
      if ((c.id === fromCompId || c.id === toCompId) && c.config?.mltConfig) {
        const mltList = c.config.mltConfig.split('|')
          .map(item => {
            const [mlt] = item.split(':')
            return mlt !== mltNumber ? item : null
          })
          .filter(Boolean)

        const newMltConfig = mltList.join('|')
        return { ...c, config: { ...c.config, mltConfig: newMltConfig } }
      }
      return c
    })

    setComponents(newComponents)
    saveToHistory(newComponents, newConnections)
  }, [connections, components, saveToHistory])

  // MLT 설정 - 연결 업데이트와 컴포넌트 업데이트를 한 번에 처리
  const applyMLT = useCallback((connectionId, mltNumber, connectionsToDelete, mltConfigFrom, mltConfigTo, fromCompId, toCompId) => {
    // 연결 업데이트 + 삭제를 한 번에 처리
    const mltLabel = `MLT ${mltNumber}`
    const newConnections = connections
      .map(c => c.id === connectionId
        ? { ...c, mlt: mltNumber, fromPort: mltLabel, toPort: mltLabel }
        : c
      )
      .filter(c => !connectionsToDelete.includes(c.id))

    setConnections(newConnections)
    saveToHistory(newConnections, components)

    // 컴포넌트 업데이트 - 기존 설정과 병합
    const newComponents = components.map(c => {
      if (c.id === fromCompId) {
        const existingConfig = c.config?.mltConfig || ''
        const mergedConfig = existingConfig ? `${existingConfig}|${mltConfigFrom}` : mltConfigFrom
        return { ...c, config: { ...c.config, mltConfig: mergedConfig } }
      }
      if (c.id === toCompId) {
        const existingConfig = c.config?.mltConfig || ''
        const mergedConfig = existingConfig ? `${existingConfig}|${mltConfigTo}` : mltConfigTo
        return { ...c, config: { ...c.config, mltConfig: mergedConfig } }
      }
      return c
    })
    setComponents(newComponents)
  }, [connections, components, saveToHistory])

  // 설정 파일 생성
  const makeConfig = useCallback(() => {
    console.log('[MAKE CONFIG] Starting with components:', components)
    let configText = ''
    let configuredCount = 0

    // 전역 nickname 인덱스 (1부터 시작)
    let globalNicknameIndex = 0

    components.forEach(comp => {
      globalNicknameIndex++ // 각 component마다 증가
      console.log('[MAKE CONFIG] Processing component:', comp)
      // 설정이 없거나 필수 필드가 비어있으면 스킵
      if (!comp.config || Object.keys(comp.config).length === 0) {
        console.log('[MAKE CONFIG] Skipping - no config')
        return
      }

      if (comp.type === 'Backbone Switch (BCB)' || comp.type === 'Distribute Switch (BEB)') {
        // 필수 필드 검증
        if (!comp.config.hostname || !comp.config.oobMgmtIp) {
          return
        }

        const isBB = comp.type === 'Backbone Switch (BCB)'
        const isDIST = comp.type === 'Distribute Switch (BEB)'
        const isEdge = comp.type === 'Edge (FA Proxy)'

        // ==================== 16-STAGE VOSS CONFIGURATION ====================
        configText += `\n================== ${comp.type} (${comp.config.hostname}) ==================\n`
        configText += `enable\nconfig terminal\n\n`

        // ===== STAGE 1: Initialization =====
        configText += `# === STAGE 1: Initialization ===\n`
        configText += `no router isis enable\n`
        configText += `y\n`
        configText += `vlan members remove 1 1/1-1/24\n\n`
        configText += `interface gigabitEthernet 1/1-1/24\n`
        configText += ` no shutdown\n`
        configText += ` no auto-sense enable\n`
        configText += ` no spanning-tree mstp force-port-state enable\n`
        configText += `y\n`
        configText += `exit\n`

        // ===== STAGE 2: Basic Configuration =====
        configText += `# === STAGE 2: Basic Configuration ===\n`
        configText += `prompt ${comp.config.hostname}\n`
        configText += `mgmt oob\n`
        configText += ` ip address ${comp.config.oobMgmtIp}\n`
        configText += ` ip route 0.0.0.0/0 next-hop ${comp.config.defaultRouteNextHop || '10.120.41.254'}\n`
        configText += ` enable\n`
        configText += ` exit\n`
        configText += `mgmt clip\n`
        configText += ` ip address ${comp.config.clipIp}\n`
        configText += ` enable\n`
        configText += ` force-topology-ip\n`
        configText += ` exit\n`
        configText += `interface loopback 1\n`
        configText += ` ip address ${comp.config.loopbackIp}\n`
        configText += ` exit\n\n`

        // ===== STAGE 3: MLT Configuration (if applicable) =====
        if (comp.config.mltConfig) {
          configText += `# === STAGE 3: MLT Configuration ===\n`
          const mltList = comp.config.mltConfig.split('|').map(item => {
            const [mltNumber, ports] = item.split(':')
            return { mltNumber: mltNumber || '', ports: ports || '' }
          }).filter(item => item.mltNumber && item.ports)

          mltList.forEach(mlt => {
            configText += `mlt ${mlt.mltNumber} enable\n\n`
            configText += `interface mlt ${mlt.mltNumber}\n`
            configText += ` lacp enable key ${mlt.mltNumber}\n`
            configText += `exit\n`
            configText += `lacp enable\n\n`
            configText += `interface gigabitEthernet ${mlt.ports}\n`
            configText += ` no shutdown\n`
            configText += ` encapsulation dot1q\n`
            configText += ` lacp key ${mlt.mltNumber} aggregation enable timeout-time short\n`
            configText += ` lacp enable\n`
            configText += `exit\n\n`
          })
          configText += `\n`
        }

        // ===== STAGE 4: SPBM Configuration =====
        configText += `# === STAGE 4: SPBM Configuration ===\n`
        configText += `spbm\n`
        configText += `router isis\n`
        // 동적 system-id 계산: configScheme.systemIdBase를 사용하여 전역 인덱스로 계산
        const dynamicSystemId = configScheme.systemIdBase
          ? replacePlaceholders(configScheme.systemIdBase, globalNicknameIndex)
          : comp.config.systemId
        configText += ` system-id ${dynamicSystemId}\n`
        configText += ` manual-area ${comp.config.area || '49.0000'}\n`
        // Stage 4: Remove /32 from ip-source-address
        const loopbackIpClean = comp.config.loopbackIp.replace('/32', '')
        configText += ` ip-source-address ${loopbackIpClean}\n`
        configText += ` spbm 1\n`
        // 동적 nickname 계산: configScheme.nickNameFormat을 사용하여 전역 인덱스로 계산
        const dynamicNickName = configScheme.nickNameFormat
          ? replacePlaceholders(configScheme.nickNameFormat, globalNicknameIndex)
          : comp.config.nickName
        configText += ` spbm 1 nick-name ${dynamicNickName}\n`
        configText += ` spbm 1 b-vid ${comp.config.bVlanRange || '4051-4052'} primary ${comp.config.bVlanPrimary || '4051'}\n`
        configText += ` spbm 1 ip enable\n`
        configText += ` redistribute direct\n`
        configText += ` redistribute direct enable\n`
        configText += ` exit\n`
        configText += `isis apply redistribute direct\n`
        configText += `vlan create ${comp.config.bVlanPrimary || '4051'} name "B-VLAN-1" type spbm-bvlan\n`
        configText += `vlan create ${comp.config.bVlanRange?.split('-')[1] || '4052'} name "B-VLAN-2" type spbm-bvlan\n\n`

        // ===== STAGE 5: ISIS Interface Enable (NOT on Uplink interfaces) =====
        configText += `# === STAGE 5: ISIS Interface Enable ===\n`
        if (comp.config.interface1Port) {
          configText += `interface gigabitEthernet ${comp.config.interface1Port}\n`
          configText += ` no shutdown\n`
          configText += ` encapsulation dot1q\n`
          // DO NOT enable ISIS on Uplink (1/1)
          if (comp.config.interface1Port !== '1/1') {
            configText += ` isis\n`
            configText += ` isis spbm 1\n`
            configText += ` isis enable\n`
          }
          configText += ` exit\n`
        }
        // Interface2Port도 처리
        if (comp.config.interface2Port && comp.config.interface2Port !== '1/1') {
          configText += `interface gigabitEthernet ${comp.config.interface2Port}\n`
          configText += ` no shutdown\n`
          configText += ` encapsulation dot1q\n`
          configText += ` isis\n`
          configText += ` isis spbm 1\n`
          configText += ` isis enable\n`
          configText += ` exit\n`
        }
        // MLT 인터페이스 ISIS 설정
        if (comp.config.mltConfig) {
          const mltList = comp.config.mltConfig.split('|').map(item => {
            const [mltNumber, ports] = item.split(':')
            return { mltNumber: mltNumber || '', ports: ports || '' }
          }).filter(item => item.mltNumber && item.ports)

          mltList.forEach(mlt => {
            configText += `interface mlt ${mlt.mltNumber}\n`
            configText += ` no shutdown\n`
            configText += ` isis\n`
            configText += ` isis spbm 1\n`
            configText += ` isis enable\n`
            configText += ` exit\n`
          })
        }

        // Backbone/Distribute 스위치 간 연결 인터페이스
        const connectedBBDistPorts = new Set()
        connections.forEach(conn => {
          let isBackboneToDistConnection = false
          let port = null

          if (comp.type === 'Backbone Switch (BCB)' &&
              components.find(c => c.id === conn.to)?.type === 'Distribute Switch (BEB)' &&
              conn.from === comp.id) {
            isBackboneToDistConnection = true
            port = conn.fromPort
          }

          if (comp.type === 'Distribute Switch (BEB)' &&
              components.find(c => c.id === conn.from)?.type === 'Backbone Switch (BCB)' &&
              conn.to === comp.id) {
            isBackboneToDistConnection = true
            port = conn.toPort
          }

          if (isBackboneToDistConnection && port) {
            connectedBBDistPorts.add(port)
          }
        })

        connectedBBDistPorts.forEach(port => {
          // Skip if already processed in interface1Port or interface2Port
          if (comp.config.interface1Port === port || comp.config.interface2Port === port) {
            return
          }
          configText += `interface gigabitEthernet ${port}\n`
          configText += ` no shutdown\n`
          configText += ` encapsulation dot1q\n`
          if (port !== '1/1') {
            configText += ` isis\n`
            configText += ` isis spbm 1\n`
            configText += ` isis enable\n`
          }
          configText += ` exit\n`
        })

        // ===== STAGE 6: VIST/SMLT Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 6: VIST/SMLT Configuration ===\n`
          if (comp.config.smltVirtualMac) {
            const vistVlanId = comp.config.vistVlanId || '4000'
            configText += `vlan create ${vistVlanId} name "VIST-VLAN" type port-mstprstp 0\n`
            configText += `vlan i-sid ${vistVlanId} ${comp.config.vistIsid || '10014000'}\n\n`
            configText += `interface vlan ${vistVlanId}\n`
            configText += ` ip address ${(comp.config.vistIp || '30.1.1.1').split('/')[0]} 255.255.255.252\n`
            configText += ` exit\n\n`

            // Peer IP: 다른 BB 장비의 vistIp 자동 선택
            const otherBB = components.find(c =>
              c.type === 'Backbone Switch (BCB)' &&
              c.id !== comp.id &&
              c.config &&
              c.config.vistIp
            )
            const peerIp = otherBB ? otherBB.config.vistIp.split('/')[0] : '30.1.1.2'
            configText += `virtual-ist peer-ip ${peerIp} vlan ${vistVlanId}\n\n`
            configText += `router isis\n`
            configText += ` spbm 1 smlt-virtual-bmac ${comp.config.smltVirtualMac}\n`
            configText += ` spbm 1 smlt-peer-system-id ${comp.config.smltPeerSystemId}\n`
            configText += ` exit\n\n`
            configText += `router isis enable\n\n`
          }
        }

        // ===== STAGE 7: SMLT Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 7: SMLT Configuration ===\n`
          const smltMltId = comp.config.smltMltId || '10'
          configText += `mlt ${smltMltId} enable\n\n`
          configText += `interface mlt ${smltMltId}\n`
          configText += ` no shutdown\n`
          configText += ` smlt\n`
          configText += ` isis\n`
          configText += ` isis spbm 1\n`
          configText += ` isis enable\n`
          configText += ` lacp enable key ${smltMltId}\n`
          configText += ` exit\n\n`
          configText += `interface ${comp.config.smltInterface || 'gigabitEthernet 1/1'}\n`
          configText += ` encapsulation dot1q\n`
          configText += ` no shutdown\n`
          configText += ` lacp key ${smltMltId} aggregation enable timeout-time short\n`
          configText += ` lacp enable\n`
          configText += ` exit\n\n`
          configText += `lacp smlt-sys-id ${comp.config.smltVirtualMac}\n`
          configText += `lacp enable\n\n`
        }

        // ===== STAGE 8: FA Server Configuration (DIST only) =====
        if (isDIST) {
          configText += `# === STAGE 8: FA Server Configuration (DIST) ===\n`
          configText += `router isis enable\n\n`
          configText += `interface gigabitethernet 1/23-1/24\n`
          configText += ` fa\n`
          configText += ` fa enable\n`
          configText += ` no fa message-authentication\n`
          configText += ` no shutdown\n`
          configText += ` exit\n\n`
        }

        // ===== STAGE 9: VRF Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 9: VRF Configuration ===\n`
          if (serviceNetwork.divisions && serviceNetwork.divisions.length > 0) {
            serviceNetwork.divisions.forEach(division => {
              if (division.isDefault) return
              const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
              const vrfId = division.vrfId
              configText += `ip vrf ${vrfName} vrfid ${vrfId}\n\n`
              configText += `router vrf ${vrfName}\n`
              configText += ` ipvpn\n`
              configText += ` i-sid ${division.l3VsnIsid}\n`
              configText += ` ipvpn enable\n`
              configText += ` isis redistribute direct\n`
              configText += ` isis redistribute direct enable\n`
              configText += ` exit\n\n`
              configText += `isis apply redistribute direct vrf ${vrfName}\n\n`
            })
          }
        }

        // ===== STAGE 10: Route Suppression (BB only) =====
        if (isBB) {
          configText += `# === STAGE 10: Route Suppression ===\n`
          configText += `ip prefix-list "IST" ${comp.config.vistIp?.split('/')[0] || '30.1.1.0'}/30\n\n`
          configText += `route-map "suppressIST" 1\n`
          configText += ` no permit\n`
          configText += ` enable\n`
          configText += ` match network "IST"\n`
          configText += `exit\n\n`
          configText += `route-map "suppressIST" 2\n`
          configText += ` enable\n`
          configText += `exit\n\n`
          configText += `router isis\n`
          configText += ` redistribute direct route-map "suppressIST"\n`
          configText += `exit\n\n`
          configText += `isis apply redistribute direct\n\n`
        }

        // ===== STAGE 11: Service Network VLAN/Interface Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 11: Service Network VLAN/Interface Configuration ===\n`
          if (serviceNetwork.divisions && serviceNetwork.divisions.length > 0) {
            serviceNetwork.divisions.forEach(division => {
              division.networks?.forEach(network => {
                if (network.vlan && !network.uplink) {
                  const vlanName = network.remark || `VLAN-${network.vlan}`
                  configText += `vlan create ${network.vlan} name "${vlanName}" type port-mstprstp 0\n`
                  if (network.l2vsn) {
                    configText += `vlan i-sid ${network.vlan} ${network.l2vsn}\n`
                  }
                }
              })
            })

            const bbCount = components.filter(c => c.type === 'Backbone Switch (BCB)').length
            const bbIndex = components.filter(c => c.type === 'Backbone Switch (BCB)').findIndex(c => c.id === comp.id)
            const equipmentHostPart = 2 + bbIndex

            serviceNetwork.divisions.forEach(division => {
              division.networks?.forEach(network => {
                if (network.vlan && !network.uplink && network.subnet) {
                  const match = network.subnet.match(/^([\d.]+?)(\d+)\/(\d+)$/)
                  if (match) {
                    const baseIp = match[1]
                    const cidr = match[3]
                    const ip = baseIp + equipmentHostPart
                    const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
                    configText += `interface vlan ${network.vlan}\n`
                    if (!division.isDefault) {
                      configText += ` vrf ${vrfName}\n`
                    }
                    configText += ` ip address ${ip}/${cidr}\n`
                    configText += ` ip dhcp-relay\n`
                    // VRRP backup-master enable is required
                    configText += ` ip vrrp version ${comp.config.vrrpVersion || '3'}\n`
                    configText += ` ip vrrp address ${network.vlan} ${baseIp}1\n`
                    configText += ` ip vrrp ${network.vlan} backup-master enable\n`
                    configText += ` ip vrrp ${network.vlan} holddown-timer ${comp.config.vrrpHolddownTimer || '60'}\n`
                    configText += ` ip vrrp ${network.vlan} priority ${comp.config.vrrpPriority || '200'}\n`
                    configText += ` ip vrrp ${network.vlan} enable\n`
                    configText += ` exit\n`
                  }
                }
              })
            })
          }
          configText += `\n`
        }

        // ===== STAGE 12: Uplink Interface Configuration =====
        configText += `# === STAGE 12: Uplink Interface Configuration ===\n`
        configText += `vlan create 255 name "GRT-uplink" type port-mstprstp 0\n`
        configText += `vlan i-sid 255 20255\n`
        configText += `vlan mlt 255 10\n`
        configText += `vlan members 255 1/1 portmember\n\n`
        configText += `interface vlan 255\n`
        configText += ` ip address 192.168.255.2 255.255.255.0\n`
        configText += ` ip vrrp version 3\n`
        configText += ` ip vrrp address 255 192.168.255.1\n`
        configText += ` ip vrrp 255 backup-master enable\n`
        configText += ` ip vrrp 255 holddown-timer 60\n`
        configText += ` ip vrrp 255 priority 200\n`
        configText += ` ip vrrp 255 enable\n`
        configText += ` exit\n\n`
        configText += `vlan create 134 name "A-NET-uplink" type port-mstprstp 0\n`
        configText += `vlan i-sid 134 20134\n`
        configText += `vlan mlt 134 10\n`
        configText += `vlan members 134 1/1 portmember\n\n`
        configText += `interface vlan 134\n`
        configText += ` vrf a-net\n`
        configText += ` ip address 192.168.134.2 255.255.255.0\n`
        configText += ` ip vrrp version 3\n`
        configText += ` ip vrrp address 134 192.168.134.1\n`
        configText += ` ip vrrp 134 backup-master enable\n`
        configText += ` ip vrrp 134 holddown-timer 60\n`
        configText += ` ip vrrp 134 priority 200\n`
        configText += ` ip vrrp 134 enable\n`
        configText += ` exit\n\n`
        configText += `vlan create 234 name "B-NET-uplink" type port-mstprstp 0\n`
        configText += `vlan i-sid 234 20234\n`
        configText += `vlan mlt 234 10\n`
        configText += `vlan members 234 1/1 portmember\n\n`
        configText += `interface vlan 234\n`
        configText += ` vrf b-net\n`
        configText += ` ip address 192.168.234.2 255.255.255.0\n`
        configText += ` ip vrrp version 3\n`
        configText += ` ip vrrp address 234 192.168.234.1\n`
        configText += ` ip vrrp 234 backup-master enable\n`
        configText += ` ip vrrp 234 holddown-timer 60\n`
        configText += ` ip vrrp 234 priority 200\n`
        configText += ` ip vrrp 234 enable\n`
        configText += ` exit\n\n`
        configText += `ip route 0.0.0.0/0 192.168.253.254 weight 1\n\n`
        configText += `router isis\n`
        configText += ` redistribute static\n`
        configText += ` redistribute static enable\n`
        configText += `exit\n\n`
        configText += `isis apply redistribute static\n\n`
        configText += `router vrf a-net\n`
        configText += ` ip route 0.0.0.0/0 192.168.134.254 weight 1\n`
        configText += ` exit\n\n`
        configText += `router vrf b-net\n`
        configText += ` ip route 0.0.0.0/0 192.168.234.254 weight 1\n`
        configText += ` exit\n\n`

        // ===== STAGE 13: DHCP Relay Configuration (BB only) =====
        if (isBB && serviceNetwork.divisions) {
          configText += `# === STAGE 13: DHCP Relay Configuration ===\n`
          const bbIndex = components.filter(c => c.type === 'Backbone Switch (BCB)').findIndex(c => c.id === comp.id)
          const equipmentHostPart12 = 2 + bbIndex
          serviceNetwork.divisions.forEach(division => {
            if (division.isDefault) return
            const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
            configText += `router vrf ${vrfName}\n`
            division.networks?.forEach(network => {
              if (network.vlan && network.subnet) {
                const match = network.subnet.match(/^([\d.]+?)(\d+)\/(\d+)$/)
                if (match) {
                  const baseIp = match[1]
                  const cidr = match[3]
                  const vlanIp = baseIp + equipmentHostPart12
                  if (comp.config.dhcpServer1) {
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer1}\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer1} enable\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer1} mode bootp_dhcp\n`
                  }
                  if (comp.config.dhcpServer2) {
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer2}\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer2} enable\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer2} mode bootp_dhcp\n`
                  }
                }
              }
            })
            configText += ` exit\n\n`
          })
        }

        // ===== STAGE 14: Route Leaking Configuration (BB only) =====
        if (isBB && serviceNetwork.divisions) {
          configText += `# === STAGE 14: Route Leaking Configuration ===\n`
          serviceNetwork.divisions.forEach(division => {
            if (!division.isDefault) {
              configText += `ip isid-list "a-b-net" ${division.l3VsnIsid}\n`
            }
          })
          configText += `\n`
          configText += `router isis\n`
          configText += ` accept isid-list "a-b-net" enable\n`
          configText += `exit\n\n`
          configText += `isis apply accept\n\n`

          serviceNetwork.divisions.forEach(division => {
            if (division.isDefault) return
            const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
            configText += `router vrf ${vrfName}\n`
            configText += ` ip prefix-list "grt_shared" 192.168.255.0/24\n`
            configText += ` route-map "accept-grt_shared" 1\n`
            configText += `    match network "grt_shared"\n`
            configText += `    enable\n`
            configText += ` exit\n`
            configText += ` route-map "accept-grt_shared" 2\n`
            configText += `    no permit\n`
            configText += `    enable\n`
            configText += ` exit\n`
            configText += ` isis accept i-sid 0 route-map "accept-grt_shared"\n`
            configText += ` isis accept i-sid 0 enable\n`
            configText += `exit\n\n`
            configText += `isis apply accept vrf ${vrfName}\n\n`
          })
        }

        // ===== STAGE 15: Edge Switch Configuration (Edge only - EXOS syntax) =====
        if (isEdge) {
          configText += `# === STAGE 15: Edge Switch Configuration ===\n`
          configText += `configure snmp sysName ${comp.config.hostname}\n\n`
          configText += `configure vlan default delete ports all\n\n`
          configText += `configure vlan Mgmt ipaddress ${comp.config.oobMgmtIp}\n`
          configText += `configure iproute add default ${comp.config.defaultRouteNextHop || '10.120.41.254'} vr VR-Mgmt\n\n`
          if (serviceNetwork.divisions && serviceNetwork.divisions.length > 0) {
            let vlanNum = 111
            serviceNetwork.divisions.forEach(division => {
              division.networks?.forEach(network => {
                if (network.vlan) {
                  const vlanTag = vlanNum
                  configText += `create vlan V${vlanTag}\n`
                  configText += `configure vlan V${vlanTag} tag ${vlanTag}\n`
                  configText += `configure vlan V${vlanTag} ipaddress ${network.subnet?.split('/')[0] || '192.168.' + vlanNum + '.10'} ${network.subnet?.includes('/') ? '255.255.255.0' : ''}\n`
                  configText += `enable ipforwarding vlan V${vlanTag}\n`
                  configText += `configure vlan V${vlanTag} add nsi ${network.l2vsn || (200 + vlanNum)}\n\n`
                  vlanNum += 100
                }
              })
            })
          }
        }

        // ===== STAGE 16: SNMP Configuration =====
        configText += `# === STAGE 16: SNMP Configuration ===\n`
        configText += `snmp-server view ALL 1\n\n`
        configText += `snmp-server group extreme "" auth-priv read-view ALL write-view ALL notify-view ALL\n\n`
        configText += `snmp-server host ${comp.config.snmpServerIp || '192.168.255.48'} v3 authpriv ${comp.config.snmpUsername || 'extreme'}\n\n`
        configText += `snmp-server user ${comp.config.snmpUsername || 'extreme'} group extreme md5 des\n`
        configText += `password\n`
        configText += `password\n\n`

        // Closing
        configText += `ip ecmp\n`
        configText += `ip ecmp max-path 8\n`
        configText += `exit\n\n`

        configuredCount++
      } else if (comp.type === 'Edge (FA Proxy)') {
        // 필수 필드 검증
        if (!comp.config.hostname || !comp.config.oobMgmtIp) {
          return
        }

        // EXOS 기반 설정 - 단순화된 버전
        configText += `\n================== ${comp.type} (${comp.config.hostname}) ==================\n\n`

        configText += `# === Simplified EXOS Configuration ===\n`
        configText += `configure snmp sysName ${comp.config.hostname}\n`
        configText += `configure vlan default delete ports all\n`
        configText += `configure vlan Default add ports ${comp.config.mgmtPorts || '47-48'} untagged\n`
        configText += `configure vlan Default ipaddress ${comp.config.oobMgmtIp}\n`
        configText += `configure iproute add default ${comp.config.defaultRouteGateway || '192.168.2.1'}\n\n`

        configText += `# === Data VLAN Configuration ===\n`
        if (comp.config.vlan100Name) {
          configText += `create vlan ${comp.config.vlan100Name}\n`
          configText += `configure vlan ${comp.config.vlan100Name} tag ${comp.config.port1Vlan || '100'}\n`
          configText += `configure vlan ${comp.config.vlan100Name} ipaddress ${comp.config.port1Ip || '192.168.100.10/24'}\n`
          configText += `enable ipforwarding vlan ${comp.config.vlan100Name}\n`
          configText += `configure vlan ${comp.config.vlan100Name} add nsi ${comp.config.vlan100Isid || '20100'}\n\n`
        }
        if (comp.config.vlan200Name) {
          configText += `create vlan ${comp.config.vlan200Name}\n`
          configText += `configure vlan ${comp.config.vlan200Name} tag ${comp.config.port2Vlan || '200'}\n`
          configText += `configure vlan ${comp.config.vlan200Name} ipaddress ${comp.config.port2Ip || '192.168.200.10/24'}\n`
          configText += `enable ipforwarding vlan ${comp.config.vlan200Name}\n`
          configText += `configure vlan ${comp.config.vlan200Name} add nsi ${comp.config.vlan200Isid || '20200'}\n\n`
        }

        configText += `# === RADIUS Configuration ===\n`
        configText += `configure radius netlogin 1 server ${comp.config.radiusServerIp || '192.168.255.49'} ${comp.config.radiusPort || '1812'} client-ip ${comp.config.oobMgmtIp?.split('/')[0]}\n`
        configText += `configure radius 1 shared-secret ${comp.config.radiusSharedSecret || 'ETS_TAG_SHARED_SECRET'}\n`
        configText += `enable radius\n`
        configText += `enable radius netlogin\n`
        configText += `enable netlogin ports ${comp.config.netloginPorts || '1-14'} dot1x\n`
        configText += `enable netlogin ports ${comp.config.netloginPorts || '1-14'} mac\n\n`

        configText += `# === SNMPv3 Configuration ===\n`
        configText += `configure snmpv3 add user ${comp.config.snmpUsername || 'extreme'} authentication md5 privacy des\n`
        configText += `configure snmpv3 add group ${comp.config.snmpUsername || 'extreme'} user ${comp.config.snmpUsername || 'extreme'} sec-model usm\n`
        configText += `enable snmp access\n\n`

        configuredCount++
      }
    })

    if (configuredCount === 0) {
      alert('설정된 장비가 없습니다. 먼저 장비를 더블클릭하여 설정해주세요.')
      return
    }

    // 서버에 파일 저장 시도 (서버에서 폴더명 생성 후 파일명 결정)
    fetch('http://localhost:3001/api/save-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content: configText
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert(`설정 파일이 저장되었습니다.\n폴더: Results/${data.folder}\n파일: ${data.filename}`)
        } else {
          // 서버 저장 실패 시 다운로드로 대체
          console.warn('API 저장 실패, 다운로드로 진행:', data.error)
          downloadConfig(configText, `fabric-config_${Date.now()}.txt`)
        }
      })
      .catch(err => {
        console.warn('API 연결 실패, 다운로드로 진행:', err)
        downloadConfig(configText, `fabric-config_${Date.now()}.txt`)
      })

    function downloadConfig(text, name) {
      const element = document.createElement('a')
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text))
      element.setAttribute('download', name)
      element.style.display = 'none'
      document.body.appendChild(element)
      element.click()
      document.body.removeChild(element)
    }
  }, [components, serviceNetwork])

  // 설정 적용 (SSH를 통한 원격 장비 설정)
  const applyConfig = useCallback(() => {
    console.log('[APPLY CONFIG] Starting applyConfig function')
    console.log('[APPLY CONFIG] Total components:', components.length)

    // 진행 상황 초기화
    setApplyProgress({
      status: 'running',
      logs: ['🔄 각 장비별 설정 파일 생성 중...'],
      completed: 0,
      total: components.length
    })

    const deviceConfigs = []

    // 전역 nickname 인덱스 (1부터 시작)
    let globalNicknameIndex = 0

    components.forEach((comp, idx) => {
      globalNicknameIndex++ // 각 component마다 증가
      console.log(`[APPLY CONFIG] Processing component ${idx}:`, comp.name, 'Type:', comp.type)
      if (!comp.config || !comp.config.hostname) {
        console.log(`[APPLY CONFIG] Skipping component ${idx}: no config or hostname`)
        return
      }

      // OOB Mgmt IP 확인
      let oobMgmtIp = comp.config.oobMgmtIp
      if (!oobMgmtIp) {
        console.warn(`${comp.config.hostname}: OOB Mgmt IP가 설정되지 않았습니다.`)
        return
      }

      // CIDR 표기법에서 IP 주소만 추출 (예: "10.120.41.1/24" -> "10.120.41.1")
      const ipOnly = oobMgmtIp.split('/')[0]
      console.log(`[APPLY CONFIG] Component ${idx} has OOB IP: ${oobMgmtIp} (IP only: ${ipOnly})`)

      let configText = ''

      // BCB/BEB 장비 처리
      if (comp.type === 'Backbone Switch (BCB)' || comp.type === 'Distribute Switch (BEB)') {
        const isBB = comp.type === 'Backbone Switch (BCB)'
        const isDIST = comp.type === 'Distribute Switch (BEB)'
        const isEdge = comp.type === 'Edge (FA Proxy)'

        // ==================== 16-STAGE VOSS CONFIGURATION ====================
        configText = `enable\nconfig terminal\n\n`

        // ===== STAGE 1: Initialization =====
        configText += `# === STAGE 1: Initialization ===\n`
        configText += `no router isis enable\n`
        configText += `y\n`
        configText += `vlan members remove 1 1/1-1/24\n\n`
        configText += `interface gigabitEthernet 1/1-1/24\n`
        configText += ` no shutdown\n`
        configText += ` no auto-sense enable\n`
        configText += ` no spanning-tree mstp force-port-state enable\n`
        configText += `y\n`
        configText += `exit\n`

        // ===== STAGE 2: Basic Configuration =====
        configText += `# === STAGE 2: Basic Configuration ===\n`
        configText += `prompt ${comp.config.hostname}\n`
        configText += `mgmt oob\n`
        configText += ` ip address ${oobMgmtIp}\n`
        configText += ` ip route 0.0.0.0/0 next-hop ${comp.config.oobDefaultGateway || '10.120.41.254'}\n`
        configText += ` enable\n`
        configText += ` exit\n`
        configText += `mgmt clip\n`
        configText += ` ip address ${comp.config.clipIp || comp.config.mgmtClipIp}\n`
        configText += ` enable\n`
        configText += ` force-topology-ip\n`
        configText += ` exit\n`
        configText += `interface loopback 1\n`
        configText += ` ip address ${comp.config.loopbackIp || '1.1.1.101/32'}\n`
        configText += ` exit\n\n`

        // ===== STAGE 3: MLT Configuration (if applicable) =====
        if (comp.config.mltConfig) {
          configText += `# === STAGE 3: MLT Configuration ===\n`
          const mltList = comp.config.mltConfig.split('|').map(item => {
            const [mltNumber, ports] = item.split(':')
            return { mltNumber: mltNumber || '', ports: ports || '' }
          }).filter(item => item.mltNumber && item.ports)

          mltList.forEach(mlt => {
            configText += `mlt ${mlt.mltNumber} enable\n\n`
            configText += `interface mlt ${mlt.mltNumber}\n`
            configText += ` lacp enable key ${mlt.mltNumber}\n`
            configText += `exit\n`
            configText += `lacp enable\n\n`
            configText += `interface gigabitEthernet ${mlt.ports}\n`
            configText += ` no shutdown\n`
            configText += ` encapsulation dot1q\n`
            configText += ` lacp key ${mlt.mltNumber} aggregation enable timeout-time short\n`
            configText += ` lacp enable\n`
            configText += `exit\n\n`
          })
          configText += `\n`
        }

        // ===== STAGE 4: SPBM Configuration =====
        configText += `# === STAGE 4: SPBM Configuration ===\n`
        configText += `spbm\n`
        configText += `router isis\n`
        configText += ` system-id ${comp.config.systemId || '0.0.0'}\n`
        configText += ` manual-area ${comp.config.isisArea || '49.0000'}\n`
        // Stage 4: Remove /32 from ip-source-address
        const loopbackIpClean = (comp.config.loopbackIp || '1.1.1.101/32').replace('/32', '')
        configText += ` ip-source-address ${loopbackIpClean}\n`
        configText += ` spbm 1\n`
        // 동적 nickname 계산: configScheme.nickNameFormat을 사용하여 전역 인덱스로 계산
        const applyDynamicNickName = configScheme.nickNameFormat
          ? replacePlaceholders(configScheme.nickNameFormat, globalNicknameIndex)
          : (comp.config.spbmNickname || comp.config.nickName || '0.01.01')
        configText += ` spbm 1 nick-name ${applyDynamicNickName}\n`
        configText += ` spbm 1 b-vid ${comp.config.spbmBVid || '4051-4052'} primary ${comp.config.spbmPrimaryBVid || '4051'}\n`
        configText += ` spbm 1 ip enable\n`
        configText += ` redistribute direct\n`
        configText += ` redistribute direct enable\n`
        configText += ` exit\n`
        configText += `isis apply redistribute direct\n`
        configText += `vlan create 4051 name "B-VLAN-1" type spbm-bvlan\n`
        configText += `vlan create 4052 name "B-VLAN-2" type spbm-bvlan\n\n`

        // ===== STAGE 5: ISIS Interface Enable (NOT on Uplink interfaces) =====
        configText += `# === STAGE 5: ISIS Interface Enable ===\n`
        if (comp.config.interface1Port) {
          configText += `interface gigabitEthernet ${comp.config.interface1Port}\n`
          configText += ` no shutdown\n`
          configText += ` encapsulation dot1q\n`
          // DO NOT enable ISIS on Uplink (1/1)
          if (comp.config.interface1Port !== '1/1') {
            configText += ` isis\n`
            configText += ` isis spbm 1\n`
            configText += ` isis enable\n`
          }
          configText += ` exit\n`
        }
        // Interface2Port도 처리
        if (comp.config.interface2Port && comp.config.interface2Port !== '1/1') {
          configText += `interface gigabitEthernet ${comp.config.interface2Port}\n`
          configText += ` no shutdown\n`
          configText += ` encapsulation dot1q\n`
          configText += ` isis\n`
          configText += ` isis spbm 1\n`
          configText += ` isis enable\n`
          configText += ` exit\n`
        }
        // MLT 인터페이스 ISIS 설정
        if (comp.config.mltConfig) {
          const mltList = comp.config.mltConfig.split('|').map(item => {
            const [mltNumber, ports] = item.split(':')
            return { mltNumber: mltNumber || '', ports: ports || '' }
          }).filter(item => item.mltNumber && item.ports)

          mltList.forEach(mlt => {
            configText += `interface mlt ${mlt.mltNumber}\n`
            configText += ` no shutdown\n`
            configText += ` isis\n`
            configText += ` isis spbm 1\n`
            configText += ` isis enable\n`
            configText += ` exit\n`
          })
        }

        // Backbone/Distribute 스위치 간 연결 인터페이스
        const connectedBBDistPorts = new Set()
        connections.forEach(conn => {
          let isBackboneToDistConnection = false
          let port = null

          if (comp.type === 'Backbone Switch (BCB)' &&
              components.find(c => c.id === conn.to)?.type === 'Distribute Switch (BEB)' &&
              conn.from === comp.id) {
            isBackboneToDistConnection = true
            port = conn.fromPort
          }

          if (comp.type === 'Distribute Switch (BEB)' &&
              components.find(c => c.id === conn.from)?.type === 'Backbone Switch (BCB)' &&
              conn.to === comp.id) {
            isBackboneToDistConnection = true
            port = conn.toPort
          }

          if (isBackboneToDistConnection && port) {
            connectedBBDistPorts.add(port)
          }
        })

        connectedBBDistPorts.forEach(port => {
          // Skip if already processed in interface1Port or interface2Port
          if (comp.config.interface1Port === port || comp.config.interface2Port === port) {
            return
          }
          configText += `interface gigabitEthernet ${port}\n`
          configText += ` no shutdown\n`
          configText += ` encapsulation dot1q\n`
          if (port !== '1/1') {
            configText += ` isis\n`
            configText += ` isis spbm 1\n`
            configText += ` isis enable\n`
          }
          configText += ` exit\n`
        })

        // ===== STAGE 6: VIST/SMLT Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 6: VIST/SMLT Configuration ===\n`
          if (comp.config.smltVirtualMac) {
            const vistVlanId = comp.config.vistVlanId || '4000'
            configText += `vlan create ${vistVlanId} name "VIST-VLAN" type port-mstprstp 0\n`
            configText += `vlan i-sid ${vistVlanId} ${comp.config.vistIsid || '10014000'}\n\n`
            configText += `interface vlan ${vistVlanId}\n`
            configText += ` ip address ${(comp.config.vistIp || '30.1.1.1').split('/')[0]} 255.255.255.252\n`
            configText += ` exit\n\n`

            // Peer IP: 다른 BB 장비의 vistIp 자동 선택
            const otherBB = components.find(c =>
              c.type === 'Backbone Switch (BCB)' &&
              c.id !== comp.id &&
              c.config &&
              c.config.vistIp
            )
            const peerIp = otherBB ? otherBB.config.vistIp.split('/')[0] : '30.1.1.2'
            configText += `virtual-ist peer-ip ${peerIp} vlan ${vistVlanId}\n\n`
            configText += `router isis\n`
            configText += ` spbm 1 smlt-virtual-bmac ${comp.config.smltVirtualMac}\n`
            configText += ` spbm 1 smlt-peer-system-id ${comp.config.smltPeerSystemId}\n`
            configText += ` exit\n\n`
            configText += `router isis enable\n\n`
          }
        }

        // ===== STAGE 7: SMLT Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 7: SMLT Configuration ===\n`
          const smltMltId = comp.config.smltMltId || '10'
          configText += `mlt ${smltMltId} enable\n\n`
          configText += `interface mlt ${smltMltId}\n`
          configText += ` no shutdown\n`
          configText += ` smlt\n`
          configText += ` isis\n`
          configText += ` isis spbm 1\n`
          configText += ` isis enable\n`
          configText += ` lacp enable key ${smltMltId}\n`
          configText += ` exit\n\n`
          configText += `interface ${comp.config.smltInterface || 'gigabitEthernet 1/1'}\n`
          configText += ` encapsulation dot1q\n`
          configText += ` no shutdown\n`
          configText += ` lacp key ${smltMltId} aggregation enable timeout-time short\n`
          configText += ` lacp enable\n`
          configText += ` exit\n\n`
          configText += `lacp smlt-sys-id ${comp.config.smltVirtualMac}\n`
          configText += `lacp enable\n\n`
        }

        // ===== STAGE 8: FA Server Configuration (DIST only) =====
        if (isDIST) {
          configText += `# === STAGE 8: FA Server Configuration (DIST) ===\n`
          configText += `router isis enable\n\n`
          configText += `interface gigabitethernet 1/23-1/24\n`
          configText += ` fa\n`
          configText += ` fa enable\n`
          configText += ` no fa message-authentication\n`
          configText += ` no shutdown\n`
          configText += ` exit\n\n`
        }

        // ===== STAGE 9: VRF Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 9: VRF Configuration ===\n`
          if (serviceNetwork.divisions && serviceNetwork.divisions.length > 0) {
            serviceNetwork.divisions.forEach(division => {
              if (division.isDefault) return
              const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
              const vrfId = division.vrfId
              configText += `ip vrf ${vrfName} vrfid ${vrfId}\n\n`
              configText += `router vrf ${vrfName}\n`
              configText += ` ipvpn\n`
              configText += ` i-sid ${division.l3VsnIsid}\n`
              configText += ` ipvpn enable\n`
              configText += ` isis redistribute direct\n`
              configText += ` isis redistribute direct enable\n`
              configText += ` exit\n\n`
              configText += `isis apply redistribute direct vrf ${vrfName}\n\n`
            })
          }
        }

        // ===== STAGE 10: Route Suppression (BB only) =====
        if (isBB) {
          configText += `# === STAGE 10: Route Suppression ===\n`
          configText += `ip prefix-list "IST" ${comp.config.vistIp?.split('/')[0] || '30.1.1.0'}/30\n\n`
          configText += `route-map "suppressIST" 1\n`
          configText += ` no permit\n`
          configText += ` enable\n`
          configText += ` match network "IST"\n`
          configText += `exit\n\n`
          configText += `route-map "suppressIST" 2\n`
          configText += ` enable\n`
          configText += `exit\n\n`
          configText += `router isis\n`
          configText += ` redistribute direct route-map "suppressIST"\n`
          configText += `exit\n\n`
          configText += `isis apply redistribute direct\n\n`
        }

        // ===== STAGE 11: Service Network VLAN/Interface Configuration (BB only) =====
        if (isBB) {
          configText += `# === STAGE 11: Service Network VLAN/Interface Configuration ===\n`
          if (serviceNetwork.divisions && serviceNetwork.divisions.length > 0) {
            serviceNetwork.divisions.forEach(division => {
              division.networks?.forEach(network => {
                if (network.vlan && !network.uplink) {
                  const vlanName = network.remark || `VLAN-${network.vlan}`
                  configText += `vlan create ${network.vlan} name "${vlanName}" type port-mstprstp 0\n`
                  if (network.l2vsn) {
                    configText += `vlan i-sid ${network.vlan} ${network.l2vsn}\n`
                  }
                }
              })
            })

            const bbCount = components.filter(c => c.type === 'Backbone Switch (BCB)').length
            const bbIndex = components.filter(c => c.type === 'Backbone Switch (BCB)').findIndex(c => c.id === comp.id)
            const equipmentHostPart = 2 + bbIndex

            serviceNetwork.divisions.forEach(division => {
              division.networks?.forEach(network => {
                if (network.vlan && !network.uplink && network.subnet) {
                  const match = network.subnet.match(/^([\d.]+?)(\d+)\/(\d+)$/)
                  if (match) {
                    const baseIp = match[1]
                    const cidr = match[3]
                    const ip = baseIp + equipmentHostPart
                    const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
                    configText += `interface vlan ${network.vlan}\n`
                    if (!division.isDefault) {
                      configText += ` vrf ${vrfName}\n`
                    }
                    configText += ` ip address ${ip}/${cidr}\n`
                    configText += ` ip dhcp-relay\n`
                    configText += ` ip vrrp version ${comp.config.vrrpVersion || '3'}\n`
                    configText += ` ip vrrp address ${network.vlan} ${baseIp}1\n`
                    configText += ` ip vrrp ${network.vlan} backup-master enable\n`
                    configText += ` ip vrrp ${network.vlan} holddown-timer ${comp.config.vrrpHolddownTimer || '60'}\n`
                    configText += ` ip vrrp ${network.vlan} priority ${comp.config.vrrpPriority || '200'}\n`
                    configText += ` ip vrrp ${network.vlan} enable\n`
                    configText += ` exit\n`
                  }
                }
              })
            })
          }
          configText += `\n`
        }

        // ===== STAGE 12: Uplink Interface Configuration =====
        configText += `# === STAGE 12: Uplink Interface Configuration ===\n`
        configText += `vlan create 255 name "GRT-uplink" type port-mstprstp 0\n`
        configText += `vlan i-sid 255 20255\n`
        configText += `vlan mlt 255 10\n`
        configText += `vlan members 255 1/1 portmember\n\n`
        configText += `interface vlan 255\n`
        configText += ` ip address 192.168.255.2 255.255.255.0\n`
        configText += ` ip vrrp version 3\n`
        configText += ` ip vrrp address 255 192.168.255.1\n`
        configText += ` ip vrrp 255 backup-master enable\n`
        configText += ` ip vrrp 255 holddown-timer 60\n`
        configText += ` ip vrrp 255 priority 200\n`
        configText += ` ip vrrp 255 enable\n`
        configText += ` exit\n\n`
        configText += `vlan create 134 name "A-NET-uplink" type port-mstprstp 0\n`
        configText += `vlan i-sid 134 20134\n`
        configText += `vlan mlt 134 10\n`
        configText += `vlan members 134 1/1 portmember\n\n`
        configText += `interface vlan 134\n`
        configText += ` vrf a-net\n`
        configText += ` ip address 192.168.134.2 255.255.255.0\n`
        configText += ` ip vrrp version 3\n`
        configText += ` ip vrrp address 134 192.168.134.1\n`
        configText += ` ip vrrp 134 backup-master enable\n`
        configText += ` ip vrrp 134 holddown-timer 60\n`
        configText += ` ip vrrp 134 priority 200\n`
        configText += ` ip vrrp 134 enable\n`
        configText += ` exit\n\n`
        configText += `vlan create 234 name "B-NET-uplink" type port-mstprstp 0\n`
        configText += `vlan i-sid 234 20234\n`
        configText += `vlan mlt 234 10\n`
        configText += `vlan members 234 1/1 portmember\n\n`
        configText += `interface vlan 234\n`
        configText += ` vrf b-net\n`
        configText += ` ip address 192.168.234.2 255.255.255.0\n`
        configText += ` ip vrrp version 3\n`
        configText += ` ip vrrp address 234 192.168.234.1\n`
        configText += ` ip vrrp 234 backup-master enable\n`
        configText += ` ip vrrp 234 holddown-timer 60\n`
        configText += ` ip vrrp 234 priority 200\n`
        configText += ` ip vrrp 234 enable\n`
        configText += ` exit\n\n`
        configText += `ip route 0.0.0.0/0 192.168.253.254 weight 1\n\n`
        configText += `router isis\n`
        configText += ` redistribute static\n`
        configText += ` redistribute static enable\n`
        configText += `exit\n\n`
        configText += `isis apply redistribute static\n\n`
        configText += `router vrf a-net\n`
        configText += ` ip route 0.0.0.0/0 192.168.134.254 weight 1\n`
        configText += ` exit\n\n`
        configText += `router vrf b-net\n`
        configText += ` ip route 0.0.0.0/0 192.168.234.254 weight 1\n`
        configText += ` exit\n\n`

        // ===== STAGE 13: DHCP Relay Configuration (BB only) =====
        if (isBB && serviceNetwork.divisions) {
          configText += `# === STAGE 13: DHCP Relay Configuration ===\n`
          const bbIndex = components.filter(c => c.type === 'Backbone Switch (BCB)').findIndex(c => c.id === comp.id)
          const equipmentHostPart12 = 2 + bbIndex
          serviceNetwork.divisions.forEach(division => {
            if (division.isDefault) return
            const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
            configText += `router vrf ${vrfName}\n`
            division.networks?.forEach(network => {
              if (network.vlan && network.subnet) {
                const match = network.subnet.match(/^([\d.]+?)(\d+)\/(\d+)$/)
                if (match) {
                  const baseIp = match[1]
                  const cidr = match[3]
                  const vlanIp = baseIp + equipmentHostPart12
                  if (comp.config.dhcpServer1) {
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer1}\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer1} enable\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer1} mode bootp_dhcp\n`
                  }
                  if (comp.config.dhcpServer2) {
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer2}\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer2} enable\n`
                    configText += ` ip dhcp-relay fwd-path ${vlanIp} ${comp.config.dhcpServer2} mode bootp_dhcp\n`
                  }
                }
              }
            })
            configText += ` exit\n\n`
          })
        }

        // ===== STAGE 14: Route Leaking Configuration (BB only) =====
        if (isBB && serviceNetwork.divisions) {
          configText += `# === STAGE 14: Route Leaking Configuration ===\n`
          serviceNetwork.divisions.forEach(division => {
            if (!division.isDefault) {
              configText += `ip isid-list "a-b-net" ${division.l3VsnIsid}\n`
            }
          })
          configText += `\n`
          configText += `router isis\n`
          configText += ` accept isid-list "a-b-net" enable\n`
          configText += `exit\n\n`
          configText += `isis apply accept\n\n`

          serviceNetwork.divisions.forEach(division => {
            if (division.isDefault) return
            const vrfName = division.name.toLowerCase().replace(/\s+/g, '-')
            configText += `router vrf ${vrfName}\n`
            configText += ` ip prefix-list "grt_shared" 192.168.255.0/24\n`
            configText += ` route-map "accept-grt_shared" 1\n`
            configText += `    match network "grt_shared"\n`
            configText += `    enable\n`
            configText += ` exit\n`
            configText += ` route-map "accept-grt_shared" 2\n`
            configText += `    no permit\n`
            configText += `    enable\n`
            configText += ` exit\n`
            configText += ` isis accept i-sid 0 route-map "accept-grt_shared"\n`
            configText += ` isis accept i-sid 0 enable\n`
            configText += `exit\n\n`
            configText += `isis apply accept vrf ${vrfName}\n\n`
          })
        }

        // ===== STAGE 14: Edge Switch Configuration (Edge only) =====
        // This stage is for Edge devices, not applicable to BB/DIST

        // ===== STAGE 15: Edge Switch Configuration (Edge only - EXOS syntax) =====
        if (isEdge) {
          configText += `# === STAGE 15: Edge Switch Configuration ===\n`
          configText += `configure snmp sysName ${comp.config.hostname}\n\n`
          configText += `configure vlan default delete ports all\n\n`
          configText += `configure vlan Mgmt ipaddress ${comp.config.oobMgmtIp}\n`
          configText += `configure iproute add default ${comp.config.defaultRouteNextHop || '10.120.41.254'} vr VR-Mgmt\n\n`
          if (serviceNetwork.divisions && serviceNetwork.divisions.length > 0) {
            let vlanNum = 111
            serviceNetwork.divisions.forEach(division => {
              division.networks?.forEach(network => {
                if (network.vlan) {
                  const vlanTag = vlanNum
                  configText += `create vlan V${vlanTag}\n`
                  configText += `configure vlan V${vlanTag} tag ${vlanTag}\n`
                  configText += `configure vlan V${vlanTag} ipaddress ${network.subnet?.split('/')[0] || '192.168.' + vlanNum + '.10'} ${network.subnet?.includes('/') ? '255.255.255.0' : ''}\n`
                  configText += `enable ipforwarding vlan V${vlanTag}\n`
                  configText += `configure vlan V${vlanTag} add nsi ${network.l2vsn || (200 + vlanNum)}\n\n`
                  vlanNum += 100
                }
              })
            })
          }
        }

        // ===== STAGE 16: SNMP Configuration =====
        configText += `# === STAGE 16: SNMP Configuration ===\n`
        configText += `snmp-server view ALL 1\n\n`
        configText += `snmp-server group extreme "" auth-priv read-view ALL write-view ALL notify-view ALL\n\n`
        configText += `snmp-server host ${comp.config.snmpServerIp || '192.168.255.48'} v3 authpriv ${comp.config.snmpUsername || 'extreme'}\n\n`
        configText += `snmp-server user ${comp.config.snmpUsername || 'extreme'} group extreme md5 des\n`
        configText += `password\n`
        configText += `password\n\n`

        // Closing
        configText += `ip ecmp\n`
        configText += `ip ecmp max-path 8\n`
        configText += `exit\n\n`

      } else if (comp.type === 'Edge (FA Proxy)') {
        // Edge 장비 처리 (ExtremeOS - simplified)
        configText = `\n# === Simplified EXOS Configuration ===\n`
        configText += `configure snmp sysName ${comp.config.hostname}\n`
        configText += `configure vlan default delete ports all\n`
        configText += `configure vlan Default add ports ${comp.config.mgmtPorts || '47-48'} untagged\n`
        configText += `configure vlan Default ipaddress ${oobMgmtIp}\n`
        configText += `configure iproute add default ${comp.config.defaultRouteGateway || '192.168.2.1'}\n\n`

        configText += `# === Data VLAN Configuration ===\n`
        if (comp.config.vlan100Name) {
          configText += `create vlan ${comp.config.vlan100Name}\n`
          configText += `configure vlan ${comp.config.vlan100Name} tag ${comp.config.port1Vlan || '100'}\n`
          configText += `configure vlan ${comp.config.vlan100Name} ipaddress ${comp.config.port1Ip || '192.168.100.10/24'}\n`
          configText += `enable ipforwarding vlan ${comp.config.vlan100Name}\n`
          configText += `configure vlan ${comp.config.vlan100Name} add nsi ${comp.config.vlan100Isid || '20100'}\n\n`
        }
        if (comp.config.vlan200Name) {
          configText += `create vlan ${comp.config.vlan200Name}\n`
          configText += `configure vlan ${comp.config.vlan200Name} tag ${comp.config.port2Vlan || '200'}\n`
          configText += `configure vlan ${comp.config.vlan200Name} ipaddress ${comp.config.port2Ip || '192.168.200.10/24'}\n`
          configText += `enable ipforwarding vlan ${comp.config.vlan200Name}\n`
          configText += `configure vlan ${comp.config.vlan200Name} add nsi ${comp.config.vlan200Isid || '20200'}\n\n`
        }

        configText += `# === RADIUS Configuration ===\n`
        configText += `configure radius netlogin 1 server ${comp.config.radiusServerIp || '192.168.255.49'} ${comp.config.radiusPort || '1812'} client-ip ${ipOnly}\n`
        configText += `configure radius 1 shared-secret ${comp.config.radiusSharedSecret || 'ETS_TAG_SHARED_SECRET'}\n`
        configText += `enable radius\n`
        configText += `enable radius netlogin\n`
        configText += `enable netlogin ports ${comp.config.netloginPorts || '1-14'} dot1x\n`
        configText += `enable netlogin ports ${comp.config.netloginPorts || '1-14'} mac\n\n`

        configText += `# === SNMPv3 Configuration ===\n`
        configText += `configure snmpv3 add user ${comp.config.snmpUsername || 'extreme'} authentication md5 privacy des\n`
        configText += `configure snmpv3 add group ${comp.config.snmpUsername || 'extreme'} user ${comp.config.snmpUsername || 'extreme'} sec-model usm\n`
        configText += `enable snmp access\n\n`
      }

      const isEXOS = comp.type === 'Edge (FA Proxy)'
      const ext = isEXOS ? '.xsf' : '.conf'

      deviceConfigs.push({
        hostname: comp.config.hostname,
        ip: ipOnly,
        type: comp.type,
        isEXOS,
        filename: `config_${comp.config.hostname}${ext}`,
        content: configText
      })

      // 진행 상황 업데이트
      setApplyProgress(prev => ({
        ...prev,
        completed: idx + 1,
        logs: [...prev.logs, `✓ ${comp.config.hostname} 설정 생성 완료`]
      }))
    })

    if (deviceConfigs.length === 0) {
      console.log('[APPLY CONFIG] No valid configs found')
      console.warn('설정할 장비가 없습니다. 먼저 장비를 구성해주세요.')
      setApplyProgress({
        status: 'error',
        logs: ['❌ 설정할 장비가 없습니다'],
        completed: 0,
        total: 0
      })
      setTimeout(() => setApplyProgress(null), 5000)
      return
    }

    console.log('[APPLY CONFIG] Found', deviceConfigs.length, 'valid device configs')
    console.log('[APPLY CONFIG] Sending device configs to API:', deviceConfigs)

    // FTP/TFTP 파일 저장 및 SSH 적용 시작
    setApplyProgress(prev => ({
      ...prev,
      logs: [...prev.logs, `💾 설정 파일을 FTP_TFTP 폴더에 저장 중...`]
    }))

    fetch('http://localhost:3001/api/apply-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ deviceConfigs })
    })
      .then(res => {
        console.log('[APPLY CONFIG] API response status:', res.status)
        return res.json()
      })
      .then(data => {
        console.log('[APPLY CONFIG] API response data:', data)
        if (data.success) {
          // API 서버가 즉시 응답을 보내므로, results가 없을 수 있음
          if (!data.results) {
            // 백그라운드에서 처리 중인 경우
            console.log('[APPLY CONFIG] Background processing started:', data.message)
            setApplyProgress({
              status: 'running',
              logs: [data.message, '💡 설정이 백그라운드에서 적용 중입니다...'],
              completed: 0,
              total: deviceConfigs.length
            })

            // Polling: 1초마다 상태 확인
            const pollInterval = setInterval(() => {
              fetch('http://localhost:3001/api/apply-config-status')
                .then(res => res.json())
                .then(data => {
                  const { status } = data
                  console.log('[APPLY CONFIG POLLING]', status)

                  setApplyProgress({
                    status: status.processing ? 'running' : 'completed',
                    logs: status.logs,
                    completed: status.completed,
                    total: status.total
                  })

                  // 처리 완료되면 polling 중지 (자동 종료 안 함)
                  if (!status.processing) {
                    clearInterval(pollInterval)
                  }
                })
                .catch(err => console.error('[APPLY CONFIG POLLING ERROR]', err))
            }, 1000)

            return
          }

          const results = data.results
          const successCount = results.filter(r => r.success).length
          const failCount = results.filter(r => !r.success).length

          let message = `설정 적용 완료\n성공: ${successCount}개\n실패: ${failCount}개\n\n`
          results.forEach(r => {
            if (r.success) {
              message += `✓ ${r.hostname} (${r.ip})\n`
            } else {
              message += `✗ ${r.hostname} (${r.ip}): ${r.error}\n`
            }
          })

          console.log('[APPLY CONFIG] Success:', message)
          console.log(message)

          // 진행 패널 완료 상태로 업데이트
          const resultLogs = results.map(r =>
            r.success
              ? `✅ ${r.hostname} (${r.ip}) - 완료`
              : `❌ ${r.hostname} (${r.ip}) - ${r.error}`
          )
          setApplyProgress({
            status: 'completed',
            logs: [...(applyProgress?.logs || []), ...resultLogs, `✅ 모든 장비 설정 완료!`],
            completed: successCount,
            total: results.length,
            success: successCount,
            failed: failCount
          })

          setApplyResult({
            type: 'success',
            message: message,
            details: `성공: ${successCount}개 / 실패: ${failCount}개`
          })
          // 30초 후 메시지 자동 삭제
          setTimeout(() => {
            setApplyResult(null)
            setApplyProgress(null)
          }, 30000)
        } else {
          console.log('[APPLY CONFIG] Failed:', data.error)
          console.error(`설정 적용 실패: ${data.error}`)
          setApplyProgress({
            status: 'error',
            logs: [...(applyProgress?.logs || []), `❌ 설정 적용 실패: ${data.error}`],
            completed: 0,
            total: applyProgress?.total || 0
          })
          setApplyResult({
            type: 'error',
            message: `설정 적용 실패: ${data.error}`
          })
          setTimeout(() => {
            setApplyResult(null)
            setApplyProgress(null)
          }, 30000)
        }
      })
      .catch(err => {
        console.error('[APPLY CONFIG] Error:', err)
        console.error(`설정 적용 중 오류 발생: ${err.message}`)
        setApplyProgress({
          status: 'error',
          logs: [...(applyProgress?.logs || []), `❌ 오류 발생: ${err.message}`],
          completed: 0,
          total: applyProgress?.total || 0
        })
        setApplyResult({
          type: 'error',
          message: `설정 적용 중 오류 발생: ${err.message}`
        })
        setTimeout(() => {
          setApplyResult(null)
          setApplyProgress(null)
        }, 30000)
      })
  }, [components, serviceNetwork])

  // 디자인 저장 dialog 열기
  const saveDesign = useCallback(() => {
    const now = new Date()
    const defaultName = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}-${String(now.getSeconds()).padStart(2, '0')}`
    setDesignName(defaultName)
    setShowSaveDesignDialog(true)
  }, [])

  // 디자인 저장 확인
  const confirmSaveDesign = useCallback(() => {
    if (!designName.trim()) {
      alert('디자인 이름을 입력해주세요.')
      return
    }

    const design = {
      components: components,
      connections: connections,
      configScheme: configScheme,
      serviceNetwork: serviceNetwork
    }

    // 서버에 저장
    fetch('http://localhost:3001/api/save-design', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: designName, data: design })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert(`✓ 디자인이 저장되었습니다.\n이름: ${designName}`)
          setShowSaveDesignDialog(false)
          setDesignName('')
        } else {
          alert(`저장 실패: ${data.error}`)
        }
      })
      .catch(err => {
        alert(`저장 중 오류가 발생했습니다: ${err.message}`)
      })
  }, [components, connections, configScheme, designName, serviceNetwork])

  // 디자인 로드 dialog 열기
  const openLoadDesign = useCallback(() => {
    fetch('http://localhost:3001/api/load-designs')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSavedDesigns(data.designs)
          if (data.designs.length === 0) {
            alert('저장된 디자인이 없습니다.')
            return
          }
          setShowLoadDesign(true)
        } else {
          alert(`로드 실패: ${data.error}`)
        }
      })
      .catch(err => {
        alert(`디자인 목록을 불러오는 중 오류가 발생했습니다: ${err.message}`)
      })
  }, [])

  // 디자인 로드
  const loadDesign = useCallback((filename) => {
    fetch(`http://localhost:3001/api/load-design/${filename}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setComponents(JSON.parse(JSON.stringify(data.data.components)))
          setConnections(JSON.parse(JSON.stringify(data.data.connections)))
          setConfigScheme(JSON.parse(JSON.stringify(data.data.configScheme)))
          if (data.data.serviceNetwork) {
            setServiceNetwork(JSON.parse(JSON.stringify(data.data.serviceNetwork)))
          }
          setShowLoadDesign(false)
          const designName = filename.replace('.json', '')
          alert(`✓ 디자인이 로드되었습니다.\n이름: ${designName}`)
        } else {
          alert(`로드 실패: ${data.error}`)
        }
      })
      .catch(err => {
        alert(`로드 중 오류가 발생했습니다: ${err.message}`)
      })
  }, [])

  // 새 디자인 생성
  const createNewDesign = useCallback(() => {
    setComponents([])
    setConnections([])
    setServiceNetwork({
      divisions: [
        {
          name: 'GRT',
          isDefault: true,
          l3vsn: 'GRT',
          networks: []
        }
      ]
    })
    setSelectedComponent(null)
    setShowNewDesignConfirm(false)
  }, [])

  return (
    <div className="app-container">
      <header className="app-header">
        <a href="https://www.extremenetworks.com" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', marginRight: '20px', textDecoration: 'none' }}>
          <img src="/ExtremeNetworks_LOGO.png" alt="Extreme Networks" style={{ height: '40px', width: 'auto' }} />
        </a>
        <h1>FabricConnect Designer</h1>
      </header>

      <div className="app-layout">
        <div className="canvas-container">
          <Canvas
            ref={canvasRef}
            components={components}
            connections={connections}
            selectedComponent={selectedComponent}
            onSelectComponent={setSelectedComponent}
            selectedComponents={selectedComponents}
            onSelectComponents={setSelectedComponents}
            onAddComponent={addComponent}
            onUpdateComponent={updateComponent}
            onDeleteComponent={deleteComponent}
            onBulkDeleteComponents={bulkDeleteComponents}
            onAddConnection={addConnection}
            onUpdateConnection={updateConnection}
            onDeleteConnection={deleteConnection}
            onDeleteMLTConnection={deleteMLTConnection}
            onBulkDeleteConnections={bulkDeleteConnections}
            onApplyMLT={applyMLT}
            configFields={COMPONENT_CONFIG_FIELDS}
            showConfigScheme={showConfigScheme}
            showLoadDesign={showLoadDesign}
          />
          {/* APPLY CONFIG 진행 상황 패널 */}
          {applyProgress && (
            <div style={{
              position: 'fixed',
              left: logWindowPos.x !== undefined ? `${logWindowPos.x}px` : 'auto',
              top: logWindowPos.y !== undefined ? `${logWindowPos.y}px` : undefined,
              right: logWindowPos.x !== undefined ? 'auto' : '20px',
              bottom: logWindowPos.y !== undefined ? 'auto' : '100px',
              width: '400px',
              maxHeight: '500px',
              padding: '16px',
              borderRadius: '8px',
              backgroundColor: '#1e1e1e',
              color: '#fff',
              fontSize: '12px',
              fontFamily: 'Courier New, monospace',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
              zIndex: 200,
              border: `2px solid ${applyProgress.status === 'completed' ? '#4CAF50' : applyProgress.status === 'error' ? '#f44336' : '#2196F3'}`,
              display: 'flex',
              flexDirection: 'column',
              resize: 'both',
              overflow: 'auto',
              cursor: isDraggingLog ? 'grabbing' : 'default'
            }}>
              {/* 헤더 (드래그 가능) */}
              <div
                onMouseDown={(e) => {
                  setIsDraggingLog(true)
                  setDragOffset({
                    x: e.clientX - (logWindowPos.x || window.innerWidth - 420),
                    y: e.clientY - (logWindowPos.y || 100)
                  })
                }}
                style={{ marginBottom: '12px', fontWeight: '600', fontSize: '13px', color: '#4CAF50', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'grab', userSelect: 'none' }}>
                <span>
                  {applyProgress.status === 'completed' ? '✅ 작업이 완료되었습니다' : '⚙️ 설정 적용 중...'}
                </span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {applyProgress.status === 'running' && (
                    <button
                      onClick={() => {
                        // API에 중지 요청
                        fetch('http://localhost:3001/api/apply-config-stop', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' }
                        })
                          .then(res => res.json())
                          .then(data => {
                            console.log('[APPLY CONFIG] Stopped:', data)
                          })
                          .catch(err => console.error('[APPLY CONFIG] Stop error:', err))
                      }}
                      style={{
                        padding: '4px 12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: '#f44336',
                        color: 'white',
                        border: 'none',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#d32f2f'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                      title="작업 중지"
                    >
                      중지
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setApplyProgress(null)
                      setApplyResult(null)
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#aaa',
                      fontSize: '16px',
                      cursor: 'pointer',
                      padding: '0',
                      lineHeight: '1'
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#fff'}
                    onMouseLeave={(e) => e.target.style.color = '#aaa'}
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* 진행률 바 */}
              <div style={{ marginBottom: '12px', height: '4px', backgroundColor: '#333', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${applyProgress.total > 0 ? (applyProgress.completed / applyProgress.total * 100) : 0}%`,
                  backgroundColor: applyProgress.status === 'completed' ? '#4CAF50' : applyProgress.status === 'error' ? '#f44336' : '#2196F3',
                  transition: 'width 0.3s ease'
                }} />
              </div>

              {/* 진행 상황 텍스트 */}
              <div style={{ marginBottom: '12px', color: '#90CAF9' }}>
                [ {applyProgress.completed} / {applyProgress.total} ] {
                  applyProgress.status === 'completed' ? '✅ 완료' :
                  applyProgress.status === 'error' ? '❌ 실패' :
                  '⏳ 진행 중'
                }
              </div>

              {/* 로그 출력 */}
              <div style={{
                flex: 1,
                minHeight: '150px',
                maxHeight: '350px',
                overflowY: 'auto',
                borderTop: '1px solid #333',
                paddingTop: '8px',
                marginBottom: '8px'
              }}>
                {applyProgress.logs?.map((log, idx) => (
                  <div key={idx} style={{ marginBottom: '6px', color: '#e0e0e0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {log}
                  </div>
                ))}
              </div>

              {/* 성공/실패 통계 */}
              {(applyProgress.status === 'completed' || applyProgress.status === 'error') && (
                <div style={{ marginTop: '12px', borderTop: '1px solid #333', paddingTop: '8px', color: '#FFD54F', fontSize: '11px' }}>
                  {applyProgress.status === 'completed' && (
                    <>성공: {applyProgress.success}개 | 실패: {applyProgress.failed}개</>
                  )}
                  {applyProgress.status === 'error' && <>설정 적용 실패</>}
                </div>
              )}
            </div>
          )}

          {/* APPLY CONFIG 결과 알림 */}
          {applyResult && (
            <div style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              padding: '16px 20px',
              borderRadius: '8px',
              backgroundColor: applyResult.type === 'success' ? '#4CAF50' : '#f44336',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
              zIndex: 200,
              maxWidth: '400px',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word'
            }}>
              {applyResult.type === 'success' ? '✓ ' : '✗ '}
              {applyResult.message}
            </div>
          )}
          {/* 좌측 버튼: CHANGE SCHEME, SERVICE NETWORK, MAKE CONFIG, APPLY CONFIG */}
          <div style={{ position: 'absolute', bottom: '20px', left: '20px', display: 'flex', gap: '10px', zIndex: 100 }}>
            <button
              onClick={() => setShowConfigScheme(true)}
              style={{
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '600',
                backgroundColor: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#4CAF50'}
            >
              CHANGE SCHEME
            </button>
            <button
              onClick={() => setShowServiceNetwork(true)}
              style={{
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '600',
                backgroundColor: 'rgb(192, 0, 0)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = 'rgb(160, 0, 0)'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'rgb(192, 0, 0)'}
            >
              SERVICE NETWORK
            </button>
            <button
              onClick={makeConfig}
              style={{
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '600',
                backgroundColor: '#5500AA',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#4400AA'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#5500AA'}
            >
              MAKE CONFIG
            </button>
            <button
              onClick={applyConfig}
              style={{
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '600',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1565c0'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
            >
              APPLY CONFIG
            </button>
          </div>

        </div>

        <div
          className={`resizer ${isResizing ? 'resizing' : ''}`}
          style={{ cursor: isResizing ? 'col-resize' : 'ew-resize' }}
        />

        <aside className="right-panel" style={{ width: `${rightPanelWidth}px` }}>
          {/* NEW/SAVE/LOAD DESIGN 버튼 */}
          <div style={{ padding: '12px', borderBottom: '1px solid #e0e0e0', display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setShowNewDesignConfirm(true)}
              style={{
                flex: 1,
                padding: '10px',
                fontSize: '13px',
                fontWeight: '600',
                backgroundColor: '#555555',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#3a3a3a'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#555555'}
            >
              NEW
            </button>
            <button
              onClick={saveDesign}
              style={{
                flex: 1,
                padding: '10px',
                fontSize: '13px',
                fontWeight: '600',
                backgroundColor: '#FF9800',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#F57C00'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#FF9800'}
            >
              SAVE
            </button>
            <button
              onClick={openLoadDesign}
              style={{
                flex: 1,
                padding: '10px',
                fontSize: '13px',
                fontWeight: '600',
                backgroundColor: '#00BCD4',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#0097A7'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#00BCD4'}
            >
              LOAD
            </button>
          </div>

          <IconPalette onAddComponent={addComponent} />
        </aside>
      </div>

      {/* SAVE DESIGN 다이얼로그 */}
      {showSaveDesignDialog && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '24px', width: '450px', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600', color: '#333' }}>디자인 저장</h3>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '6px' }}>디자인 이름</label>
              <input
                type="text"
                value={designName}
                onChange={(e) => setDesignName(e.target.value)}
                placeholder="디자인 이름 입력"
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    confirmSaveDesign()
                  }
                }}
                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', color: '#333' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={confirmSaveDesign}
                style={{ flex: 1, padding: '10px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', backgroundColor: '#FF9800', color: 'white', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#F57C00'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#FF9800'}
              >
                저장
              </button>
              <button
                onClick={() => setShowSaveDesignDialog(false)}
                style={{ flex: 1, padding: '10px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', backgroundColor: '#f5f5f5', color: '#666', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#eeeeee'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f5'}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIG SCHEME 다이얼로그 */}
      {showConfigScheme && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '24px', width: '500px', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600', color: '#333' }}>CONFIG SCHEME - 기본값 설정</h3>

            <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#999' }}>모든 컴포넌트의 기본값을 설정합니다. 각 필드를 수정하면 새로 추가되는 컴포넌트에 적용됩니다.</p>

            {/* x 변수 안내 */}
            <div style={{ padding: '12px', backgroundColor: '#E3F2FD', borderLeft: '4px solid #2196F3', marginBottom: '16px', borderRadius: '4px' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: '600', color: '#1565C0' }}>
                ℹ️ 변수 'x'에 대하여:
              </p>
              <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#1565C0' }}>
                • x는 자동으로 1부터 시작하여 컴포넌트를 추가할 때마다 1씩 증가합니다
              </p>
              <p style={{ margin: '0', fontSize: '12px', color: '#C62828', fontWeight: '600' }}>
                ⚠️ 변수값 x가 없으면 모든 스위치에 동일한 값이 입력되니 주의 바랍니다
              </p>
            </div>

            {/* Hostname 설정 */}
            <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #eee' }}>
              <p style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#333' }}>📛 Hostname 기본값</p>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>Backbone: {configScheme.hostnameBackbone}</label>
                <input type="text" value={configScheme.hostnameBackbone} onChange={(e) => setConfigScheme({ ...configScheme, hostnameBackbone: e.target.value })} placeholder="EX-SDN-BBx" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>Distribute: {configScheme.hostnameDistribute}</label>
                <input type="text" value={configScheme.hostnameDistribute} onChange={(e) => setConfigScheme({ ...configScheme, hostnameDistribute: e.target.value })} placeholder="EX-SDN-DISTx" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>Edge: {configScheme.hostnameEdge}</label>
                <input type="text" value={configScheme.hostnameEdge} onChange={(e) => setConfigScheme({ ...configScheme, hostnameEdge: e.target.value })} placeholder="EX-SDN-L2-x" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>
            </div>

            {/* IP 설정 */}
            <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #eee' }}>
              <p style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#333' }}>🌐 IP 주소 기본값</p>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>CLIP IP: {configScheme.clipIpBase}</label>
                <input type="text" value={configScheme.clipIpBase} onChange={(e) => setConfigScheme({ ...configScheme, clipIpBase: e.target.value })} placeholder="1.1.1.x" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>Loopback IP: {configScheme.loopbackIpBase}</label>
                <input type="text" value={configScheme.loopbackIpBase} onChange={(e) => setConfigScheme({ ...configScheme, loopbackIpBase: e.target.value })} placeholder="1.1.1.x" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', marginBottom: '8px', color: '#333' }} />
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>Loopback Offset: {configScheme.loopbackIpOffset}</label>
                <input type="text" value={configScheme.loopbackIpOffset} onChange={(e) => setConfigScheme({ ...configScheme, loopbackIpOffset: e.target.value })} placeholder="100" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>
            </div>

            {/* OOB Mgmt IP 설정 */}
            <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #eee' }}>
              <p style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#333' }}>🔌 OOB Mgmt IP 기본값</p>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>OOB Mgmt IP Base: {configScheme.oobMgmtIpBase}</label>
                <input type="text" value={configScheme.oobMgmtIpBase} onChange={(e) => setConfigScheme({ ...configScheme, oobMgmtIpBase: e.target.value })} placeholder="10.120.41.x" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>📍 OOB Mgmt IP Start (권장): {configScheme.oobMgmtIpStart}</label>
                <input type="text" value={configScheme.oobMgmtIpStart} onChange={(e) => setConfigScheme({ ...configScheme, oobMgmtIpStart: e.target.value })} placeholder="10.120.41.16" style={{ width: '100%', padding: '8px', border: '1px solid #2196F3', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
                <small style={{ color: '#666', marginTop: '4px', display: 'block' }}>이 값을 설정하면 BB1부터 순차적으로 IP가 할당됩니다 (예: 10.120.41.16, .17, .18, ...)</small>
              </div>
            </div>

            {/* System-ID와 Nick-Name */}
            <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #eee' }}>
              <p style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#333' }}>🔢 System-ID 및 Nick-Name</p>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>System-ID: {configScheme.systemIdBase}</label>
                <input type="text" value={configScheme.systemIdBase} onChange={(e) => setConfigScheme({ ...configScheme, systemIdBase: e.target.value })} placeholder="00bb.0000.0xxx" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>Nick-Name Format: {configScheme.nickNameFormat}</label>
                <input type="text" value={configScheme.nickNameFormat} onChange={(e) => setConfigScheme({ ...configScheme, nickNameFormat: e.target.value })} placeholder="0.xx.xx" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>
            </div>

            {/* ISIS Area와 B-VLAN */}
            <div style={{ marginBottom: '20px' }}>
              <p style={{ margin: '0 0 12px 0', fontSize: '12px', fontWeight: '600', color: '#333' }}>📋 ISIS Area 및 B-VLAN</p>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>ISIS Area: {configScheme.isisArea}</label>
                <input type="text" value={configScheme.isisArea} onChange={(e) => setConfigScheme({ ...configScheme, isisArea: e.target.value })} placeholder="49.0000" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>B-VLAN Primary: {configScheme.bVlanPrimary}</label>
                <input type="text" value={configScheme.bVlanPrimary} onChange={(e) => setConfigScheme({ ...configScheme, bVlanPrimary: e.target.value })} placeholder="4051" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#333', marginBottom: '4px', backgroundColor: '#f5f5f5', padding: '4px 8px' }}>B-VLAN Range: {configScheme.bVlanRange}</label>
                <input type="text" value={configScheme.bVlanRange} onChange={(e) => setConfigScheme({ ...configScheme, bVlanRange: e.target.value })} placeholder="4051-4052" style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box', backgroundColor: '#fafafa', color: '#333' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => {
                  setConfigScheme({
                    hostnameBackbone: 'EX-SDN-BBx',
                    hostnameDistribute: 'EX-SDN-DISTx',
                    hostnameEdge: 'EX-SDN-L2-x',
                    oobMgmtIpBase: '10.120.41.x',
                    clipIpBase: '1.1.1.x',
                    loopbackIpBase: '1.1.1.x',
                    loopbackIpOffset: '100',
                    systemIdBase: '00bb.0000.0xxx',
                    nickNameFormat: '0.xx.xx',
                    isisArea: '49.0000',
                    bVlanPrimary: '4051',
                    bVlanRange: '4051-4052',
                  })
                }}
                style={{ flex: 1, padding: '8px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', backgroundColor: '#2196F3', color: 'white', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#1976D2'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#2196F3'}
              >
                DEFAULT
              </button>
              <button
                onClick={() => {
                  applyScheme()
                }}
                style={{ flex: 1, padding: '8px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#4CAF50'}
              >
                적용
              </button>
              <button
                onClick={() => setShowConfigScheme(false)}
                style={{ flex: 1, padding: '8px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', backgroundColor: '#f5f5f5', color: '#666', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#eeeeee'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f5'}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SERVICE NETWORK 다이얼로그 */}
      {showServiceNetwork && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '24px', width: '900px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: '#333' }}>SERVICE NETWORK 설정</h3>
              <button
                onClick={() => {
                  const vrfCount = (serviceNetwork.divisions || []).filter(d => !d.isDefault).length;
                  const newVrfName = `VRF-${vrfCount + 1}`;
                  const updated = [...serviceNetwork.divisions];
                  updated.push({ name: newVrfName, vrfId: '', l3VsnIsid: '', isDefault: false, networks: [] });
                  setServiceNetwork({ ...serviceNetwork, divisions: updated });
                }}
                style={{ padding: '8px 16px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#1976D2'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#2196F3'}
              >
                + VRF(L3VSN) 추가
              </button>
            </div>

            {/* 동적 VRF 섹션들 */}
            {(serviceNetwork.divisions || []).map((division, divIdx) => (
              <div key={divIdx} style={{ marginBottom: '24px', border: '1px solid #e0e0e0', borderRadius: '6px', padding: '16px', backgroundColor: '#fafafa' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <input
                      type="text"
                      value={division.name}
                      onChange={(e) => {
                        const updated = [...serviceNetwork.divisions];
                        updated[divIdx].name = e.target.value;
                        setServiceNetwork({ ...serviceNetwork, divisions: updated });
                      }}
                      style={{ fontSize: '15px', fontWeight: '600', color: '#333', border: 'none', backgroundColor: 'transparent', padding: 0, width: '100%', fontFamily: 'inherit' }}
                    />
                  </div>
                  {!division.isDefault && (
                    <button
                      onClick={() => {
                        const updated = [...serviceNetwork.divisions].filter((_, i) => i !== divIdx);
                        setServiceNetwork({ ...serviceNetwork, divisions: updated });
                      }}
                      style={{ padding: '4px 12px', backgroundColor: '#ffebee', color: '#c62828', border: 'none', borderRadius: '3px', fontSize: '12px', cursor: 'pointer', fontWeight: '500' }}
                    >
                      VRF 삭제
                    </button>
                  )}
                </div>

                {!division.isDefault && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#666', marginBottom: '4px' }}>VRF id (1~511)</label>
                      <input
                        type="number"
                        min="1"
                        max="511"
                        value={division.vrfId || ''}
                        onChange={(e) => {
                          const updated = [...serviceNetwork.divisions];
                          updated[divIdx].vrfId = e.target.value;
                          setServiceNetwork({ ...serviceNetwork, divisions: updated });
                        }}
                        placeholder="예: 100"
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#666', marginBottom: '4px' }}>L3 VSN I-SID</label>
                      <input
                        type="text"
                        value={division.l3VsnIsid || ''}
                        onChange={(e) => {
                          const updated = [...serviceNetwork.divisions];
                          updated[divIdx].l3VsnIsid = e.target.value;
                          setServiceNetwork({ ...serviceNetwork, divisions: updated });
                        }}
                        placeholder="예: 30100"
                        style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                )}

                <div style={{ fontSize: '12px', fontWeight: '500', color: '#666', marginBottom: '8px' }}>L2VSN / VLAN 설정</div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '12px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#e3f2fd', borderBottom: '2px solid #90caf9' }}>
                        <th style={{ padding: '8px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#1976d2' }}>L2VSN(I-SID)</th>
                        <th style={{ padding: '8px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#1976d2' }}>VLAN</th>
                        <th style={{ padding: '8px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#1976d2' }}>Subnet</th>
                        <th style={{ padding: '8px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: '#1976d2' }}>Uplink</th>
                        <th style={{ padding: '8px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#1976d2' }}>Remark</th>
                        <th style={{ padding: '8px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: '#1976d2' }}>삭제</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(division.networks || []).map((network, netIdx) => (
                        <tr key={netIdx} style={{ borderBottom: '1px solid #ddd' }}>
                          <td style={{ padding: '8px' }}>
                            <input type="text" value={network.l2vsn || ''} onChange={(e) => {
                              const updated = [...serviceNetwork.divisions];
                              updated[divIdx].networks[netIdx].l2vsn = e.target.value;
                              setServiceNetwork({ ...serviceNetwork, divisions: updated });
                            }} placeholder="20100" style={{ width: '100%', padding: '6px', border: '1px solid #ddd', borderRadius: '3px', fontSize: '12px', boxSizing: 'border-box' }} />
                          </td>
                          <td style={{ padding: '8px' }}>
                            <input type="text" value={network.vlan || ''} onChange={(e) => {
                              const updated = [...serviceNetwork.divisions];
                              updated[divIdx].networks[netIdx].vlan = e.target.value;
                              setServiceNetwork({ ...serviceNetwork, divisions: updated });
                            }} placeholder="100" style={{ width: '100%', padding: '6px', border: '1px solid #ddd', borderRadius: '3px', fontSize: '12px', boxSizing: 'border-box' }} />
                          </td>
                          <td style={{ padding: '8px' }}>
                            <input type="text" value={network.subnet || ''} onChange={(e) => {
                              const updated = [...serviceNetwork.divisions];
                              updated[divIdx].networks[netIdx].subnet = e.target.value;
                              setServiceNetwork({ ...serviceNetwork, divisions: updated });
                            }} placeholder="192.168.100.0/24" style={{ width: '100%', padding: '6px', border: '1px solid #ddd', borderRadius: '3px', fontSize: '12px', boxSizing: 'border-box' }} />
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <input type="checkbox" checked={network.uplink || false} onChange={(e) => {
                              const updated = [...serviceNetwork.divisions];
                              updated[divIdx].networks[netIdx].uplink = e.target.checked;
                              setServiceNetwork({ ...serviceNetwork, divisions: updated });
                            }} style={{ cursor: 'pointer' }} />
                          </td>
                          <td style={{ padding: '8px' }}>
                            <input type="text" value={network.remark || ''} onChange={(e) => {
                              const updated = [...serviceNetwork.divisions];
                              updated[divIdx].networks[netIdx].remark = e.target.value;
                              setServiceNetwork({ ...serviceNetwork, divisions: updated });
                            }} placeholder="설명" style={{ width: '100%', padding: '6px', border: '1px solid #ddd', borderRadius: '3px', fontSize: '12px', boxSizing: 'border-box' }} />
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => {
                              const updated = [...serviceNetwork.divisions];
                              updated[divIdx].networks = updated[divIdx].networks.filter((_, i) => i !== netIdx);
                              setServiceNetwork({ ...serviceNetwork, divisions: updated });
                            }} style={{ padding: '4px 8px', backgroundColor: '#ffebee', color: '#c62828', border: 'none', borderRadius: '3px', fontSize: '12px', cursor: 'pointer' }}>삭제</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button onClick={() => {
                  const updated = [...serviceNetwork.divisions];
                  updated[divIdx].networks = [...(updated[divIdx].networks || []), { l2vsn: '', vlan: '', subnet: '', uplink: false, remark: '' }];
                  setServiceNetwork({ ...serviceNetwork, divisions: updated });
                }} style={{ padding: '6px 12px', backgroundColor: '#e3f2fd', color: '#1976d2', border: '1px solid #90caf9', borderRadius: '4px', fontSize: '12px', fontWeight: '500', cursor: 'pointer' }}>+ VLAN 추가</button>
              </div>
            ))}

            {/* 버튼 */}
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowServiceNetwork(false)}
                style={{ padding: '10px 20px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', backgroundColor: '#f5f5f5', color: '#666', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#eeeeee'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f5'}
              >
                취소
              </button>
              <button
                onClick={() => setShowServiceNetwork(false)}
                style={{ padding: '10px 20px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#4CAF50'}
              >
                저장
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW DESIGN 확인 다이얼로그 */}
      {showNewDesignConfirm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '24px', width: '400px', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600', color: '#333' }}>새로운 DESIGN</h3>

            <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
              정말 현재 DESIGN을 삭제하고 새로운 화면으로 변경하시겠습니까?
            </p>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => createNewDesign()}
                style={{ flex: 1, padding: '10px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', backgroundColor: 'rgb(192, 0, 0)', color: 'white', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgb(160, 0, 0)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgb(192, 0, 0)'}
              >
                예
              </button>
              <button
                onClick={() => setShowNewDesignConfirm(false)}
                style={{ flex: 1, padding: '10px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', backgroundColor: '#f5f5f5', color: '#666', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#eeeeee'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f5'}
              >
                아니오
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOAD DESIGN 다이얼로그 */}
      {showLoadDesign && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '24px', width: '500px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600', color: '#333' }}>저장된 디자인 불러오기</h3>

            {savedDesigns.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#999', fontSize: '14px' }}>
                저장된 디자인이 없습니다.
              </div>
            ) : (
              <div style={{ marginBottom: '20px' }}>
                {savedDesigns.map((design) => (
                  <div
                    key={design.filename}
                    style={{
                      padding: '12px',
                      marginBottom: '8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: '#f9f9f9',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#E3F2FD'
                      e.currentTarget.style.borderColor = '#00BCD4'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#f9f9f9'
                      e.currentTarget.style.borderColor = '#ddd'
                    }}
                  >
                    <div
                      style={{ flex: 1, cursor: 'pointer' }}
                      onClick={() => loadDesign(design.filename)}
                    >
                      <div style={{ fontWeight: '600', color: '#333', marginBottom: '4px' }}>
                        {design.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#999' }}>
                        수정: {new Date(design.modified).toLocaleString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirm(`"${design.name}"을(를) 삭제하시겠습니까?`)) {
                          // 즉시 UI에서 삭제 (낙관적 업데이트)
                          setSavedDesigns(prev => prev.filter(d => d.filename !== design.filename))

                          // 서버에 DELETE 요청 (백그라운드)
                          fetch(`http://localhost:3001/api/delete-design/${design.filename}`, {
                            method: 'DELETE',
                            signal: AbortSignal.timeout(5000)
                          })
                            .then(res => res.json())
                            .then(data => {
                              if (data.success) {
                                // 서버 확인됨
                              } else {
                                // 실패한 경우 목록 새로고침
                                fetch('http://localhost:3001/api/load-designs')
                                  .then(r => r.json())
                                  .then(d => {
                                    if (d.success) setSavedDesigns(d.designs)
                                  })
                              }
                            })
                            .catch(err => {
                              // 오류 발생 시에도 목록 새로고침
                              fetch('http://localhost:3001/api/load-designs')
                                .then(r => r.json())
                                .then(d => {
                                  if (d.success) setSavedDesigns(d.designs)
                                })
                            })

                          alert('디자인이 삭제되었습니다.')
                        }
                      }}
                      style={{
                        padding: '6px 12px',
                        marginLeft: '8px',
                        backgroundColor: '#ff5252',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: '600',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#ff1744'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#ff5252'}
                    >
                      삭제
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setShowLoadDesign(false)}
                style={{ flex: 1, padding: '8px 12px', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: '500', cursor: 'pointer', backgroundColor: '#f5f5f5', color: '#666', transition: 'background-color 0.2s' }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#eeeeee'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f5f5f5'}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
