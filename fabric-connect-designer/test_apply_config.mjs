import { Client } from 'ssh2'

// L2-1 설정 (파일에서 추출)
const l2_1_config = `configure snmp sysName Samsung-L2-1
configure vlan default delete ports all
configure vlan Default add ports 47-48 untagged
configure vlan Default ipaddress 10.120.41.19/24
configure iproute add default 192.168.2.1
create vlan A-NET-Wire
configure vlan A-NET-Wire tag 100
configure vlan A-NET-Wire ipaddress 192.168.100.10/24
enable ipforwarding vlan A-NET-Wire
configure vlan A-NET-Wire add nsi 20100
create vlan B-NET-Wire
configure vlan B-NET-Wire tag 200
configure vlan B-NET-Wire ipaddress 192.168.200.10/24
enable ipforwarding vlan B-NET-Wire
configure vlan B-NET-Wire add nsi 20200`

console.log('=== Testing L2-1 Configuration Apply ===\n')

const conn = new Client()

conn.on('ready', () => {
  console.log('✅ Connected to L2-1')
  conn.shell((err, stream) => {
    if (err) {
      console.log(`❌ Shell error: ${err.message}`)
      conn.end()
      return
    }

    console.log('✅ Shell opened\n')
    
    const lines = l2_1_config.split('\n').filter(l => l.trim())
    let lineIndex = 0
    let output = ''

    stream.on('data', (data) => {
      output += data.toString()
      process.stdout.write('.')
    })

    stream.on('close', () => {
      console.log('\n\n✅ Configuration sent successfully!')
      console.log('\n=== Output Sample ===')
      console.log(output.substring(0, 500))
      conn.end()
    })

    stream.on('error', (err) => {
      console.log(`\n❌ Stream error: ${err.message}`)
      conn.end()
    })

    // Send commands with 100ms delay
    const sendNextLine = () => {
      if (lineIndex < lines.length) {
        const line = lines[lineIndex++]
        console.log(`\n→ ${line}`)
        stream.write(line + '\n')
        setTimeout(sendNextLine, 100)
      } else {
        setTimeout(() => {
          stream.write('exit\n')
          stream.end()
        }, 500)
      }
    }

    setTimeout(sendNextLine, 500)
  })
})

conn.on('error', (err) => {
  console.log(`❌ Connection error: ${err.message}`)
})

conn.connect({
  host: '10.120.41.19',
  port: 22,
  username: 'admin',
  password: 'password',
  readyTimeout: 30000,
  algorithms: {
    serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256']
  }
})

setTimeout(() => {
  console.log('\n=== Test completed ===')
  process.exit(0)
}, 15000)
