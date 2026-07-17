/**
 * MAKE CONFIG vs APPLY CONFIG 검증 스크립트
 * 두 함수가 동일한 설정을 생성하는지 확인
 */

// 테스트용 샘플 데이터
const testComponents = [
  {
    id: '1',
    type: 'Backbone Switch (BCB)',
    name: 'BB1',
    config: {
      hostname: 'Samsung-BB1',
      oobMgmtIp: '10.120.41.16/24',
      defaultRouteNextHop: '10.120.41.254',
      clipIp: '1.1.1.1/32',
      loopbackIp: '1.1.1.101/32',
      systemId: '0.0001.0001',
      nickName: '0.01.01',
      isisArea: '49.0000',
      bVlanPrimary: '4051',
      bVlanRange: '4051-4052',
      interface1Port: '1/17',
      mltConfig: '',
      smltVirtualMac: '',
      smltPeerSystemId: '',
      vistVlanId: '4000',
      vistIp: '30.1.1.1/30',
      vistIsid: '10014000',
      vistPeerIp: '30.1.1.2',
      vrrpVersion: '3',
      vrrpPriority: '200',
      vrrpHolddownTimer: '60',
      dhcpServer1: '10.120.41.1',
      dhcpServer2: '10.120.41.2',
      snmpServerIp: '192.168.255.48',
      snmpUsername: 'extreme',
      spbmNickname: '0.01.01',
      spbmBVid: '4051-4052',
      spbmPrimaryBVid: '4051',
      smltMltId: '10',
      smltInterface: 'gigabitEthernet 1/1'
    }
  }
]

const testServiceNetwork = {
  divisions: [
    {
      id: '1',
      name: 'Default',
      isDefault: true,
      vrfId: 1,
      l3VsnIsid: '20100',
      networks: []
    }
  ]
}

console.log('✅ 검증 준비 완료')
console.log('📝 다음 단계:')
console.log('1. MAKE CONFIG 버튼 클릭')
console.log('2. 생성된 파일 다운로드/확인')
console.log('3. APPLY CONFIG 버튼 클릭')
console.log('4. FTP_TFTP 폴더의 .conf 파일 확인')
console.log('5. 두 파일의 내용 비교 (\'y\' 명령 제외)')
