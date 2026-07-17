import { Client } from 'ssh2'

const conn = new Client()

conn.on('ready', () => {
  console.log('[TEST] SSH 연결 성공!')

  conn.shell((err, stream) => {
    if (err) {
      console.log('[TEST] ❌ shell 오류:', err.message)
      conn.end()
      return
    }

    console.log('[TEST] shell 채널 오픈 성공!')

    stream.write('show software\n')
    stream.write('exit\n')

    let output = ''
    stream.on('data', (data) => {
      output += data.toString()
    })

    stream.on('close', () => {
      console.log('[TEST] shell 종료')
      console.log('[TEST] 출력:')
      console.log(output)
      conn.end()
    })

    stream.on('error', (err) => {
      console.log('[TEST] ❌ stream 오류:', err.message)
    })
  })
})

conn.on('error', (err) => {
  console.log('[TEST] ❌ SSH 오류:', err.message)
})

console.log('[TEST] BB1 장비에 shell로 연결 중...')
conn.connect({
  host: '10.120.41.16',
  port: 22,
  username: 'admin',
  password: 'password',
  readyTimeout: 10000,
  algorithms: { serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256'] }
})
