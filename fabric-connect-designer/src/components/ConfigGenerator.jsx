import { useState } from 'react'
import './ConfigGenerator.css'

function ConfigGenerator({ components, connections }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedConfig, setGeneratedConfig] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [basicInfo, setBasicInfo] = useState({
    networkName: 'Fabric-Connect',
    vlanBase: '100',
    vrfBase: '100',
    isisSystemId: '00bb.0000.0100',
    managementVlan: '4095',
  })

  const handleInfoChange = (e) => {
    const { name, value } = e.target
    setBasicInfo({ ...basicInfo, [name]: value })
  }

  const generateConfig = () => {
    if (components.length === 0) {
      alert('Please add components to the canvas first')
      return
    }

    setIsGenerating(true)
    const config = generateFabricConnectConfig()
    setGeneratedConfig(config)
    setShowPreview(true)
    setIsGenerating(false)
  }

  const generateFabricConnectConfig = () => {
    let config = ''

    // 타입별로 컴포넌트 그룹화
    const byType = {}
    components.forEach(comp => {
      if (!byType[comp.type]) byType[comp.type] = []
      byType[comp.type].push(comp)
    })

    config += '# Fabric Connect 설정\n'
    config += `# 네트워크: ${basicInfo.networkName}\n`
    config += `# 생성일시: ${new Date().toLocaleString()}\n\n`

    // ISIS Configuration (for backbone nodes)
    if (byType['BCB'] || byType['BEB']) {
      config += '=== ISIS Protocol Configuration ===\n\n'
      const backboneComponents = [...(byType['BCB'] || []), ...(byType['BEB'] || [])]
      backboneComponents.forEach((comp, idx) => {
        config += `# ${comp.label || comp.type} Configuration\n`
        config += 'spbm\n'
        config += 'router isis\n'
        config += `   system-id ${basicInfo.isisSystemId.replace(/0100$/, String(idx + 1).padStart(4, '0'))}\n`
        config += '   manual-area 49.0000\n'
        config += '   ip-source-address 1.1.1.' + (comp.interfaces?.in || 4 + idx) + '\n'
        config += '   spbm 1\n'
        config += `   spbm 1 nick-name 0.00.${String(idx + 1).padStart(2, '0')}\n`
        config += '   spbm 1 b-vid 4051-4052 primary 4051\n'
        config += '   spbm 1 ip enable\n'
        config += '   redistribute direct\n'
        config += '   redistribute direct enable\n'
        config += 'exit\n\n'
        config += 'isis apply redistribute direct\n'
        config += 'vlan create 4051 name "B-VLAN-1" type spbm-bvlan\n'
        config += 'vlan create 4052 name "B-VLAN-2" type spbm-bvlan\n\n'
      })
    }

    // Fabric Attach Server Configuration
    if (byType['FA Server']) {
      config += '=== Fabric Attach Server Configuration (DIST) ===\n\n'
      byType['FA Server'].forEach(comp => {
        config += `# ${comp.label || 'FA Server'}\n`
        const ports = comp.interfaces?.out || '1/23-1/24'
        config += `interface gigabitethernet ${ports}\n`
        config += '  fa\n'
        config += '  fa enable\n'
        config += '  no fa message-authentication\n'
        config += '  no shutdown\n'
        config += '  exit\n\n'
      })
    }

    // Fabric Attach Proxy Configuration
    if (byType['FA proxy']) {
      config += '=== Fabric Attach Proxy Configuration (Edge) ===\n\n'
      byType['FA proxy'].forEach(comp => {
        config += `# ${comp.label || 'FA Proxy'}\n`
        const ports = comp.interfaces?.out || '1/23-1/24'
        config += `interface gigabitethernet ${ports}\n`
        config += '  auto-sense enable\n'
        config += '  exit\n\n'
      })
    }

    // Network Isolation Configuration
    config += '=== Network Isolation Configuration ===\n\n'
    connections.forEach((conn, idx) => {
      const baseVlan = parseInt(basicInfo.vlanBase) + idx * 100
      const baseVrf = parseInt(basicInfo.vrfBase) + idx
      const baseIsid = Math.floor(baseVlan / 100) * 10000 + baseVlan
      const vrfIsid = 30000 + baseVrf * 100

      config += `# Service ${idx + 1}\n`
      config += `vlan create ${baseVlan} name "Service-${baseVlan}" type port-mstprstp 0\n`
      config += `vlan i-sid ${baseVlan} ${baseIsid}\n\n`

      config += `ip vrf service-${idx + 1} vrfid ${baseVrf}\n`
      config += `router vrf service-${idx + 1}\n`
      config += '  ipvpn\n'
      config += `  i-sid ${vrfIsid}\n`
      config += '  ipvpn enable\n'
      config += '  isis redistribute direct\n'
      config += '  isis redistribute direct enable\n'
      config += '  exit\n\n'
      config += `isis apply redistribute direct vrf service-${idx + 1}\n\n`
    })

    // Verification Commands
    config += '=== Verification Commands ===\n\n'
    config += 'show fa\n'
    config += 'show fa elements\n'
    config += 'show fa interface\n'
    config += 'show fa assignment\n'
    config += 'show isis\n'
    config += 'show vlan\n'

    return config
  }

  const downloadConfig = () => {
    const element = document.createElement('a')
    const file = new Blob([generatedConfig], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `fabric-connect-config-${new Date().getTime()}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedConfig)
    alert('Configuration copied to clipboard!')
  }

  return (
    <div className="config-generator">
      <h3>설정 생성</h3>

      <div className="generator-section">
        <h4>네트워크 정보</h4>
        <div className="form-row">
          <div className="form-group">
            <label>네트워크명</label>
            <input
              type="text"
              name="networkName"
              value={basicInfo.networkName}
              onChange={handleInfoChange}
              placeholder="예: Fabric-Connect"
            />
          </div>
          <div className="form-group">
            <label>VLAN 기본값</label>
            <input
              type="number"
              name="vlanBase"
              value={basicInfo.vlanBase}
              onChange={handleInfoChange}
              min="1"
              max="4094"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>VRF 기본값</label>
            <input
              type="number"
              name="vrfBase"
              value={basicInfo.vrfBase}
              onChange={handleInfoChange}
              min="1"
              max="1000"
            />
          </div>
          <div className="form-group">
            <label>ISIS ID</label>
            <input
              type="text"
              name="isisSystemId"
              value={basicInfo.isisSystemId}
              onChange={handleInfoChange}
              placeholder="00bb.0000.0100"
            />
          </div>
        </div>

        <button
          className="btn-generate"
          onClick={generateConfig}
          disabled={isGenerating}
        >
          {isGenerating ? '생성 중...' : '설정 생성'}
        </button>
      </div>

      {showPreview && (
        <div className="preview-section">
          <div className="preview-header">
            <h4>생성된 설정</h4>
            <div className="preview-actions">
              <button className="btn-small btn-copy" onClick={copyToClipboard}>
                복사
              </button>
              <button className="btn-small btn-download" onClick={downloadConfig}>
                다운로드
              </button>
            </div>
          </div>
          <pre className="config-preview">{generatedConfig}</pre>
        </div>
      )}

      <div className="info-box">
        <h5>컴포넌트 요약</h5>
        <ul>
          <li>전체: {components.length}개</li>
          <li>연결: {connections.length}개</li>
          <li>BCB: {components.filter(c => c.type === 'BCB').length}개</li>
          <li>BEB: {components.filter(c => c.type === 'BEB').length}개</li>
          <li>FA Proxy: {components.filter(c => c.type === 'FA proxy').length}개</li>
          <li>FA Client: {components.filter(c => c.type === 'FA client').length}개</li>
        </ul>
      </div>
    </div>
  )
}

export default ConfigGenerator
