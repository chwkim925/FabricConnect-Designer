import { Client } from 'ssh2'

const edges = [
  { ip: '10.120.41.19', name: 'L2-1' },
  { ip: '10.120.41.20', name: 'L2-2' }
]

let completed = 0

edges.forEach(edge => {
  const conn = new Client()
  
  console.log(`\n=== Testing ${edge.name} (${edge.ip}) ===`)
  
  conn.on('ready', () => {
    console.log(`✅ SSH Connected to ${edge.ip}`)
    conn.shell((err, stream) => {
      if (err) {
        console.log(`❌ Shell error: ${err.message}`)
        conn.end()
        completed++
        return
      }
      
      console.log(`✅ Shell opened, sending command...`)
      
      stream.write('show version\n')
      
      let output = ''
      stream.on('data', (data) => {
        output += data.toString()
        console.log(`📝 Received: ${data.toString().substring(0, 150)}...`)
      })
      
      stream.on('close', () => {
        console.log(`✅ Stream closed`)
        conn.end()
        completed++
      })
      
      stream.on('error', (err) => {
        console.log(`❌ Stream error: ${err.message}`)
        conn.end()
        completed++
      })
      
      setTimeout(() => {
        stream.end()
      }, 3000)
    })
  })
  
  conn.on('error', (err) => {
    console.log(`❌ Connection error: ${err.message}`)
    completed++
  })
  
  conn.connect({
    host: edge.ip,
    port: 22,
    username: 'admin',
    password: 'password',
    readyTimeout: 30000,
    algorithms: {
      serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256']
    }
  })
})

// Exit after 20 seconds
setTimeout(() => {
  console.log(`\n=== Test completed ===`)
  process.exit(0)
}, 20000)
