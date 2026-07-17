import { Client } from 'ssh2'

const conn = new Client()

conn.on('ready', () => {
  console.log('[TEST] SSH 연결 성공!')

  conn.exec('show software', (err, stream) => {
    if (err) {
      console.log('[TEST] ❌ exec 오류:', err.message)
      conn.end()
      return
    }

    console.log('[TEST] show software 명령 실행 중...')

    let output = ''
    stream.on('data', (data) => {
      output += data.toString()
    })

    stream.on('close', (code) => {
      console.log('[TEST] 명령 완료 (exit code:', code + ')')
      console.log('[TEST] 출력:')
      console.log(output)
      conn.end()
    })
  })
})

conn.on('error', (err) => {
  console.log('[TEST] ❌ SSH 오류:', err.message)
})

console.log('[TEST] BB1 장비에 연결 중...')
conn.connect({
  host: '10.120.41.16',
  port: 22,
  username: 'admin',
  password: 'password',
  readyTimeout: 10000,
  algorithms: { serverHostKey: ['ssh-rsa', 'ecdsa-sha2-nistp256'] }
})
